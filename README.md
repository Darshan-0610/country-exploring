# 🌍 Cyber Atlas — Country Explorer

A futuristic, dark-themed country explorer web app built with **Node.js + Express + EJS**, powered by the free [REST Countries API](https://restcountries.com/). Created as a Full Stack Development lab assignment.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔍 **Search Countries** | Search any country by name — partial matches supported |
| 🏳 **Country Detail** | Flag · Capital · Population · Region · Subregion · Official Name |
| 💱 **Economy** | Currencies, calling codes, car driving side |
| 🌐 **Geography** | Area, coordinates, continents, timezones |
| 👥 **Demographics** | Languages spoken, population % of world |
| 🗺 **Map Link** | One-click to Google Maps |
| 🔗 **Neighbors** | Bordering countries with clickable flag cards |
| ⚜ **Coat of Arms** | Displays official coat of arms when available |
| ⟳ **Random Country** | Discover a random nation instantly |
| ⇄ **Compare Nations** | Side-by-side country comparison with winner highlights |
| 🎨 **Futuristic UI** | Glassmorphism · 3D card tilt · animated star field · neon glow |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/country-explorer.git
cd country-explorer

# 2. Install dependencies
npm install

# 3. Start the server
npm start

# Or for development with auto-reload:
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## 📁 Project Structure

```
country-explorer/
├── public/
│   ├── css/
│   │   └── style.css        # Futuristic dark-theme CSS
│   └── js/
│       └── main.js          # 3D tilt, starfield, animations
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── index.ejs            # Home / Search page
│   ├── country.ejs          # Country detail page
│   ├── compare.ejs          # Compare two countries
│   └── error.ejs
├── server.js                # Express app + API routes
├── package.json
└── .gitignore
```

---

## 🔌 API Used

**REST Countries API v3.1** — Free, no auth required  
`https://restcountries.com/v3.1/`

Endpoints used:
- `/name/{name}` — search by country name
- `/alpha/{code}` — get country by ISO code
- `/alpha?codes=US,JP,...` — batch fetch by codes
- `/all?fields=cca2` — get all country codes (for random)

---

## 🛠 Tech Stack

- **Backend:** Node.js, Express.js, Axios
- **Templating:** EJS
- **Styling:** Custom CSS (Glassmorphism · 3D transforms · CSS animations)
- **Fonts:** Orbitron · Rajdhani · Share Tech Mono (Google Fonts)
- **API:** REST Countries v3.1

---

## 📚 Assignment Info

**Course:** Full Stack Development — SE Computer Engineering  
**Experiment:** 4B — Node.js and Express.js II  
**Roll Nos 55–63:** REST Countries API — search for a country, display Capital, Population, Region & Flag

---

## 📄 License

MIT
