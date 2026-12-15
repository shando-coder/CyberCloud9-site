# HomeHub roadmap

## Planned — Announcements
- Add a dedicated announcements screen with individual Alexa and Google Cast/TTS destinations and explicit room selection.
- Google Nest Hub in a private bedroom: notification-only; excluded from jukebox, dashboard casting, routine household reminders, kitchen timers and group broadcasts by default. No automatic playback or screen takeover. Explicit opt-in to messages, configurable quiet hours and conservative notification volume; test the supported notification method before enabling it.
- Keep device identifiers, credentials and household-specific configuration local to Home Assistant, not in this repository.

## Planned — Integrated TV experience (software only)
- User-approved constraint: no new hardware, tuners, aerials, or other devices. Use existing NUC, kitchen touchscreen and home-network media devices.
- Replace external-link-only TV page with an in-page media centre: a prominent 16:9 player, favourites, channel selection, fullscreen, and picture-in-picture where supported.
- Investigate legitimate broadcaster-provided embeddable live streams (including official YouTube live feeds) and optionally user-authorised internet TV sources. Validate playback and embed permissions from HomeHub's local HTTP origin; show an explicit fallback if unsupported. No unofficial playlists, scraping protected streams, DRM bypass or promise of all UK terrestrial channels in one embedded player.
- Investigate an integrated programme guide from a permitted data source, with Scotland/STV region and clear indication of which channels play inside HomeHub versus launch their official player.
- Where provider players cannot be embedded (BBC iPlayer, STV Player, Channel 4, 5, Netflix etc.), retain official supported playback. Prefer a dedicated app/window on the existing Windows touchscreen or launch the provider app on an explicitly selected existing Roku/Fire TV, not uncontrolled new browser tabs.
- Optional universal remote for supported, explicitly selected Home Assistant TV/streamer entities; verify integration and device capabilities first. Exclude the private-bedroom Google Nest Hub and private-room devices by default.
- UK TV Licence required for live television and BBC iPlayer.
- No new subscriptions or device configuration changes without user approval. This roadmap records planned work, not released features.


## Edition 16 — HomeHub 2.0 Atelier (published)
- New light and dark design, six section navigation, responsive bottom navigation on phones, configurable widget visibility and order.
- Family profiles and calendar colours/filtering, local noticeboard and recurring tasks; existing calendar integration retained.
- Room labels for explicitly enabled lights and plugs; opt-in existing Home Assistant scene shortcuts with confirmation.
- Structured recipes, serving-size scaling for numeric ingredients, ingredient checklist, guided cooking, timers and shopping list integration.
- Ambient idle display, day/night presentation, session photos and persistent Spotify controls when playback information is available.
- Existing Home Assistant connection, media centre and update mechanism retained. Edition 15 remains available in Git history (6bd4e0c3260090fee90bbb4fca0fa540541cffb1).
- Validated JavaScript syntax and mock rendering of 18 screens, month view, recipe scaling, timer suggestions, widget visibility and ambient content. Real browser layout, live hardware and playback still need user testing.

## Remaining improvements (not released)
- Secure long-lived reconnection and Windows startup/kiosk setup; avoid persisting privileged access credentials insecurely.
- Server-side shared family profiles, tasks, recipes and notices, with genuine access controls for private calendars and room devices. Local browser storage is not cross-device sync or authentication.
- Targeted notification-only Google Nest Hub integration and configurable announcement quiet hours; no private room broadcasts by default.
- Optional energy, traffic, local information and home maintenance integrations based on available data; no fabricated metrics.
- Full in-app EPG and additional licensed broadcaster playback subject to provider compatibility; separate Windows TV prototype remains experimental.
- Widget resizing, accessibility, real-device visual QA and incremental rendering improvements.
- A proper PIN/admin access boundary requires a suitable authenticated backend; no cosmetic PIN claimed as security.

## v0.181 — RC1 outstanding acceptance tests (15 December 2026)

Carry forward the v0.180 checkpoint (44 of 50 passed, six outstanding); do not repeat already-passed checks except targeted regression tests for changed behaviour. The eight previously passed music/voice command checks remain recorded as passed. Do not count the new checks as passed until tested on the live household devices.

New v0.181 checks:
- [ ] On the Surface, say “Play Teenage Fanclub” (including recognition as “Teenage Fan Club”): the established artist should play on the default HomeHub-Surface speaker without a clarification prompt.
- [ ] Say “Play Teenage Fanclub in the kitchen”: confirm the correct artist and kitchen speaker; check that explicitly requested songs (e.g. “Alright by Supergrass”) still work and genuinely ambiguous results ask for clarification.
- [ ] Confirm a short high-pitched cue when listening starts and a short low-pitched cue when listening ends, including manual stop and automatic speech detection. Cues must be local to the Surface, not sent to Spotify or Echo devices; no duplicate bleeps or recognised cue noise.
- [ ] Confirm Ask HomeHub returns to ready after speaking or stopping speech; the next voice request should work without a reload.

Existing outstanding work remains open, including Sky Sports playback, Fire TV checks, and household reliability monitoring (including Spotify transfers and recovery after idle periods). Existing schedule: Sky Sports/Fire TV checks 16 December; household reliability 16–22 December; review 22 December; backup and proposed RC1 23 December, subject to test results.

Developer checks: full inline JavaScript syntax compiled successfully; ten mocked music selection cases and kitchen target parsing passed. Real Spotify search ranking, actual playback, audible cues, and speech UI behaviour are unverified until live testing. No permissions, device configuration or updater changes.
