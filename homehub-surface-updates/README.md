# HomeHub Surface updates

This is the dedicated update channel for the Windows HomeHub Surface client. It is separate from the website's main branch and from the Home Assistant dashboard.

- `latest.txt` is the version manifest.
- `HomeHub-Surface-Update-v*.zip.b64` files are base64-encoded update ZIPs.
- The app reads the fixed GitHub HTTPS address, verifies the SHA-256 of the decoded ZIP, verifies the internal source manifest, then asks the user before building and restarting.
- This channel requires the one-time private v0.4 or later installer; home connection settings are stored on the client, not here.

Publishing a new version: increment the four-part assembly version, create the fixed-format update ZIP (`HomeHub.cs`, `SurfaceUpdates.cs`, `hub.ico`, `manifest.txt`), scan for private configuration, encode the ZIP in base64, publish the versioned file, verify it, then update `latest.txt` last. Keep older packages available for recovery. A GitHub checksum verifies integrity, not an independently signed publisher identity. Do not commit connection settings or credentials.

The user approves each update; background checking does not interrupt playback.
