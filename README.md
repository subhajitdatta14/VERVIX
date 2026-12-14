<div align="center">

<img src="./public/vervix-logo.svg" alt="VERVIX Logo" width="84" />

# V E R V I X

### *The Art of Word Play*

A minimalist, responsive, offline-ready word puzzle web application crafted with a **Royal Purple & Soft Lavender** hybrid Light/Dark design system.

![React](https://img.shields.io/badge/React-19-7540D9?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-7540D9?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-A78BFA?style=for-the-badge&logo=vite&logoColor=171429)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-A78BFA?style=for-the-badge&logo=tailwindcss&logoColor=171429)
![Offline Ready](https://img.shields.io/badge/Offline-Ready-2F9E66?style=for-the-badge)

</div>

---

## Game Modes

<table>
  <tr>
    <td align="center" width="33%">
      <h3>Word Quest</h3>
      <p><strong>Guess the hidden word.</strong></p>
      <p>Crack 4, 5, or 6-letter words in 6 attempts with exact, misplaced, and absent letter feedback—including accurate repeated-letter logic and full physical + on-screen keyboard support.</p>
    </td>
    <td align="center" width="33%">
      <h3>Word Hunter</h3>
      <p><strong>Find hidden words.</strong></p>
      <p>Drag or tap across dynamically generated 8×8, 10×10, or 12×12 letter grids to uncover hidden words horizontally, vertically, diagonally, and in reverse.</p>
    </td>
    <td align="center" width="33%">
      <h3>Word Shuffle</h3>
      <p><strong>Unscramble the letters.</strong></p>
      <p>Rearrange scrambled letter tiles via tap or keyboard across 4–10 letter vocabularies with shuffle, clear, and limited letter-reveal hints.</p>
    </td>
  </tr>
</table>

---

## Difficulty & Scoring

| Game Mode | Easy | Medium | Hard | Scoring System |
| :--- | :--- | :--- | :--- | :--- |
| **Word Quest** | 4 Letters · 6 Attempts | 5 Letters · 6 Attempts | 6 Letters · 6 Attempts | Difficulty base + unused-attempt bonus |
| **Word Hunter** | 8×8 Grid · 5 Words | 10×10 Grid · 8 Words | 12×12 Grid · 10 Words (Reverse) | Points per found word + completion bonus |
| **Word Shuffle** | 4–5 Letters · 2 Hints | 6–7 Letters · 2 Hints | 8–10 Letters · 3 Hints | Difficulty base + unused-hint bonus |

---

## Highlights

- **Hybrid Light & Dark Theme** — Instant Sun/Moon toggle saved in `localStorage` with zero-flash theme restoration on reload.
- **Smooth V-Logo Launch Intro** — GPU-composited split-tone **V** animation when opening or reloading the app.
- **100% Local & Offline-Capable** — Built-in curated dictionaries, session-level duplicate prevention, and local best-score tracking with no backend or login required.
- **Responsive Everywhere** — Smooth layout and touch support across Desktop PCs, Laptops, Tablets, and Mobile devices.
- **Subtle Audio Feedback** — Lightweight synthesized Web Audio cues with an instant On/Off toggle in settings.

---

## Design System

| Token | Light Mode | Dark Mode | Role |
| :--- | :---: | :---: | :--- |
| **Primary Accent** | `#7540D9` | `#7540D9` | Royal Purple actions, active states & highlights |
| **Secondary Accent** | `#A78BFA` | `#A78BFA` | Soft Lavender accents & dark-mode highlights |
| **Canvas** | `#F7F6FC` | `#111019` | Primary application background |
| **Surface Card** | `#FFFFFF` | `#1C1A29` | Elevated rounded game cards & panels |
| **Primary Ink** | `#171429` | `#F5F4FA` | High-contrast headings & letter tiles |

---

## Project Structure

```text
VERVIX/
├── index.html
├── public/
│   └── vervix-logo.svg               # Split-tone V brand logo
├── src/
│   ├── App.tsx                       # App state machine & theme sync
│   ├── index.css                     # Theme tokens & animations
│   ├── types/game.ts                 # Shared game & statistics types
│   ├── data/
│   │   ├── wordQuestWords.ts         # 4, 5, and 6-letter word lists
│   │   ├── wordHunterWords.ts        # Tiered word-search vocabularies
│   │   └── wordShuffleWords.ts       # 4–10 letter scramble vocabularies
│   ├── engine/
│   │   ├── wordQuest.ts              # Validation, evaluation & scoring
│   │   ├── wordHunter.ts             # Grid generation & line validation
│   │   └── wordShuffle.ts            # Scrambling, hints & scoring
│   ├── utils/
│   │   ├── storage.ts                # Theme, sound & best-score storage
│   │   └── sound.ts                  # Web Audio API feedback cues
│   └── components/
│       ├── Header.tsx                # Navigation, theme switch & settings
│       ├── HomeDashboard.tsx         # Main dashboard with 3 game cards
│       ├── DifficultySelector.tsx    # Per-mode difficulty selection
│       ├── ResultScreen.tsx          # Clean post-game summary
│       ├── SplashIntro.tsx           # Animated V logo launch screen
│       ├── CreditCard.tsx            # Creator credit card
│       └── games/
│           ├── WordQuestGame.tsx
│           ├── WordHunterGame.tsx
│           └── WordShuffleGame.tsx
└── package.json
Getting Started
Bash
# 1. Clone the repository
git clone https://github.com/subhajitdatta14/VERVIX.git
cd VERVIX

# 2. Install dependencies
npm install

# 3. Run in development mode
npm run dev

# 4. Build for production
npm run build
<div align="center">
VERVIX — The Art of Word Play
Created by Subhajit Datta · 14th December 2026
</div>
```
Add the V Logo File for GitHub (public/vervix-logo.svg)
Save this snippet as public/vervix-logo.svg in your repository so the V logo displays cleanly at the top of your README:
Xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 36" fill="none">
  <path d="M3 2H11.5L22 25.5L17.8 34H15.2L3 2Z" fill="#7540D9"/>
  <path d="M17.8 34L22 25.5L26.8 14.5H35.3L26.2 34H17.8Z" fill="#5B28B8"/>
  <path d="M27.9 12L32.5 2H41L36.4 12H27.9Z" fill="#A78BFA"/>
</svg>
