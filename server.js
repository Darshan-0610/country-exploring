import express from "express";
import axios from "axios";

const app = express();
const port = 3000;
const API_BASE = "https://restcountries.com/v3.1";

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// ─── HOME — Search Page ────────────────────────────────────────────────────────
app.get("/", async (req, res) => {
  const query = req.query.q?.trim();
  let results = [];
  let error = null;
  let featured = [];

  try {
    // Always load 8 featured/popular countries for the hero grid
    const featuredCodes = ["US", "JP", "BR", "FR", "NG", "IN", "AU", "EG"];
    const featuredRes = await axios.get(
      `${API_BASE}/alpha?codes=${featuredCodes.join(",")}&fields=name,flags,region,capital,population,cca2`
    );
    featured = featuredRes.data;
  } catch (e) {
    // non-fatal
  }

  if (query) {
    try {
      const response = await axios.get(
        `${API_BASE}/name/${encodeURIComponent(query)}?fields=name,flags,region,capital,population,cca2,cca3`
      );
      results = response.data;
    } catch (err) {
      if (err.response?.status === 404) {
        error = `No countries found for "${query}". Try a different name.`;
      } else {
        error = "Failed to reach the Countries API. Please try again.";
      }
    }
  }

  res.render("index", { query: query || "", results, featured, error });
});

// ─── RANDOM COUNTRY ────────────────────────────────────────────────────────────
app.get("/random", async (req, res) => {
  try {
    const response = await axios.get(`${API_BASE}/all?fields=cca2`);
    const all = response.data;
    const random = all[Math.floor(Math.random() * all.length)];
    res.redirect(`/country/${random.cca2}`);
  } catch (err) {
    res.redirect("/?error=random");
  }
});

// ─── COUNTRY DETAIL PAGE ───────────────────────────────────────────────────────
app.get("/country/:code", async (req, res) => {
  const { code } = req.params;
  try {
    const response = await axios.get(`${API_BASE}/alpha/${code}`);
    const country = response.data[0];

    // Fetch neighboring countries (borders)
    let neighbors = [];
    if (country.borders && country.borders.length > 0) {
      try {
        const borderRes = await axios.get(
          `${API_BASE}/alpha?codes=${country.borders.join(",")}&fields=name,flags,cca2`
        );
        neighbors = borderRes.data;
      } catch (e) {
        // non-fatal
      }
    }

    // Format helpers
    const currencies = country.currencies
      ? Object.values(country.currencies).map((c) => `${c.name} (${c.symbol || "?"})`)
      : ["N/A"];

    const languages = country.languages
      ? Object.values(country.languages)
      : ["N/A"];

    const callingCodes = country.idd
      ? (country.idd.suffixes || []).map((s) => country.idd.root + s)
      : ["N/A"];

    const timezones = country.timezones || ["N/A"];
    const capital = country.capital?.[0] || "N/A";
    const population = country.population?.toLocaleString() || "N/A";
    const region = country.region || "N/A";
    const subregion = country.subregion || "N/A";
    const flag = country.flags?.svg || country.flags?.png || "";
    const flagAlt = country.flags?.alt || `Flag of ${country.name.common}`;
    const coat = country.coatOfArms?.svg || country.coatOfArms?.png || null;
    const maps = country.maps?.googleMaps || null;
    const area = country.area?.toLocaleString() || "N/A";
    const independent = country.independent ?? "N/A";
    const unMember = country.unMember ?? false;
    const continents = country.continents || [];
    const startOfWeek = country.startOfWeek || "N/A";
    const carSide = country.car?.side || "N/A";
    const carSigns = country.car?.signs || [];
    const latlng = country.latlng || [];

    // Population relative scale (world pop ~8B)
    const popPercent = country.population
      ? ((country.population / 8_000_000_000) * 100).toFixed(4)
      : 0;

    res.render("country", {
      name: country.name.common,
      officialName: country.name.official,
      capital,
      population,
      popPercent,
      region,
      subregion,
      flag,
      flagAlt,
      coat,
      currencies,
      languages,
      callingCodes,
      timezones,
      maps,
      area,
      independent,
      unMember,
      continents,
      startOfWeek,
      carSide,
      carSigns,
      latlng,
      neighbors,
      cca2: code.toUpperCase(),
    });
  } catch (err) {
    res.render("error", { message: `Country with code "${code}" not found.` });
  }
});

// ─── COMPARE (bonus) ──────────────────────────────────────────────────────────
app.get("/compare", async (req, res) => {
  const { a, b } = req.query;
  let countryA = null,
    countryB = null,
    error = null;

  if (a && b) {
    try {
      const [resA, resB] = await Promise.all([
        axios.get(`${API_BASE}/alpha/${a}`),
        axios.get(`${API_BASE}/alpha/${b}`),
      ]);
      countryA = resA.data[0];
      countryB = resB.data[0];
    } catch {
      error = "One or both country codes are invalid.";
    }
  }

  res.render("compare", { countryA, countryB, a: a || "", b: b || "", error });
});

app.listen(port, () => {
  console.log(`\n🌍  Country Explorer running at http://localhost:${port}\n`);
});
