# HomeHub roadmap

## Planned — Announcements
- Add a dedicated announcements screen with individual Alexa and Google Cast/TTS destinations and explicit room selection.
- Google Nest Hub in a private bedroom: notification-only; excluded from jukebox, dashboard casting, routine household reminders, kitchen timers and group broadcasts by default. No automatic playback or screen takeover. Explicit opt-in to messages, configurable quiet hours and conservative notification volume; test the supported notification method before enabling it.
- Keep device identifiers, credentials and household-specific configuration local to Home Assistant, not in this repository.

## Proposed — Integrated TV experience
- Replace the existing external-link-only TV page with a coherent media centre.
- Preferred investigation: in-page live TV player, channel guide and favourites from a legitimate local tuner/media server (e.g. DVB-T2 network tuner with Jellyfin or TVHeadend), with fullscreen and mini-player where browser support permits.
- Separate optional remote control for supported Home Assistant TV/streamer entities (device selection, power, navigation, volume, app launch, playback). Do not target private-room devices by default.
- Provider apps requiring their own player, authentication or DRM remain on supported provider devices; do not bypass access controls or embed unsupported streams.
- Pending confirmation: whether viewing on the kitchen touchscreen or controlling existing televisions is the priority, aerial availability and local media server hardware. No hardware purchases or live configuration changes authorised.

These are recorded requirements, not released features or automatic scheduled work.
