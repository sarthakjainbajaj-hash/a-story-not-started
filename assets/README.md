# Assets Folder 🌸

This folder is for any custom media files you want to use.

## How to Customize Music
1. Place your MP3 file here (e.g. `my_music.mp3`).
2. Open [script.js](file:///c:/Users/windows%2011/OneDrive/Pictures/Screenshots/a-story-not-started/script.js) and locate the `CONFIG` object at the top.
3. Change the `audioUrl` key:
   ```javascript
   audioUrl: "assets/my_music.mp3",
   ```
4. Save the file and reload the website!

## How to Static-Set the First Photo
By default, the polaroid photo card in the last section allows you to click it to dynamically upload a photo, which is saved locally.
If you want to statically build the website with a specific photo already in place:
1. Place your picture here (e.g. `first_photo.jpg`).
2. Open [index.html](file:///c:/Users/windows%2011/OneDrive/Pictures/Screenshots/a-story-not-started/index.html) and search for `<img id="polaroid-real-img" class="hidden" src="" ...>`.
3. Change it to:
   ```html
   <img id="polaroid-real-img" src="assets/first_photo.jpg" alt="Our first chapter snapshot">
   ```
4. Find the placeholder node above it: `<div class="polaroid-fallback" id="polaroid-canvas-placeholder">` and add the `hidden` class:
   ```html
   <div class="polaroid-fallback hidden" id="polaroid-canvas-placeholder">
   ```
