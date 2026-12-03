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
