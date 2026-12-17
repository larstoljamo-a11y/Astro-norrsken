"use client";

import { useState, useEffect, useCallback } from "react";
import DashboardView from "../components/DashboardView";
import CameraGuide from "../components/CameraGuide";
import PlacePicker from "../components/PlacePicker";

const STORAGE_PLACES = "astro_norrsken_places_v1";
const STORAGE_CACHE = "astro_norrsken_cache_v1";
const CACHE_MAX_AGE_MS = 30 * 60 * 1000;

export default function Home() {
  const [places, setPlaces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loadedStorage, setLoadedStorage] = useState(false);
  const [showAddPlace, setShowAddPlace] = useState(false);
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
        if (hit && hit.uppdaterad && Date.now() - new Date(hit.uppdaterad).getTime() < CACHE_MAX_AGE_MS) {
          setAstroData(hit);
          return;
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
      setAstroData((prev) => ({ ...(prev || {}), fel: ["Kunde inte nå servern just nu."] }));
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (activePlace) loadAstroData(activePlace, false);
    else setAstroData(null);
  }, [activePlace, loadAstroData]);

  const handleAddPlace = (place) => {
    const existing = places.find((p) => p.id === place.id);
    if (existing) {
      setSelectedId(existing.id);
      setShowAddPlace(false);
      return;
    }
    savePlaces([...places, { ...place, favorite: places.length === 0 }], place.id);
    setShowAddPlace(false);
  };

  const toggleFavorite = (id) => savePlaces(places.map((p) => ({ ...p, favorite: p.id === id })));

  const removePlace = (id) => {
    const filtered = places.filter((p) => p.id !== id);
    if (filtered.length > 0 && !filtered.some((p) => p.favorite)) filtered[0].favorite = true;
    savePlaces(filtered, filtered.length > 0 ? filtered[0].id : null);
  };

  if (!loadedStorage) return null;
  const isCameraTab = tab === "camera";

  return (
    <main className={isCameraTab ? "min-h-screen pb-12 bg-black text-red-400" : "min-h-screen pb-12 bg-slate-950 text-slate-100"}>
      <div className="max-w-lg mx-auto px-4 pt-5 space-y-5">
        <header className="flex items-center justify-between gap-2">
          <div>
            <h1 className={isCameraTab ? "text-xl font-bold text-red-500" : "text-xl font-bold text-white"}>Astro & Norrsken</h1>
                      <p className={isCameraTab ? "text-xs text-red-500/70" : "text-xs text-slate-400"}>Norrsken, stjärnor & mobilguide</p>

          </div>
          {places.length > 0 && (
            <button onClick={() => setShowAddPlace(!showAddPlace)} className={isCameraTab ? "px-3.5 py-2 rounded-xl text-sm font-semibold border bg-red-950/40 border-red-800/60 text-red-400" : "px-3.5 py-2 rounded-xl text-sm font-semibold border bg-slate-900 border-slate-700 text-emerald-400 hover:bg-slate-800"}>
              {showAddPlace ? "Stäng" : "+ Plats"}
            </button>
          )}
        </header>

        {places.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {places.map((p) => (
              <div key={p.id} className={p.id === selectedId ? (isCameraTab ? "flex items-center rounded-xl border text-sm shrink-0 bg-red-950/70 border-red-600 text-red-200" : "flex items-center rounded-xl border text-sm shrink-0 bg-emerald-950/60 border-emerald-500/60 text-white") : (isCameraTab ? "flex items-center rounded-xl border text-sm shrink-0 bg-neutral-950 border-red-950 text-red-500/70" : "flex items-center rounded-xl border text-sm shrink-0 bg-slate-900/90 border-slate-800 text-slate-300")}>
                <button onClick={() => toggleFavorite(p.id)} className="pl-3 pr-1.5 py-2 text-base">{p.favorite ? "★" : "☆"}</button>
                <button onClick={() => setSelectedId(p.id)} className="pr-2.5 py-2 font-medium max-w-[140px] truncate">{p.name}</button>
                <button onClick={() => removePlace(p.id)} className="pr-2.5 pl-1 py-2 opacity-60 hover:opacity-100 text-xs">✕</button>
              </div>
            ))}
          </div>
        )}

        {(places.length === 0 || showAddPlace) && <PlacePicker hasPlaces={places.length > 0} onSelectPlace={handleAddPlace} />}

        {activePlace && (
                      <button onClick={() => setTab("dashboard")} className={!isCameraTab ? "py-3 rounded-xl text-sm font-semibold bg-emerald-600 text-white shadow" : "py-3 rounded-xl text-sm font-semibold text-red-500/70 hover:text-red-400"}>🌌 Himlen nu</button>
              <button onClick={() => setTab("camera")} className={isCameraTab ? "py-3 rounded-xl text-sm font-semibold bg-red-900/80 text-red-100 border border-red-600/60" : "py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-white"}>📷 Kameraguide</button>

                          <button onClick={() => setTab("camera")} className={isCameraTab ? "py-3 rounded-xl text-sm font-semibold bg-red-900/80 text-red-100 border border-red-600/60" : "py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-white"}>📷 Kameraguide</button>

              <button onClick={() => setTab("camera")} className={isCameraTab ? "py-3 rounded-xl text-sm font-semibold bg-red-900/80 text-red-100 border border-red-600/60" : "py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-white"}>📷 Kameraguide (S25)</button>
            </nav>
            {tab === "dashboard" && <DashboardView activePlace={activePlace} astroData={astroData} loadingData={loadingData} onRefresh={() => loadAstroData(activePlace, true)} />}
            {tab === "camera" && <CameraGuide moonIllumination={astroData?.mane_upplyst_procent} />}
          </>
        )}
      </div>
    </main>
  );
}
