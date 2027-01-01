SHARK ESCAPE 3D — BACKGROUND VISIBILITY FIX

The previous photographic panorama was positioned above the camera view. The scene therefore showed only its fog-coloured background. This update moves the panorama into the camera sightline, uses the correct 16:9 plane ratio, and disables depth testing for the background plane so the animated lake remains in front.

Upload/replace these files in the GitHub repository root: main.js, index.html, style.css, alpine-backdrop.jpg. Commit and wait for GitHub Pages deployment. Then hard-refresh (Ctrl+Shift+R) or clear the Bluefy site cache before testing.

The source change and package integrity were checked; target-device rendering still needs testing.
