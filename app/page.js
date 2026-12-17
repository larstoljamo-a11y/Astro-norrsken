"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_PLACES = "astro_norrsken_places_v1";
const STORAGE_CACHE = "astro_norrsken_cache_v1";
const CACHE_MAX_AGE_MS = 30 * 60 * 1000; // 30 minuter

const S25_GUIDES = {
  milkyway: {
    title: "Vintergatan & Stjärnor",
    tripod: {
      shutter: "15 sek (max 20 sek)",
      iso: "ISO 1600 – 3200",
      focus: "Manuell 0.8 (Oändligt)",
      kelvin: "3900K",
      lens: "1x Huvudkamera (23mm f/1.7)",
      tip: "Använd 2 sek timer eller S-Pen så kameran inte skakar. Stäng av bildstabilisering (OIS) om du använder Pro-läge på stativ.",
    },
    handheld: {
      shutter: "1/4 – 1/2 sek",
      iso: "ISO 6400 – 12800",
      focus: "Manuell 0.8 (Oändligt)",
      kelvin: "3900K",
      lens: "1x Huvudkamera (23mm f/1.7)",
      tip: "Vintergatan kräver egentligen stativ. Luta mobilen stadigt mot en sten, biltak eller ryggsäck för bästa resultat.",
    },
  },
  aurora: {
    title: "Norrsken",
    tripod: {
      shutter: "4 – 8 sek (snabbt norrsken: 2–4 sek)",
      iso: "ISO 800 – 1600",
      focus: "Manuell 0.8 (Oändligt)",
      kelvin: "4000K",
      lens: "1x Huvudkamera eller 0.6x Ultravidvinkel",
      tip: "Dansar norrskenet snabbt? Korta slutartiden till 2–3 sek så blir gardinerna skarpa istället för en grön dimma.",
    },
    handheld: {
      shutter: "1/4 – 1/2 sek",
      iso: "ISO 3200 – 6400",
      focus: "Manuell 0.8 (Oändligt)",
      kelvin: "4000K",
      lens: "1x Huvudkamera (ljusstarkast)",
      tip: "Håll armbågarna tätt mot kroppen och andas ut precis när du trycker av.",
    },
  },
  moon: {
    title: "Måne",
    tripod: {
      shutter: "1/250 – 1/500 sek",
      iso: "ISO 100 – 200",
      focus: "Manuell 0.8 – 1.0 (Oändligt)",
      kelvin: "4800K",
      lens: "3x eller 5x Teleobjektiv",
      tip: "Månen är starkt belyst av solen! Sänk exponeringen rejält tills kratrarna framträder tydligt.",
    },
    handheld: {
      shutter: "1/500 – 1/1000 sek",
      iso: "ISO 200 – 400",
      focus: "Autofokus (tryck på månen) eller 0.8",
      kelvin: "4800K",
      lens: "3x eller 5x Teleobjektiv",
      tip: "Snabb slutartid gör att du kan fota månen knivskarpt på fri hand utan skakningsoskärpa.",
    },
  },
  bluehour: {
    title: "Blå timmen",
    tripod: {
      shutter: "1/2 – 4 sek",
      iso: "ISO 50 – 100",
      focus: "Autofokus på förgrunden",
      kelvin: "4500K – 5200K",
      lens: "1x Huvudkamera eller 0.6x Vidvinkel",
      tip: "Lågt ISO ger helt brusfria landskapsbilder med djupblå himmel och varma ljus.",
    },
    handheld: {
      shutter: "1/30 – 1/60 sek",
      iso: "ISO 400 – 800",
      focus: "Autofokus",
      kelvin: "4500K – 5200K",
      lens: "1x Huvudkamera",
      tip: "S25:ans optiska bildstabilisering klarar 1/30 sek galant på fri hand.",
    },
  },
};

export default function Home() {
  const [places, setPlaces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loadedStorage, setLoadedStorage] = useState(false);

  const [showAddPlace, setShowAddPlace] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [gpsStatus, setGpsStatus] = useState(null);

  const [tab, setTab] = useState("dashboard");
  const [astroData, setAstroData] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [copiedType, setCopiedType] = useState(null);

  // Kameraguide state
  const [motive, setMotive] = useState("aurora");
  const [stability, setStability] = useState("tripod");

  // Läs sparade platser vid start
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_PLACES) || "[]");
      if (Array.isArray(saved) && saved.length > 0) {
        setPlaces(saved);
        const fav = saved.find((p) => p.favorite) || saved[0];
        setSelectedId(fav.id);
      }
    } catch {}
    setLoadedStorage(true);
  }, []);

  const savePlaces = (updated, newSelectedId) => {
    setPlaces(updated);
    localStorage.setItem(STORAGE_PLACES, JSON.stringify(updated));
    if (newSelectedId) setSelectedId(newSelectedId);
  };

  const activePlace = places.find((p) => p.id === selectedId) || null;

  // Hämta astro-data (med 30 min cache)
  const loadAstroData = useCallback(async (place, force = false) => {
    if (!place) return;
    const cacheKey = `${place.lat.toFixed(3)}_${place.lon.toFixed(3)}`;

    if (!force) {
      try {
        const allCache = JSON.parse(localStorage.getItem(STORAGE_CACHE) || "{}");
        const hit = allCache[cacheKey];
        if (hit && hit.uppdaterad) {
          const age = Date.now() - new Date(hit.uppdaterad).getTime();
          if (age < CACHE_MAX_AGE_MS) {
            setAstroData(hit);
            return;
          }
        }
      } catch {}
    }

    setLoadingData(true);
    try {
      const url = `/api/astro?lat=${place.lat}&lon=${place.lon}&plats=${encodeURIComponent(place.name)}`;
      const res = await fetch(url);
      const data = await res.json();
      setAstroData(data);
      try {
        const allCache = JSON.parse(localStorage.getItem(STORAGE_CACHE) || "{}");
        allCache[cacheKey] = data;
        localStorage.setItem(STORAGE_CACHE, JSON.stringify(allCache));
      } catch {}
    } catch {
      setAstroData((prev) => ({
        ...(prev || {}),
        fel: ["Kunde inte nå servern just nu. Kontrollera internetanslutningen."],
      }));
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (activePlace) {
      loadAstroData(activePlace, false);
    } else {
      setAstroData(null);
    }
  }, [activePlace, loadAstroData]);

  // GPS-position
  const handleUseGps = () => {
    setGpsStatus("loading");
    if (!navigator.geolocation) {
      setGpsStatus("denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        let name = `GPS (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
        try {
          const revUrl = [
            "https:/",
            "geocoding-api" + ".open-meteo.com",
            "v1",
            `reverse?latitude=${lat}&longitude=${lon}&language=sv&count=1`,
          ].join("/");
          const r = await fetch(revUrl);
          if (r.ok) {
            const j = await r.json();
            if (j.results && j.results[0]) {
              name = j.results[0].name;
            }
          }
        } catch {}

        const id = `gps_${Date.now()}`;
        const isFirst = places.length === 0;
        const newPlace = { id, name, lat, lon, favorite: isFirst };
        savePlaces([...places, newPlace], id);
        setGpsStatus(null);
        setShowAddPlace(false);
      },
      () => {
        setGpsStatus("denied");
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  // Sök ort via Open-Meteo Geocoding
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const geoUrl = [
        "https:/",
        "geocoding-api" + ".open-meteo.com",
        "v1",
        `search?name=${encodeURIComponent(searchQuery.trim())}&count=6&language=sv&format=json`,
      ].join("/");
      const res = await fetch(geoUrl);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const addSearchedPlace = (item) => {
    const id = `place_${item.id || Date.now()}`;
    const existing = places.find((p) => p.id === id);
    if (existing) {
      setSelectedId(existing.id);
      setShowAddPlace(false);
      return;
    }
    const isFirst = places.length === 0;
    const label = item.admin1 ? `${item.name} (${item.admin1})` : item.name;
    const newPlace = {
      id,
      name: item.name,
      label,
      lat: Number(item.latitude.toFixed(4)),
      lon: Number(item.longitude.toFixed(4)),
      favorite: isFirst,
    };
    savePlaces([...places, newPlace], id);
    setSearchQuery("");
    setSearchResults([]);
    setShowAddPlace(false);
  };

  const toggleFavorite = (id) => {
    const updated = places.map((p) => ({ ...p, favorite: p.id === id }));
    savePlaces(updated);
  };

  const removePlace = (id) => {
    const filtered = places.filter((p) => p.id !== id);
    if (filtered.length > 0 && !filtered.some((p) => p.favorite)) {
      filtered[0].favorite = true;
    }
    const nextId = filtered.length > 0 ? filtered[0].id : null;
    savePlaces(filtered, nextId);
  };

  const copyText = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  if (!loadedStorage) return null;

  const isCameraTab = tab === "camera";
  const currentGuide = S25_GUIDES[motive][stability];
  const moonWarning =
    astroData &&
    astroData.mane_upplyst_procent > 40 &&
    (motive === "milkyway" || motive === "aurora");

  return (
    <main
      className={`min-h-screen pb-12 transition-colors duration-300 ${
        isCameraTab
          ? "bg-black text-red-400"
          : "bg-slate-950 text-slate-100"
      }`}
    >
      <div className="max-w-lg mx-auto px-4 pt-5 space-y-5">
        {/* TOPPBAR */}
        <header className="flex items-center justify-between gap-2">
          <div>
            <h1
              className={`text-xl font-bold tracking-tight ${
                isCameraTab ? "text-red-500" : "text-white"
              }`}
            >
              Astro & Norrsken
            </h1>
            <p
              className={`text-xs ${
                isCameraTab ? "text-red-500/70" : "text-slate-400"
              }`}
