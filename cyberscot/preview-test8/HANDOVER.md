# v0.4-test.8 immersive preview — development checkpoint

This is a separate review preview, not the completed release or an approved summative assessment. Current pupil routes, backend, authentication, approval processing, dashboard, code generation and original content are unchanged.

## Implemented
- Eight HTML map destinations over a newly generated background matching the approved reference. Image contains no functional text or controls.
- Connected Weekend Pass practice evidence at each location; independent notebook observations and optional side prompts.
- Simulated account controls at Football Club; evidence collection and notebook JSON download.
- Original mission links retain the existing activity IDs and original save formats.
- Reuses CyberProgress under cyberscotV02.portClydePreview8. Separate browser cache; restores via pupil code; existing CAS conflict protection remains. No backend deployment or migration.
- Semantic links, labels, native controls, keyboard focus, skip link, responsive layout, no external fonts, inert .example addresses and escaped user text.

## Verification performed
Node syntax check and jsdom interaction check: eight routes, collection, notes, notebook rendering, HTML injection escaping and isolated demo storage passed.
Run: npm ci --prefix cyberscot/tests; NODE_PATH=cyberscot/tests/node_modules node cyberscot/preview-test8/check.cjs
The existing save transport is reused, but live cross-device save, offline recovery and concurrent preview/mission edits have NOT been newly acceptance-tested. Full existing functionality regression suite and physical device/screen-reader checks remain outstanding.

## Proposed final-case mapping (not assessment approval)
- CR1.1: festival password theft and home disclosure: two threats, assets and consequences.
- CR1.2: learner stop/check/choose/tell record and trusted adult/reporting route.
- CR2.1: festival sender/request and shop address: two message-specific observations, separate assumptions.
- CR2.2: separate official-route checks; report without circulating suspect link; explain familiar-name and padlock limitations.
- CR3.1: football simulated passphrase approach, two-step verification and private recovery; purposes explained.
- CR3.2: home fictional post: restrict ticket, phone and absence disclosure; explain consequence.
- CR4.1: notebook incident note and cinema three-day report-count interpretation.
- CR4.2: evidence-based reflection: strength, improvement and next action.

All eight criteria must be assessed individually, not by practice score. This public preview exposes clues and explanations, so it MUST NOT be reused as unseen assessment. Production final case needs fresh Version A/B evidence, teacher start/submit controls, frozen evidence/version snapshots, assessor decisions, oral evidence support, feedback without model answers and the published review/appeals route. Optional work must never change assessed outcomes.

## Outstanding work / release gates
- Dedicated location scenes and consistent illustrated recurring character assets. Current locations share the town background.
- Rich reusable inbox, phone, social feed and branching-conversation components. Current evidence cards are a functional prototype, not full simulations.
- Integrate all original steps into environments, with playable optional side missions per step. Current side activities are writing prompts per location.
- Fully structured independent final investigation, privacy controls and chart interaction; assessment evidence storage and teacher workflow.
- Validate exact visual composition at desktop/iPad/mobile, 200–400% zoom, keyboard and screen reader; touch targets and image loading performance. Background PNG is approximately 3.5 MB and needs production asset optimisation.
- Validate live cross-device saves and all existing regressions before promotion.

Do not replace /ready or /demo with this checkpoint. No claim of production acceptance is made.

## Artwork provenance
Built-in image generation; reference: owner-approved Port Clyde dashboard image. Prompt: create a polished, text-free Scottish coastal adventure map with eight destinations (festival, school, homes, game shop, bank, cafe, football club, cinema), harbour, hills, viaduct and castle; match the approved painted style; exclude UI and lettering. Asset: port-clyde.png. No image is used as a functional control.
