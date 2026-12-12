# Decision Studio

An offline-first, zero-dependency household **Decision Spinner Wheel, 3D Metallic Coin Flipper, 3D Ivory Dice Roller, Random Number Picker, Team & Knockout Bracket Generator, and Brass Decision Oracle**.

Built with pure **HTML5, CSS3, Vanilla JavaScript, Canvas 2D, and Web Audio API**—no external CDNs, no build tools, and no API keys required.

---

## Features

1. **Weighted Decision Spinner Wheel**
   - Custom slice weights (`1x` to `5x`) with live percentage odds and proportional slice sizing.
   - Built-in & custom saved presets, bulk paste/edit (`Option *3`), slice shuffling, winner elimination mode with one-click restore, and celebratory confetti.
2. **3D Coin, 3D Dice & Random Number Lab**
   - **3D Metallic Coin**: Gold Heads / Silver Tails SVG engraving with flip physics and win-streak tracking.
   - **3D Speckled Ivory Dice**: Roll **1D to 6D** simultaneously with recessed pips and automatic sum calculation.
   - **Random Number & Raffle Picker**: Custom `Min`–`Max` range with optional **No-Repeat** pool mode, plus **D4, D8, D10, D12, D20, and D100** tabletop polyhedral dice.
3. **Teams, Turn Order & 1v1 Knockout Bracket**
   - Balanced team splitting (2–6 teams) with optional **Team Captain** assignment.
   - Fair Fisher-Yates **Turn Order** generator.
   - Interactive **1v1 Knockout Tournament Bracket**—tap match winners to advance rounds and crown a champion.
4. **Brass Decision Oracle**
   - 3D flipping brass plaque with **Classic (Yes / No / Maybe)** and **Everyday Guidance** modes.
5. **Household Profiles, Procedural Audio & JSON Backup**
   - Multiple offline profiles saved in `localStorage`, procedural Web Audio sound effects (zero MP3 files), Dark/Light themes, `Space` keyboard shortcut, and **Export / Import JSON** backup.

---

## Folder Structure

```text
decision-studio/
├── index.html          # Root entry point for GitHub Pages
├── manifest.json       # Web App Manifest
├── .nojekyll           # Bypasses Jekyll processing on GitHub Pages
├── .gitignore          # Ignores OS/editor temp files
├── README.md           # Project documentation
├── css/
│   └── style.css       # Complete self-contained responsive & 3D styles
└── js/
    └── app.js          # Application logic, Canvas wheel, Web Audio & state
```

---

## How to Upload to GitHub & Enable GitHub Pages (Zero Errors)

1. Extract this ZIP archive so you can see the files inside the `decision-studio` folder (`index.html`, `css/`, `js/`, `manifest.json`, `.nojekyll`, `README.md`).
2. Create a new public repository on [GitHub](https://github.com/new) (e.g., `decision-studio`).
3. Click **Add file → Upload files**, drag **all files and folders from inside `decision-studio/`** directly into the upload area (ensure `index.html` is at the root of the repository, not nested inside an extra subfolder), and click **Commit changes**.
4. Open **Settings → Pages** in your repository:
   - Under **Build and deployment → Source**, choose **Deploy from a branch**.
   - Select **Branch: `main`** and **Folder: `/ (root)`**, then click **Save**.
5. Wait ~30–60 seconds and open your live site at `https://<your-username>.github.io/decision-studio/`.
