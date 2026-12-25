# Siya & Dev — Wedding Invitation Website

A simple, short, mobile-first wedding invitation inspired by pastel lilac silk, peacock embroidery, Jodhpur heritage, and interactive reveals.

## Quick Ways to Edit Later

1. **Edit loading screen video options in `config.js` (`loadingScreen`):**
   - `enabled`: `true` or `false` to turn the video loading screen on/off.
   - `layout`: `"fullscreen"` (fills mobile frame) or `"card"` (compact framed box).
   - `playbackRate`: `1.35` (faster/shorter) or `1.0` (original 10s).
   - `startSeconds` / `endSeconds`: trim start or end time directly in the browser.
   - `zoomScale`: e.g. `1.08` to gently zoom in on the video.
   - `videoSrc`: drop any new MP4 into `assets/` and update this path.

2. **Shrink or trim a replacement MP4 file (`optimize_video.py`):**
   Run inside this folder to resize, compress, and trim a new video for fast mobile loading:
   ```bash
   python optimize_video.py your-video.mp4 --width 480 --crf 27 --start 0 --end 0 --speed 1.0
   ```
   Add `--no-audio` or `--width 360 --crf 29` for an even smaller file size.

3. **Edit names, parents, dates, venue, events & links in `config.js`:**
   - Updating `weddingDateISO` automatically updates the **Save the date** calendar month flip, the **heart highlight**, the `.ics` calendar download, and the **live countdown**.
   - Add, remove, or edit items inside `events: [...]` to change **The celebrations** section.
   - Paste a Google Form or WhatsApp link into `rsvpUrl` to send RSVPs directly there.

4. **Change colors:**
   Edit the CSS variables at the top of `styles.css` (`--lilac`, `--plum`, `--wine`, `--gold`, `--heart-stroke`).

## Preview Locally

Double-click `index.html`, or run a local server in this folder:

```bash
python -m http.server 8765
```
Then open `http://localhost:8765`.
