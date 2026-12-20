# HomeHub Karaoke Companion — v0.183-test.1

First isolated party-mode prototype. It runs on the **newer Windows karaoke NUC**, not the HAOS NUC. It does not change the UX2 driver, GearBox settings, Spotify, Home Assistant or the installed HomeHub v0.181.

## First run
1. Extract this folder to the Windows karaoke NUC (e.g. Documents\HomeHub-Karaoke).
2. Install Python 3.11 or later from https://www.python.org/downloads/windows/ if needed. Enable the Python launcher; no third-party packages are required.
3. Check Windows default audio output points at the UX2 and verify both microphones and GearBox using your usual setup. Close other music players before the test.
4. Run **Start-Karaoke.cmd**. Enter the full folder containing your paired Sunfly MP3/CDG tracks, for example the folder containing SF 001 through SF 299. It searches recursively; the files are never modified.
5. Optional: enter a separate folder of ordinary MP3/audio files to play between singers (not the Sunfly backing tracks). These play through the same TV browser/output. The setting is saved in data/config.json; rerun with `py -3 companion.py --breaks "D:\Music\Party"` to change it. Do not run two copies.
6. The TV page opens on the NUC. Click **Enable sound & start TV** and optionally Full screen. Leave that window and the command window open.
7. On the Surface or a phone on the **same trusted home network**, open the printed Host address (e.g. http://192.168.0.120:8765). Enter the randomly generated 8-digit host PIN from the command window. Do not share that PIN with guests. The separate guest link is printed too.
8. If Windows asks about network access, allow Python only on **Private networks**. If needed create a narrowly scoped inbound rule for TCP port 8765, Private profile, Remote IP Local subnet. Do not enable Public access or port forwarding. This is a plain HTTP LAN prototype, not an internet-facing service.
9. Guests visit the guest link or scan a QR code generated using the browser's Share/Create QR code option for that link, then use the 6-digit guest code. They cannot change the queue order or playback. Host/guest sessions expire after 12 hours; both codes rotate each time the server restarts.
10. On the host, search for a song, enter a singer/duet name, add it, then click **Start next singer** when singers are ready. Pause, resume, restart, finish, skip and move requests up/down. The next singer must be started manually.

## Break music and YouTube
- Local background music fades down before karaoke, pauses, and resumes/fades back in when the audio ends or the host finishes/skips a song. The volume slider is independent from karaoke volume. Browser playback uses Windows' selected output; do not change the UX2 or microphone monitoring settings.
- Spotify break music is not automated in this first test. We will add targeted Spotify control only after establishing the karaoke NUC's Spotify device and confirming that no other room's playback is disrupted.
- For missing songs, search YouTube from the songbook and paste an actual karaoke video URL/title into the request form. The TV uses the official embedded YouTube player. Ads, embedding restrictions, internet and browser autoplay policies can interfere. If a video is unavailable, host skips or restarts; use local tracks for the most reliable party.
- A browser tab may restrict autoplay. If sound does not start, use Enable sound on the TV, check the audio output and retry. The TV browser is the only place audio/lyrics are played; controllers don't play audio.
- This version supports loose, same-name MP3 + CDG pairs, not ZIP collections. It includes a CDG subcode renderer; real Sunfly tracks and scrolling effects must be verified on the NUC.

## Test sequence
1. Confirm catalog count and search a known Sunfly song. Check its artist/title.
2. Open a second browser in guest mode. Add a duet and a second singer; verify the host queue updates and guest cannot control it.
3. Confirm that background music is audible at the requested volume and the next singer is on the TV.
4. Start a real track. Confirm background fades/pauses, synced lyrics and backing audio appear on the TV, and both UX2 microphones still work.
5. Pause and resume; restart; then let a short track finish naturally. Check song history, next singer and the return of break music.
6. Test skip, reordering, guest link on a phone, then try one embeddable YouTube video.
7. Stop and restart the companion. Unfinished current tracks return to the queue; history and settings survive. Re-enter the new party PIN and guest code.

## Integration
Use the local host URL as the HomeHub Karaoke shortcut. A separate development branch adds the shortcut to HomeHub; no changes to the live installed version are required to test this companion. The local page is opened top-level rather than embedded so the HTTPS HomeHub page need not fetch insecure LAN APIs. Avoid storing the host PIN in the shortcut or URL.

## Removal / rollback
Close the command window (Ctrl+C) and the TV page. No services, scheduled tasks or system audio settings were installed by the launcher. Delete the extracted folder only if you no longer want its party history/configuration. Remove any firewall exception you created if not needed.
