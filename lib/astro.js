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
    name = "Tilltagande halvmåne";
    icon = "🌔";
  } else if (fraction < 0.53) {
    name = "Fullmåne";
    icon = "🌕";
  } else if (fraction < 0.72) {
    name = "Avtagande halvmåne";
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
    } else {
      kpMaxTonight = kpNow;
    }
  } catch (e) {
    errors.push("NOAA Kp-index svarar inte just nu");
  }
  let solarWind = { speed: null, density: null, bz: null };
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
      for (const row of rows) {
        const b = Array.isArray(row) ? row[3] : (row.bz_gsm ?? row.bz);
        if (b !== null && b !== undefined && b !== "" && !isNaN(parseFloat(b))) {
          solarWind.bz = parseFloat(parseFloat(b).toFixed(1));
          break;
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
  try {
       const meteoUrl = ["https:/", "api" + ".open-meteo.com", "v1", `forecast?latitude=${lat}&longitude=${lon}&hourly=cloud_cover&timezone=Europe%2FStockholm&forecast_days=2`].join("/");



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

    const nightSlice = [];
    for (let i = closestIdx; i < Math.min(closestIdx + 15, times.length); i++) {
      const dt = new Date(times[i]);
      const hr = dt.getHours();
      const isDarkHour = hr >= 16 || hr <= 8;
      hourlyClouds.push({
        time: times[i].slice(11, 16),
        cloud: covers[i],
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
    errors.push("Open-Meteo molndata svarar inte just nu");
  }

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
    manfas: moon.name,
    mane_ikon: moon.icon,
    mane_upplyst_procent: moon.illumination,
    soluppgang: sunriseStr,
        solnedgang: sunsetStr,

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
