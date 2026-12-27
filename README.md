# 🏮 LUMORA – A Festival of Wishes (元宵节)

A 2D browser game inspired by the Chinese Lantern Festival, built for a 7-hour solo hackathon.

**▶ Play:** https://lumora-codinginchristmas.onrender.com

## Contents
- [Overview and objectives](#overview-and-objectives)
- [Festival theme and concept](#festival-theme-and-concept)
- [Features and gameplay](#features-and-gameplay)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Installation and execution](#installation-and-execution)
- [Deployment](#deployment)
- [Testing checklist](#testing-checklist)
- [Limitations](#limitations)
- [Credits and references](#credits-and-references)
- [License](#license)

## Overview and objectives
LUMORA is a short, playable story in which you help a town celebrate the Lantern Festival. The project aims to:

- **Be original:** turn a festival tradition into an explore-and-puzzle game.
- **Play well:** simple controls, rising difficulty and a rewarding finale.
- **Be accessible:** run in the browser with keyboard or touch, with no install for players.
- **Ship:** be deployed and playable online.

## Festival theme and concept
The Lantern Festival (元宵节) falls on the 15th day of the first lunar month and closes the Chinese New Year celebrations. People display lanterns, solve lantern riddles and eat *tangyuan*.

In LUMORA you are a **lantern keeper**. Six townsfolk each have a wish. You weave light into their lanterns and send them skyward. The town brightens with every wish and ends in a sky full of lanterns.

## Features and gameplay

### Features
- Animated, scrolling festival town
- Keyboard controls, plus on-screen left, right and Talk buttons
- Sound on/off button, wish counter and live score
- Light-weaving puzzles that get harder
- Synthesised sound, finale and replay
- Player records and a top-10 leaderboard

### How to play
1. Press **Light the festival** to start.
2. Walk through the town with the **arrow keys** or **A / D** (or the on-screen buttons).
3. Press **E** or **Space** to talk to a townsperson and hear their wish.
4. Light all nine silk panels (3×3). Each tap flips a panel and its neighbours. The game shows your taps and the best possible count, and you can restart a lantern.
5. Release the lantern.
6. Grant all **six wishes** to reach the finale.

### Scoring
| Source | Points |
|---|---|
| Each wish granted | 100 |
| Efficient taps | up to 100 |
| Finishing time | up to 300 |

## Screenshots
| Start | Town | Puzzle |
|---|---|---|
| ![Start screen](docs/screenshots/start.png) | ![Festival town](docs/screenshots/town.png) | ![Light-weaving puzzle](docs/screenshots/puzzle.png) |
| The opening screen | Walking the festival town | Grandmother Lin’s wish |

## Technology stack
| Area | Tools |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Graphics | Canvas API |
| Sound | Web Audio API |
| Backend | Python, Flask (REST, JSON) |
| Database | SQLite |
| Hosting | Render (Netlify config included) |
| Version control | Git, GitHub |

## Architecture
```mermaid
graph LR
  P[Player] --> A[Browser game: Canvas + Web Audio]
  A -->|REST / JSON| B[Flask API]
  B --> C[(SQLite)]
```

The game runs entirely in the browser. The API only stores runs and returns player records and the leaderboard.

### API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/leaderboard` | Top 10 scores |
| GET | `/api/players/{name}` | Plays and best score |
| POST | `/api/runs` | Save name, score and seconds |

## Project structure
```text
.
├── backend/
│   ├── app.py              # Flask API and SQLite storage
│   └── requirements.txt    # Python dependencies
├── frontend/
│   └── config.js           # Backend URL (plus the game files)
├── docs/
│   └── screenshots/        # Images used in this README
├── netlify.toml            # Netlify settings
├── LICENSE
└── README.md
```

## Installation and execution
**Requirements:** Python 3, pip, Git and a modern browser.

```bash
git clone https://github.com/nehasampathkumar/Lumora-codinginchristmas.git
cd Lumora-codinginchristmas

# Terminal 1: backend
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py

# Terminal 2: frontend, from the project root
python -m http.server 8000 -d frontend
```
Open http://localhost:8000. To use a local backend, set its URL in `frontend/config.js`.

| Variable | Purpose |
|---|---|
| `ALLOWED_ORIGIN` | Frontend URL allowed to call the API (optional) |
| `DB_PATH` | Location of the SQLite database file |

## Deployment
1. **Render:** New > Blueprint, then select the repository.
2. Put the backend URL in `frontend/config.js` and push.
3. **Netlify (optional alternative for the frontend):** import the repository; settings come from `netlify.toml`.
4. Optionally set `ALLOWED_ORIGIN` on Render to the frontend URL.

## Testing checklist
- [ ] Game loads and starts
- [ ] Keyboard and touch controls work
- [ ] All six wishes lead to the finale
- [ ] Score saves and appears on the leaderboard
- [ ] Replay works

## Limitations
- Render's free tier sleeps, so the first load can be slow.
- Its disk is temporary, so scores reset on restart or redeploy. A persistent disk with `DB_PATH` keeps them.
- Scores are reported by the browser and can be forged.

## Credits and references
| Resource | Use | Licence / link |
|---|---|---|
| Graphics | Drawn in code with Canvas | Original |
| Sound | Generated with Web Audio | Original |
| Ma Shan Zheng | Font | [SIL OFL](https://fonts.google.com/specimen/Ma+Shan+Zheng) |
| Flask | Backend framework | [BSD-3-Clause](https://flask.palletsprojects.com/) |
| Canvas API | Reference | [MDN](https://developer.mozilla.org/docs/Web/API/Canvas_API) |
| Web Audio API | Reference | [MDN](https://developer.mozilla.org/docs/Web/API/Web_Audio_API) |
| Lantern Festival | Theme background | [Wikipedia](https://en.wikipedia.org/wiki/Lantern_Festival) |

## License
Released under the [MIT License](LICENSE).
