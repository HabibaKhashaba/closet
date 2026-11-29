// Composition root: builds the API Gateway pipeline and wires the modules together.
// Request path: security → validation (per route) → authentication → access control → module.
const express = require('express');
const config = require('./config');
const { EventBus } = require('./events/eventBus');
const { securityPipeline } = require('./gateway/security');
const { authenticate } = require('./gateway/authenticate');
const { errorHandler, notFoundRoute } = require('./gateway/errorHandler');
const { identityRepository } = require('./modules/identity/identityRepository');
const { identityService, googleTokenVerifier } = require('./modules/identity/identityService');
const { identityRoutes } = require('./modules/identity/identityRoutes');
const { registerProfile } = require('./modules/profile/profileModule');
const { registerWardrobe } = require('./modules/wardrobe/wardrobeModule');
const { localPhotoStorage } = require('./modules/wardrobe/photoStorage');
const { registerAvailability } = require('./modules/availability/availabilityModule');
const { registerPlanner } = require('./modules/planner/plannerModule');
const { registerPrivacy } = require('./modules/privacy/privacyModule');
const { registerOutfits } = require('./modules/outfits/outfitsModule');
const { registerRecommendation } = require('./modules/recommendation/recommendationModule');
const { weatherAdapter } = require('./modules/recommendation/weatherAdapter');
const { registerAssistant } = require('./modules/assistant/assistantModule');
const { llmAdapter } = require('./modules/assistant/llmAdapter');
const { registerShopping } = require('./modules/shopping/shoppingModule');
const { registerAdmin } = require('./modules/admin/adminModule');
const { registerIntelligence } = require('./modules/intelligence/intelligenceModule');
const { registerPacking } = require('./modules/packing/packingModule');
const { registerActivity } = require('./modules/activity/activityModule');
const { registerVirtualTryOn } = require('./modules/tryon/tryonModule');
const { registerStudio } = require('./modules/studio/studioModule');
const { audit } = require('./gateway/audit');
const vocabulary = require('./shared/vocabulary');
const { ALLOWED: STATUS_TRANSITIONS } = require('./modules/availability/statusMachine');
const lifecycle = require('./shared/lifecycle');
const { createLlm } = require('./shared/llm');

// Module wiring (shared by the HTTP server and the offline demo). `repos` lets a caller replace the
// PostgreSQL repositories (the offline demo passes in-memory ones); every service and rule is the same.
function buildModules(deps = {}) {
  const { pool, transaction } = deps.db || (deps.repos ? {} : require('./db/pool'));
  const repos = deps.repos || {};
  const bus = deps.bus || new EventBus();
  // v2.1 one language-model client for Ask Closet replies, the AI stylist and photo tagging (null-safe).
  const llm = deps.llm !== undefined ? deps.llm : createLlm();
  const storage = deps.storage || localPhotoStorage({ dir: config.photoDir, secret: config.photoUrlSecret });
  const googleVerifier = deps.googleVerifier !== undefined ? deps.googleVerifier : googleTokenVerifier(config.googleClientId);

  // Modules
  const identity = repos.identity === false ? null : identityService({ repo: repos.identity || identityRepository(pool), bus, googleVerifier });
  const profile = registerProfile({ db: pool, repo: repos.profile, bus });
  let wardrobe; // Availability and Wardrobe use each other's interfaces, so bind lazily.
  const availability = registerAvailability({ db: pool, transaction, repo: repos.availability, bus, wardrobe: () => wardrobe.service, profile: () => profile.service });
  wardrobe = registerWardrobe({ db: pool, repo: repos.wardrobe, bus, storage, availability: availability.service, profile: profile.service, llm });
  // Pieces borrowed from friends (Friends' closet) take part in looks, Mix & Match and wears; set once Studio exists.
  const social = { borrowed: async () => [] };
  const outfits = registerOutfits({ db: pool, repo: repos.outfits, bus, wardrobe: () => wardrobe.service, social });
  const weather = deps.weather || weatherAdapter();
  const rec = registerRecommendation({ llm, wardrobe: () => wardrobe.service, profile: profile.service, outfits: () => outfits.service, weather, social });
  const planner = registerPlanner({ db: pool, repo: repos.planner, rec: () => rec.service, outfits: () => outfits.service, wardrobe: () => wardrobe.service, availability: availability.service });
  const shopping = registerShopping({ db: pool, repo: repos.shopping, bus, wardrobe: () => wardrobe.service, profile: profile.service });
  const admin = repos.admin === false ? null : registerAdmin({ db: pool, repo: repos.admin, services: deps.services });
  const activity = registerActivity({ db: pool, repo: repos.activity });
  const packing = registerPacking({ db: pool, repo: repos.packing, wardrobe: () => wardrobe.service, profile: profile.service, weather, planner: () => planner.service, availability: availability.service, outfits: () => outfits.service });
  const intelligence = registerIntelligence({
    db: pool, repo: repos.intelligence, wardrobe: () => wardrobe.service, outfits: () => outfits.service, profile: profile.service, planner: () => planner.service,
    rec: () => rec.service, activity: () => activity.service, packing: () => packing.service, availability: availability.service,
  });
  const privacy = identity ? registerPrivacy({ bus, identity }) : null;
  const assistant = registerAssistant({
    db: pool, repo: repos.assistant, llm, parser: deps.parser || llmAdapter(), rec: () => rec.service, outfits: () => outfits.service,
    wardrobe: () => wardrobe.service, availability: availability.service, planner: () => planner.service, shopping: () => shopping.service,
    proactive: () => intelligence.service.proactive, intelligence: () => intelligence.service, packing: () => packing.service, profile: profile.service,
  });
  const tryOn = registerVirtualTryOn({ db: pool, repo: repos.virtualTryOn, bus, wardrobe: () => wardrobe.service, outfits: () => outfits.service, storage,
    provider: deps.tryOnProvider, settings: deps.tryOnSettings, fetchImpl: deps.fetchImpl });
  // v3.0 Studio: ten features on one shared CompatibilityService (modules/studio)
  const studio = registerStudio({ db: pool, repo: repos.studio, env: deps.env, llm, weather, profile: profile.service, wardrobe: () => wardrobe.service, outfits: () => outfits.service,
    shopping: () => shopping.service, planner: () => planner.service, rec: () => rec.service, availability: availability.service, activity: () => activity.service, intelligence: () => intelligence.service });
  intelligence.service.social = studio.service.friends; // Friends' closet notices in the Notification Center
  if (studio.service.friends && studio.service.friends.borrowedPieces) social.borrowed = (userId) => studio.service.friends.borrowedPieces(userId);
  return { llm, studio, tryOn, bus, storage, identity, profile, availability, wardrobe, outfits, weather, rec, planner, shopping, admin, activity, packing, intelligence, privacy, assistant };
}

function createApp(deps = {}) {
  const { llm, studio, tryOn, identity, profile, availability, wardrobe, outfits, rec, planner, shopping, admin, activity, packing, intelligence, privacy, assistant } = buildModules(deps);

  // API Gateway
  const app = express();
  securityPipeline(app);
  const auth = authenticate(identity);
  const api = express.Router();

  api.get('/health', (_req, res) => res.json({ status: 'ok' }));
  // The client reads the status rules from here (one source of truth — defect D-12: the web app had its own copy).
  api.get('/vocabulary', (_req, res) => res.json({ ...vocabulary, STATUS_TRANSITIONS, STATUS_WHERE: lifecycle.WHERE }));
  const auditStep = audit(activity.service);
  api.use('/auth', auditStep, identityRoutes({ identity, auth }));
  api.use('/photos', wardrobe.photos); // protected by signed URLs instead of the login token

  // Everything below needs a valid login token.
  api.use(auth);
  api.use(auditStep); // Audit: successful changes are written to the user's activity log
  api.use('/profile', profile.routes);
  api.use('/items', availability.routes.items); // PATCH /items/:id/status
  api.use('/items', outfits.routes.items); // POST/DELETE /items/:id/hide
  api.use('/items', wardrobe.routes);
  api.use('/laundry', availability.routes.laundry);
  api.use('/care', availability.routes.care);         // v1.6 Care: repairs & alterations, at the tailor
  api.use('/lending', availability.routes.lending);   // v1.6 Borrow & lend
  api.use('/donation', wardrobe.donation);             // v1.6 Donation: ready to donate + donated history
  api.use('/closet/gaps', wardrobe.gaps);
  api.use('/events', planner.routes);
  api.use('/weather', rec.routes.weather);
  api.use('/recommendations', rec.routes.recommendations);
  api.use('/outfits', outfits.routes.outfits);
  api.use('/insights', outfits.routes.insights);
  api.use('/chat', assistant.routes);
  api.use('/shopping', shopping.routes);
  api.use('/intelligence', intelligence.routes.intelligence);
  api.use('/notifications', intelligence.routes.notifications);
  api.use('/packing', packing.routes);
  api.use('/activity', activity.routes);
  api.use('/virtual-try-on', tryOn.routes); // US-118 image-based Virtual Try-On (one garment, external provider)
  api.use('/studio', studio.routes); // v3.0 Studio features (each behind a feature flag)
  api.use('/cher-mode', (req, _res, next) => { req.url = `/cher-mode${req.url}`; next(); }, studio.routes); // Cher mode, as named in its spec
  api.use('/admin', admin.routes); // Access Control: requireRole('admin')
  api.use('/account', privacy.routes);
  // v2.1 which AI is live, so the app labels AI output honestly ("AI · Anthropic …" or "Closet rules").
  api.get('/ai', (_req, res) => res.json({ languageModel: llm && llm.enabled ? llm.label : null }));

  app.use('/api/v1', api);
  if (deps.webDir) {
    // Production: the same server also serves the built React app.
    const path = require('path');
    app.use(express.static(deps.webDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(deps.webDir, 'index.html')));
  }
  app.use(notFoundRoute);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp, buildModules };
