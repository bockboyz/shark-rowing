# Shark Escape 3D

A browser-based 15-minute rowing adventure. It has a manual play mode and an experimental Bluetooth FTMS connection for compatible rowing machines, including Merach Q1S variants that expose the standard Fitness Machine Service (FTMS).

## Important notes before you start

- The game is ready to build and publish as a static website.
- The Bluetooth implementation looks for the standard FTMS service (`0x1826`) and Indoor Rowing Data characteristic (`0x2AD1`). Merach Q1S versions/firmware can vary. The connection must be tested with your actual rower and Bluefy version.
- Some Merach manuals/Kinomap setup flows identify Q1S devices with a name such as `MRK-CRYDN-XXXX`; the browser scan checks both `MRK-Q1S-` and `MRK-CRYDN-` prefixes, plus FTMS devices.
- This first build is a playable 3D foundation with procedurally built scene elements. It does not yet contain studio-quality purchased/rigged character assets or a verified Q1S-specific proprietary packet decoder.
- If Bluetooth is unavailable, manual play works with the on-screen ROW control.
- Bluetooth access requires a secure context (GitHub Pages HTTPS) and a browser that exposes Web Bluetooth. Do not test from a `file://` URL.

## Easiest way to publish it (no programming experience needed)

You only need a free GitHub account and the project ZIP supplied with this project.

### Step 1 — Create a GitHub account

1. On a computer, go to [https://github.com](https://github.com).
2. Choose **Sign up** and follow the instructions if you do not already have an account.
3. Verify your email address.

### Step 2 — Create a new repository

1. While signed in to GitHub, open [https://github.com/new](https://github.com/new).
2. For **Repository name**, enter `shark-escape-3d`.
3. Choose **Public** (this makes Pages setup straightforward).
4. Leave the options to add a README, .gitignore, or license unchecked so the repository starts empty.
5. Select **Create repository**.

### Step 3 — Upload the game files

1. Download and unzip `shark-escape-3d.zip` on your computer.
2. Open your new `shark-escape-3d` repository on GitHub.
3. Choose **Add file** → **Upload files**.
4. Open the unzipped project folder on your computer.
5. Select everything *inside* that folder, including the hidden `.github` folder. If you cannot see `.github`, enable **Show hidden files** in your computer's file browser.
6. Drag the selected files and folders into GitHub's upload area.
7. Scroll down and select **Commit changes**.

Important: `package.json`, `index.html`, `vite.config.js`, `README.md`, `src`, and `.github` should appear at the top level of the repository. Do not upload an extra enclosing folder so that these files are buried one level down.

### Step 4 — Turn on GitHub Pages deployment

1. In your repository, select **Settings**.
2. In the left menu, select **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. You do not need to select a branch or folder. The included GitHub Actions workflow builds and publishes the game automatically.

### Step 5 — Wait for the game to publish

1. Select the **Actions** tab in your repository.
2. Look for **Deploy Shark Escape to GitHub Pages**.
3. Wait until the latest run has a green check mark. The first build can take a few minutes.
4. Return to **Settings** → **Pages**.
5. GitHub will show your live website address. It will look like:

   `https://YOUR-GITHUB-USERNAME.github.io/shark-escape-3d/`

Replace `YOUR-GITHUB-USERNAME` with your actual GitHub username. Use the exact link displayed by GitHub.

### Step 6 — Open it on the iPad or iPhone in Bluefy

1. Make sure the game has finished deploying (green check mark in Actions).
2. On the iPad/iPhone, open **Bluefy**.
3. Type or send yourself the GitHub Pages link shown in Settings → Pages.
4. Open the link. The game should load in the browser.
5. Rotate to landscape for the best view if the device supports it.
6. Tap **How to Play** to see the controls.
7. Tap **Play Without Bluetooth** to try the game immediately.

### Step 7 — Try connecting the Merach Q1S

1. Close the MERACH app, Kinomap, and other apps that may currently be connected to the rower.
2. Wake the Q1S by pulling the handle a few times.
3. Open the game in Bluefy over the HTTPS GitHub Pages address.
4. Tap **Connect Merach Q1S**.
5. If iOS/Bluefy presents a device picker, select the Q1S device. Its Bluetooth name may look like `MRK-CRYDN-XXXX` or `MRK-Q1S-XXXX` depending on version.
6. Once the game says **MERACH CONNECTED**, tap **Start Race · Merach Connected**.
7. Start rowing and check whether the SPM and watts values change.

If the device does not appear, or the browser says Bluetooth is unavailable, the Bluefy version or the rower's firmware may not expose the standard Web Bluetooth/FTMS interface. Manual play remains available. Do not assume the Bluetooth feature is working until the live metrics visibly change when you row.

## How the game works

- The challenge is up to 15 minutes.
- The shark becomes faster as the race progresses.
- Rowing harder increases boat speed and helps maintain the gap.
- If the shark reaches the boat first, the race ends.
- Reach the end of the course to escape.
- Difficulty and personal best are stored in the browser on that device.

## If you update the game later

1. Open the GitHub repository.
2. Select **Add file** → **Upload files**.
3. Upload the changed project files, replacing the old ones when GitHub asks.
4. Commit the changes.
5. GitHub Actions will automatically build and publish the updated game.

## Troubleshooting

**The page is blank:** Check the Actions tab for a failed build. Open the failed run to see the error. Confirm that the files are at the repository root.

**The game loads but Bluetooth does not work:** Confirm you are using the HTTPS Pages link, wake the Q1S, close other rower apps, and check that Bluefy supports Web Bluetooth on your iOS version. Try manual play to confirm the game itself works.

**The game is slow:** Close other browser tabs/apps, reload the page, and try landscape mode. The game caps its rendering pixel ratio to reduce mobile load.

**The game pauses when you switch apps or lock the screen:** This is normal browser behaviour. Keep Bluefy in the foreground during the race.

## Technical details

- Vite + Three.js
- Static hosting via GitHub Pages
- GitHub Actions deployment workflow
- FTMS service UUID `0x1826`
- Indoor Rowing Data characteristic UUID `0x2AD1`
- Manual touch/keyboard fallback

The FTMS parser is a standards-based starting point, not a certification of every Q1S firmware revision. If the Q1S exposes proprietary rather than FTMS rowing data, its packet format will need to be identified from a real device capture and added to the adapter.
