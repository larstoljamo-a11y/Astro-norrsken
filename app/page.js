"use client";

import { useState, useEffect, useCallback } from "react";
import DashboardView from "../components/DashboardView";
import CameraGuide from "../components/CameraGuide";

const STORAGE_PLACES = "astro_norrsken_places_v1";
const STORAGE_CACHE = "astro_norrsken_cache_v1";
const CACHE_MAX_AGE_MS = 30 * 60 * 1000;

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
            if (j.results && j.results[0]) name = j.results[0].name;
          }
        } catch {}

        const id = `gps_${Date.now()}`;
        const isFirst = places.length === 0;
        savePlaces([...places, { id, name, lat, lon, favorite: isFirst }], id);
        setGpsStatus(null);
        setShowAddPlace(false);
      },
      () => setGpsStatus("denied"),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleSearch = async () => {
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
    const newPlace = {
      id,
      name: item.name,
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
    savePlaces(places.map((p) => ({ ...p, favorite: p.id === id })));
  };

  const removePlace = (id) => {
    const filtered = places.filter((p) => p.id !== id);
    if (filtered.length > 0 && !filtered.some((p) => p.favorite)) {
      filtered[0].favorite = true;
    }
    savePlaces(filtered, filtered.length > 0 ? filtered[0].id : null);
  };

  if (!loadedStorage) return null;
  const isCameraTab = tab === "camera";

  return (
    <main className={isCameraTab ? "min-h-screen pb-12 bg-black text-red-400" : "min-h-screen pb-12 bg-slate-950 text-slate-100"}>
      <div className="max-w-lg mx-auto px-4 pt-5 space-y-5">
        <header className="flex items-center justify-between gap-2">
          <div>
            <h1 className={isCameraTab ? "text-xl font-bold text-red-500" : "text-xl font-bold text-white"}>
              Astro & Norrsken
            </h1>
            <p className={isCameraTab ? "text-xs text-red-500/70" : "text-xs text-slate-400"}>
              Norrsken, stjärnor & S25-guide
            </p>
          </div>
          {places.length > 0 && (
            <button
              onClick={() => setShowAddPlace(!showAddPlace)}
              className={
                isCameraTab
                  ? "px-3.5 py-2 rounded-xl text-sm font-semibold border bg-red-950/40 border-red-800/60 text-red-400"
                  : "px-3.5 py-2 rounded-xl text-sm font-semibold border bg-slate-900 border-slate-700 text-emerald-400 hover:bg-slate-800"
              }
            >
              {showAddPlace ? "Stäng" : "+ Plats"}
            </button>
          )}
        </header>

        {places.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {places.map((p) => {
              const active = p.id === selectedId;
              const pillClass = active
                ? isCameraTab
                  ? "flex items-center rounded-xl border text-sm shrink-0 bg-red-950/70 border-red-600 text-red-200"
                  : "flex items-center rounded-xl border text-sm shrink-0 bg-emerald-950/60 border-emerald-500/60 text-white"
                : isCameraTab
                ? "flex items-center rounded-xl border text-sm shrink-0 bg-neutral-950 border-red-950 text-red-500/70"
                : "flex items-center rounded-xl border text-sm shrink-0 bg-slate-900/90 border-slate-800 text-slate-300";

              return (
                <div key={p.id} className={pillClass}>
                  <button onClick={() => toggleFavorite(p.id)} className="pl-3 pr-1.5 py-2 text-base">
                    {p.favorite ? "★" : "☆"}
                  </button>
                  <button onClick={() => setSelectedId(p.id)} className="pr-2.5 py-2 font-medium max-w-[140px] truncate">
                    {p.name}
                  </button>
                  <button onClick={() => removePlace(p.id)} className="pr-2.5 pl-1 py-2 opacity-60 hover:opacity-100 text-xs">
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {(places.length === 0 || showAddPlace) && (
          <section className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white">
              {places.length === 0 ? "Välj din plats för att börja" : "Lägg till en ny plats"}
            </h2>
            <p className="text-xs text-slate-400">
              Första platsen sparas som favorit (★) i din mobil. Inga konton krävs.
            </p>

            <button
              onClick={handleUseGps}
              disabled={gpsStatus === "loading"}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <span>📍</span>
              <span>{gpsStatus === "loading" ? "Hämtar GPS-position..." : "Använd min GPS-position"}</span>
            </button>

            {gpsStatus === "denied" && (
              <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-700/50 text-amber-200 text-xs space-y-2">
                <p>GPS-åtkomst nekades eller kunde inte hämtas. Sök din ort nedan eller ge platstillstånd.</p>
                <button onClick={handleUseGps} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold">
                  Försök igen
                </button>
              </div>
            )}

            <div className="text-center text-xs text-slate-500">eller sök ort</div>

            <div className="flex gap-2">
              <input
