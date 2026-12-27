# LUMORA – A Festival of Wishes

## Overview
A 2D browser game inspired by the Chinese Lantern Festival (元宵节).

**Play:** https://lumora-codinginchristmas.onrender.com

## Concept
You are a lantern keeper. Hear six wishes, weave each lantern's light and release it. The town brightens with every wish and ends in a sky full of lanterns.

## Features
- Animated, scrolling festival town
- Keyboard and touch controls
- Light-weaving puzzles that get harder
- Synthesised sound, finale and replay
- Player records and top-10 leaderboard

**Scoring:** 100 per wish, up to 100 bonus for efficient taps, plus a time bonus of up to 300.

## Tech stack
HTML, CSS, JavaScript, Canvas, Web Audio, Flask, SQLite, Netlify, Render

## Architecture
```mermaid
graph LR
  A[Browser game on Netlify] -->|REST JSON| B[Flask on Render]
  B --> C[(SQLite)]
```

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/leaderboard | Top 10 |
| GET | /api/players/{name} | Plays and best score |
| POST | /api/runs | Save name, score, seconds |

## Local setup
```bash
cd backend
pip install -r requirements.txt
python app.py
# second terminal, from the project root
python -m http.server 8000 -d frontend
```
Open http://localhost:8000

## Deployment
1. Render: New > Blueprint, select this repo.
2. Put the Render URL in `frontend/config.js` and push.
3. Netlify: import the repo (settings come from `netlify.toml`).
4. Optional: set `ALLOWED_ORIGIN` on Render to your Netlify URL.

## Screenshots
![Start](docs/screenshots/start.png)
![Town](docs/screenshots/town.png)
![Puzzle](docs/screenshots/puzzle.png)

## Limitations
- Render's free tier sleeps and its disk is temporary, so scores reset on restart or redeploy. Use a persistent disk with `DB_PATH` to keep them.
- Scores are reported by the browser and can be forged.

## Asset credits
- Graphics: drawn in code with Canvas
- Sound: generated with Web Audio
- Font: Ma Shan Zheng from Google Fonts (SIL Open Font License)

## License
MIT
# Lumora-codinginchristmas
An immersive 2D adventure game  inspired by the Chinese Lantern Festival.
