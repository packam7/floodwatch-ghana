# FloodWatch Ghana 🌊

> Community-powered live flood alerts, flood risk zones, and traffic reports across Ghana.

**Live site:** [floodwatch-ghana.netlify.app](https://floodwatch-ghana.netlify.app)

---

## Features

- 🗺 **Interactive map** — real GPS-accurate pins for flooded areas, flood-risk zones, and traffic jams across Ghana
- 📍 **My location** — detects your position and shows nearby incidents within 10km
- ✅ **Upvote reports** — confirm incidents reported by other community members
- 🤖 **AI assistant** — Claude-powered chat that knows all live reports and answers questions like *"Is the road through Lapaz safe?"*
- 🌧 **Ghana Met integration** — pulls live rainfall data from Open-Meteo for real-time weather alerts
- 📢 **Report incidents** — submit flooded areas, risk zones, or traffic jams with severity levels

---

## Tech stack

| Layer | Technology |
|---|---|
| Map | [Leaflet.js](https://leafletjs.com) + CartoDB tiles |
| Weather | [Open-Meteo API](https://open-meteo.com) (free, no key needed) |
| AI chat | [Anthropic Claude API](https://www.anthropic.com) |
| Hosting | Netlify (static) |
| Language | Vanilla HTML/CSS/JS — zero build step |

---

## Deploy in 60 seconds

### Option A — Netlify (recommended)

1. Fork this repo
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**
3. Select your fork — Netlify auto-detects `netlify.toml`
4. Click **Deploy** — done

### Option B — GitHub Pages

1. Fork this repo
2. Go to repo **Settings** → **Pages**
3. Source: **Deploy from branch** → `main` → `/ (root)`
4. Your site will be live at `https://yourusername.github.io/floodwatch-ghana`

### Option C — Run locally

```bash
git clone https://github.com/YOUR_USERNAME/floodwatch-ghana.git
cd floodwatch-ghana
# Open index.html in your browser — no build step needed
open index.html
```

---

## Project structure

```
floodwatch-ghana/
├── index.html        # Main app shell
├── style.css         # All styles
├── data.js           # Seed report data + coordinate lookup
├── map.js            # Leaflet map + markers
├── app.js            # Sidebar, filters, upvoting, modal
├── chat.js           # AI assistant (Anthropic API)
├── met.js            # Ghana Met / Open-Meteo weather alerts
├── location.js       # Geolocation + nearby reports
├── netlify.toml      # Netlify config
└── README.md
```

---

## Contributing

Pull requests welcome. Key areas to contribute:

- Add more seed reports for Northern, Volta, and Western regions
- Improve the AI prompt with more Ghana-specific road knowledge
- Add push notifications for high-severity alerts
- Add offline support via Service Worker

---

## Data sources

- **Community reports** — submitted by users via the platform
- **Weather** — [Open-Meteo](https://open-meteo.com) (free, open-source)
- **Map tiles** — [CartoDB](https://carto.com) via Leaflet

---

## License

MIT — free to use, fork, and deploy.

Built for Ghana 🇬🇭
