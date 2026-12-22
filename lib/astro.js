const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

function toJulian(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

function fromJulian(j) {
  return new Date((j - 2440587.5) * 86400000);
}

export function getSunTimes(date, lat, lon) {
  const lw = -lon * RAD;
  const phi = lat * RAD;
  const d = toJulian(date) - 2451545.0;
  const n = Math.round(d - 0.0009 - lw / (2 * Math.PI));
  const ds = 0.0009 + lw / (2 * Math.PI) + n;
  const M = (357.5291 + 0.98560028 * ds) * RAD;
  const C = (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) * RAD;
  const L = (M * DEG + C * DEG + 180 + 102.9372) * RAD;
  const Jtransit = 2451545.0 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const dec = Math.asin(Math.sin(L) * Math.sin(23.4397 * RAD));

  function getHourAngle(hDeg) {
    const h = hDeg * RAD;
    const cosW = (Math.sin(h) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
    if (cosW > 1) return null;
    if (cosW < -1) return "ALWAYS_ABOVE";
    return Math.acos(cosW);
  }

  function calcEvent(hDeg) {
    const w = getHourAngle(hDeg);
    if (w === null || w === "ALWAYS_ABOVE") return { rise: null, set: null, status: w };
    const Jrise = Jtransit - w / (2 * Math.PI);
    const Jset = Jtransit + w / (2 * Math.PI);
    return { rise: fromJulian(Jrise), set: fromJulian(Jset), status: "OK" };
  }

  const sun = calcEvent(-0.833);
  const blue = calcEvent(-6);
  const astro = calcEvent(-18);

  return {
    sunrise: sun.rise,
    sunset: sun.set,
    blueMorning: blue.rise,
    blueEvening: blue.set,
    astroMorning: astro.rise,
    astroEvening: astro.set,
    astroStatus: astro.status,
  };
}

export function getMoonInfo(date) {
  const synodicMonth = 29.53058867;
  const knownNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
  const daysSince = (date.getTime() - knownNewMoon.getTime()) / 86400000;
  const phase = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const fraction = phase / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * fraction)) / 2) * 100);

  let name = "Nymåne";
  let icon = "🌑";
  if (fraction < 0.03 || fraction >= 0.97) {
    name = "Nymåne";
    icon = "🌑";
  } else if (fraction < 0.22) {
    name = "Tilltagande skära";
    icon = "🌒";
  } else if (fraction < 0.28) {
    name = "Första kvarteret";
    icon = "🌓";
  } else if (fraction < 0.47) {
    name = illumination >= 90 ? "Nästan fullmåne" : "Tilltagande måne";
    icon = "🌔";
  } else if (fraction < 0.53) {
    name = "Fullmåne";
    icon = "🌕";
  } else if (fraction < 0.72) {
    name = illumination >= 90 ? "Nästan fullmåne" : "Avtagande måne";
    icon = "🌖";
  } else if (fraction < 0.78) {
    name = "Sista kvarteret";
    icon = "🌗";
  } else {
    name = "Avtagande skära";
    icon = "🌘";
  }

  return { name, illumination, icon };
}
export function getMoonTimes(date, lat, lon) {
  const rad = Math.PI / 180;
  const hc = 0.133 * rad;
  const t0 = new Date(date);
  t0.setHours(0, 0, 0, 0);

  function moonAlt(hOffset) {
    const d = (t0.getTime() + hOffset * 3600000) / 86400000 - 10957.5;
    const L = (218.316 + 13.176396 * d) * rad;
    const M = (134.963 + 13.064993 * d) * rad;
    const F = (93.272 + 13.229350 * d) * rad;
    const l = L + 6.289 * rad * Math.sin(M);
    const b = 5.128 * rad * Math.sin(F);
    const e = 23.4397 * rad;
    const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l));
    const dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
    const H = ((280.16 + 360.9856235 * d + lon) * rad) - ra;
    const phi = lat * rad;
    return Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H)) - hc;
  }

  let rise = null, set = null, h0 = moonAlt(0);
  for (let i = 1; i <= 24; i += 2) {
    const h1 = moonAlt(i), h2 = moonAlt(i + 1);
    const a = (h0 + h2) / 2 - h1, b = (h2 - h0) / 2;
    const xe = -b / (2 * a), ye = (a * xe + b) * xe + h1;
    const d = b * b - 4 * a * h1;
    let roots = 0, x1 = 0, x2 = 0;
    if (d >= 0) {
      const dx = Math.sqrt(d) / (Math.abs(a) * 2);
      x1 = xe - dx; x2 = xe + dx;
      if (Math.abs(x1) <= 1) roots++;
      if (Math.abs(x2) <= 1) roots++;
      if (x1 < -1) x1 = x2;
    }
    if (roots === 1) {
      const hr = i + x1;
      if (h0 < 0) rise = new Date(t0.getTime() + hr * 3600000);
      else set = new Date(t0.getTime() + hr * 3600000);
    } else if (roots === 2) {
      rise = new Date(t0.getTime() + (i + (ye < 0 ? x2 : x1)) * 3600000);
      set = new Date(t0.getTime() + (i + (ye < 0 ? x1 : x2)) * 3600000);
    }
    if (rise && set) break;
    h0 = h2;
  }
  return { rise, set };
}

export function formatTimeSV(date) {
  if (!date || isNaN(date.getTime())) return "--:--";
  return date.toLocaleTimeString("sv-SE", {
    timeZone: "Europe/Stockholm",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export async function fetchAstroDashboard(lat, lon, placeName = "Vald plats") {
  const now = new Date();
  const errors = [];

  const sunToday = getSunTimes(now, lat, lon);
  const tomorrow = new Date(now.getTime() + 86400000);
  const sunTomorrow = getSunTimes(tomorrow, lat, lon);
  const moon = getMoonInfo(now);

  const moonTimes = getMoonTimes(now, lat, lon);
  const moonriseStr = formatTimeSV(moonTimes.rise);
  const moonsetStr = formatTimeSV(moonTimes.set);

  const sunriseStr = formatTimeSV(sunTomorrow.sunrise || sunToday.sunrise);
    const sunsetStr = formatTimeSV(sunToday.sunset || sunTomorrow.sunset);

  const nextBlue =
    sunToday.blueEvening && sunToday.blueEvening > now
      ? sunToday.blueEvening
      : sunTomorrow.blueMorning || sunToday.blueMorning;
  const blueStr = formatTimeSV(nextBlue);
  const astroFromStr = formatTimeSV(sunToday.astroEvening);
  const astroToStr = formatTimeSV(sunTomorrow.astroMorning);

  let kpNow = null;
  let kpMaxTonight = null;
 let kpForecast = [];

  try {
    const kpRes = await fetch(
      ["https:/", "services.swpc.noaa.gov", "products", "noaa-planetary-k-index-forecast.json"].join("/"),



      { cache: "no-store" }
    );
    if (!kpRes.ok) throw new Error("NOAA Kp svarade inte");
    const kpData = await kpRes.json();
    const list = Array.isArray(kpData[0]) ? kpData.slice(1) : kpData;
    const rows = list.map((r) => ({
      time: new Date((Array.isArray(r) ? r[0] : r.time_tag).replace(" ", "T") + "Z"),
      kp: parseFloat(Array.isArray(r) ? r[1] : r.kp),
      status: Array.isArray(r) ? r[2] : r.observed,
    }));


    const observed = rows.filter((r) => r.status === "observed");
    if (observed.length > 0) {
      kpNow = observed[observed.length - 1].kp;
    } else if (rows.length > 0) {
      kpNow = rows[0].kp;
    }

    const next18h = new Date(now.getTime() + 18 * 3600000);
    const upcoming = rows.filter(
      (r) => r.time >= new Date(now.getTime() - 3 * 3600000) && r.time <= next18h
    );
    if (upcoming.length > 0) {
      kpMaxTonight = Math.max(...upcoming.map((r) => r.kp));
      kpForecast = upcoming.map((r) => ({
        time: formatTimeSV(r.time),
        kp: r.kp,
        status: r.status,
      }));
    } else {

      kpMaxTonight = kpNow;
    }
  } catch (e) {
    errors.push("NOAA Kp-index svarar inte just nu");
  }
  let solarWind = { speed: null, density: null, bz: null, bzTrend: null, bzDiff: null };

  try {
    const [plasmaRes, magRes] = await Promise.all([

      fetch(["https:/", "services.swpc.noaa.gov", "json", "rtsw", "rtsw_wind_1m.json"].join("/"), {
        cache: "no-store",
      }),
      fetch(["https:/", "services.swpc.noaa.gov", "json", "rtsw", "rtsw_mag_1m.json"].join("/"), {
        cache: "no-store",
      }),






    ]);
    if (plasmaRes.ok) {
      const plasma = await plasmaRes.json();
      const rows = Array.isArray(plasma[0]) ? plasma.slice(1).reverse() : plasma;
      for (const row of rows) {
        const d = Array.isArray(row) ? row[1] : (row.proton_density ?? row.density);
        const s = Array.isArray(row) ? row[2] : (row.proton_speed ?? row.speed);
        if (d !== null && d !== undefined && s !== null && s !== undefined && !isNaN(parseFloat(s))) {
          solarWind.density = parseFloat(parseFloat(d).toFixed(1));
          solarWind.speed = Math.round(parseFloat(s));
          break;
        }
      }
    }
    if (magRes.ok) {
      const mag = await magRes.json();
      const rows = Array.isArray(mag[0]) ? mag.slice(1).reverse() : mag;
      const validBz = [];
      for (const row of rows) {
        const b = Array.isArray(row) ? row[3] : (row.bz_gsm ?? row.bz);
        if (b !== null && b !== undefined && b !== "" && !isNaN(parseFloat(b))) {
          validBz.push(parseFloat(b));
          if (validBz.length >= 30) break;
        }
      }
      if (validBz.length > 0) {
        const latest = validBz[0];
        solarWind.bz = parseFloat(latest.toFixed(1));
        if (validBz.length >= 15) {
          const older = validBz[validBz.length - 1];
          const diff = parseFloat((latest - older).toFixed(1));
          solarWind.bzDiff = diff;
          solarWind.bzTrend = diff <= -1.0 ? "fallande" : diff >= 1.0 ? "stigande" : "stabil";
        }
      }
    }



    if (solarWind.speed === null && solarWind.bz === null) {
      errors.push("NOAA Solvind svarar inte just nu");
    }
  } catch (e) {
    errors.push("NOAA Solvind svarar inte just nu");
  }

  let cloudNow = null;
  let cloudNightAvg = null;
  let hourlyClouds = [];
  // Open-Meteos gratisversion är bara för icke-kommersiellt bruk.
  // Sätt till false om appen någon gång ska säljas, så kopplas
  // källan bort utan att resten av vädret rörs.
  const USE_OPEN_METEO = true;
  let openMeteoNow = null;
  try {
    if (!USE_OPEN_METEO) throw new Error("Open-Meteo avstängd");
       const meteoUrl = ["https:/", "api" + ".open-meteo.com", "v1", `forecast?latitude=${lat}&longitude=${lon}&hourly=cloud_cover,temperature_2m,wind_speed_10m,precipitation_probability,precipitation&wind_speed_unit=ms&timezone=Europe%2FStockholm&forecast_days=2`].join("/");



    const meteoRes = await fetch(meteoUrl, { cache: "no-store" });
    if (!meteoRes.ok) throw new Error("Open-Meteo svarade inte");
    const meteo = await meteoRes.json();
    const times = meteo.hourly.time;
    const covers = meteo.hourly.cloud_cover;

    let closestIdx = 0;
    let minDiff = Infinity;
    times.forEach((t, idx) => {
      const diff = Math.abs(new Date(t).getTime() - now.getTime());
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });
    cloudNow = covers[closestIdx];
    openMeteoNow = {
      moln: covers[closestIdx],
      temp: meteo.hourly.temperature_2m?.[closestIdx] ?? null,
      vind: meteo.hourly.wind_speed_10m?.[closestIdx] ?? null,
      nederbord_mm: meteo.hourly.precipitation?.[closestIdx] ?? null,
      nederbord_procent:
        meteo.hourly.precipitation_probability?.[closestIdx] ?? null,
    };

    const nightSlice = [];
    for (let i = closestIdx; i < Math.min(closestIdx + 15, times.length); i++) {
      const dt = new Date(times[i]);
      const hr = dt.getHours();
      const isDarkHour = hr >= 16 || hr <= 8;
      hourlyClouds.push({
        time: times[i].slice(11, 16),
        cloud: covers[i],
        temp: meteo.hourly.temperature_2m?.[i] ?? null,
        vind: meteo.hourly.wind_speed_10m?.[i] ?? null,
        nederbord_procent:
          meteo.hourly.precipitation_probability?.[i] ?? null,
        isDark: isDarkHour,
      });
      if (isDarkHour) nightSlice.push(covers[i]);
    }
    if (nightSlice.length > 0) {
      cloudNightAvg = Math.round(nightSlice.reduce((a, b) => a + b, 0) / nightSlice.length);
    } else {
      cloudNightAvg = cloudNow;
    }
  } catch (e) {
    if (USE_OPEN_METEO) errors.push("Open-Meteo molndata svarar inte just nu");
  }

  // Väder från tre källor, så osäkerheten syns när de spretar.
  // MET Norway kräver identifiering i User-Agent, därför hämtas
  // det här på servern och inte i webbläsaren. Kalla det aldrig Yr.
  let metNow = null;
  try {
    const r = await fetch(
      `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`,
      {
        cache: "no-store",
        headers: {
          "User-Agent":
            "AstroNorrsken/1.0 github.com/larstoljamo-a11y/Astro-norrsken",
        },
      }
    );
    if (!r.ok) throw new Error("MET Norway svarade inte");
    const j = await r.json();
    const series = j.properties?.timeseries || [];
    let best = null;
    for (const row of series) {
      const diff = Math.abs(new Date(row.time).getTime() - now.getTime());
      if (!best || diff < best.diff) best = { diff, row };
    }
    if (best) {
      const d = best.row.data?.instant?.details || {};
      const next1 = best.row.data?.next_1_hours || {};
      metNow = {
        moln: d.cloud_area_fraction ?? null,
        temp: d.air_temperature ?? null,
        vind: d.wind_speed ?? null,
        nederbord_mm: next1.details?.precipitation_amount ?? null,
        symbol: next1.summary?.symbol_code ?? null,
      };
    }
  } catch (e) {
    errors.push("MET Norway svarar inte just nu");
  }

  let smhiNow = null;
  try {
    // SMHIs gamla pmp3g-API avvecklades 31 mars 2026; snow1g är det nya.
    const r = await fetch(
      `https://opendata-download-metfcst.smhi.se/api/category/snow1g/version/1/geotype/point/lon/${lon}/lat/${lat}/data.json?timeseries=6&parameters=air_temperature,wind_speed,cloud_area_fraction,precipitation_amount_mean`,
      { cache: "no-store" }
    );
    if (!r.ok) throw new Error("SMHI svarade inte");
    const j = await r.json();
    let best = null;
    for (const row of j.timeSeries || []) {
      const diff = Math.abs(new Date(row.time).getTime() - now.getTime());
      if (!best || diff < best.diff) best = { diff, row };
    }
    if (best) {
      const d = best.row.data || {};
      const tcc = d.cloud_area_fraction ?? null; // oktas, 0-8
      smhiNow = {
        moln: tcc !== null ? Math.round((tcc / 8) * 100) : null,
        temp: d.air_temperature ?? null,
        vind: d.wind_speed ?? null,
        nederbord_mm: d.precipitation_amount_mean ?? null,
      };
    }
  } catch (e) {
    errors.push("SMHI svarar inte just nu");
  }

  let fmiNow = null;
  try {
    // Finska FMI, öppna data (CC BY 4.0), HARMONIE-modellen via WFS.
    const params = new URLSearchParams({
      service: "WFS",
      version: "2.0.0",
      request: "getFeature",
      storedquery_id: "fmi::forecast::harmonie::surface::point::simple",
      latlon: `${lat},${lon}`,
      parameters: "Temperature,WindSpeedMS,TotalCloudCover,Precipitation1h",
      starttime: new Date(now.getTime() - 3600000).toISOString(),
      endtime: new Date(now.getTime() + 3 * 3600000).toISOString(),
    });
    const r = await fetch(`https://opendata.fmi.fi/wfs?${params}`, {
      cache: "no-store",
    });
    if (!r.ok) throw new Error("FMI svarade inte");
    const xml = await r.text();
    const wanted = {
      Temperature: "temp",
      WindSpeedMS: "vind",
      TotalCloudCover: "moln",
      Precipitation1h: "nederbord_mm",
    };
    const best = {};
    const re =
      /<BsWfs:Time>([^<]+)<\/BsWfs:Time>[\s\S]*?<BsWfs:ParameterName>([^<]+)<\/BsWfs:ParameterName>\s*<BsWfs:ParameterValue>([^<]+)<\/BsWfs:ParameterValue>/g;
    let m;
    while ((m = re.exec(xml)) !== null) {
      const key = wanted[m[2]];
      const value = parseFloat(m[3]);
      if (!key || isNaN(value)) continue;
      const diff = Math.abs(new Date(m[1]).getTime() - now.getTime());
      if (!best[key] || diff < best[key].diff) best[key] = { diff, value };
    }
    if (Object.keys(best).length > 0) {
      fmiNow = {
        moln: best.moln?.value ?? null,
        temp: best.temp?.value ?? null,
        vind: best.vind?.value ?? null,
        nederbord_mm: best.nederbord_mm?.value ?? null,
      };
    }
  } catch (e) {
    errors.push("FMI svarar inte just nu");
  }

  const vaderKallor = [
    metNow && { namn: "MET Norway", ...metNow },
    smhiNow && { namn: "SMHI", ...smhiNow },
    fmiNow && { namn: "FMI (Finland)", ...fmiNow },
    openMeteoNow && { namn: "Open-Meteo", ...openMeteoNow },
  ].filter(Boolean);
  const molnVarden = vaderKallor
    .map((k) => k.moln)
    .filter((v) => typeof v === "number");
  const vader = {
    kallor: vaderKallor,
    moln_spread:
      molnVarden.length > 1
        ? Math.max(...molnVarden) - Math.min(...molnVarden)
        : null,
    kalltext: "Data from MET Norway · SMHI · FMI · Open-Meteo",
  };

  const effCloud = cloudNightAvg !== null ? cloudNightAvg : 50;
  const effKp = kpMaxTonight !== null ? kpMaxTonight : 2;
  const cloudScore = Math.max(0, 100 - effCloud) * 0.55;
  const kpScore = Math.min(30, (effKp / 6) * 30);
  const moonScore = ((100 - moon.illumination) / 100) * 15;
  const darkPenalty = sunToday.astroStatus === "ALWAYS_ABOVE" ? 0.3 : 1;

  const score = Math.min(
    100,
    Math.max(0, Math.round((cloudScore + kpScore + moonScore) * darkPenalty))
  );

  let verdict = "Stanna inne – för molnigt eller ljust";
  if (score >= 75) verdict = "Mycket bra natt – gå ut och fota!";
  else if (score >= 55) verdict = "Bra chanser – håll koll på luckor i molnen";
  else if (score >= 35) verdict = "Tveksamt – enbart korta glimtar eller månfoto";

  const kpDisplay = kpNow !== null ? kpNow.toFixed(1).replace(".", ",") : "?";
  const cloudDisplay = cloudNow !== null ? `${cloudNow}` : "?";

  const widgetRad = `KP ${kpDisplay} | Moln ${cloudDisplay} % | ${moon.name} | Soluppgång ${sunriseStr} | Blå timmen ${blueStr}`;
  const widgetKort = `KP ${kpDisplay} | ☁️ ${cloudDisplay}% | ${moon.icon} ${moon.illumination}% | 🌅 ${sunriseStr}`;

  return {
    plats: placeName,
    kp: kpNow,
    kp_ikvall_max: kpMaxTonight,
    solvind: solarWind,
    moln_procent: cloudNow,
    moln_morker_snitt_procent: cloudNightAvg,
    moln_timmar: hourlyClouds,
    vader,
    manfas: moon.name,
    mane_ikon: moon.icon,
    mane_upplyst_procent: moon.illumination,
    soluppgang: sunriseStr,
        solnedgang: sunsetStr,
    manuppgang: moonriseStr,
    mannedgang: moonsetStr,
    kp_prognos: kpForecast,

    bla_timmen_nasta: blueStr,
    astronomiskt_morker_fran: astroFromStr,
    astronomiskt_morker_till: astroToStr,
    poang: score,
    omdome: verdict,
    widget_rad: widgetRad,
    widget_kort: widgetKort,
    uppdaterad: now.toISOString(),
    fel: errors,
  };
}
