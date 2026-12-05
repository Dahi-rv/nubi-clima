/* =========================================================
   Nubi Clima · Dahi-rv
   Proyecto de datos: consume la API pública de Open-Meteo,
   procesa los datos y los visualiza con Chart.js.
   ========================================================= */
'use strict';

/* ---------- Configuración ---------- */
const API_GEO = 'https://geocoding-api.open-meteo.com/v1/search';
const API_FORECAST = 'https://api.open-meteo.com/v1/forecast';
const MAX_COMPARE = 4;
const SERIES_COLORS = ['#ff4fa3', '#9b7bff', '#2fd9a4', '#ffcf33'];
const DEFAULT_PLACE = {
  id: 3674962, name: 'Medellín', admin1: 'Antioquia', country: 'Colombia',
  latitude: 6.25184, longitude: -75.56359,
};

// Códigos de clima WMO → etiqueta, emoji y "estado de ánimo" de Nubi
const WEATHER = [
  { codes: [0], label: 'Despejado', icon: '☀️', night: '🌙', mood: 'sunny', group: 'Soleado' },
  { codes: [1], label: 'Mayormente despejado', icon: '🌤️', night: '🌙', mood: 'sunny', group: 'Soleado' },
  { codes: [2], label: 'Parcialmente nublado', icon: '⛅', mood: 'cloudy', group: 'Nublado' },
  { codes: [3], label: 'Nublado', icon: '☁️', mood: 'cloudy', group: 'Nublado' },
  { codes: [45, 48], label: 'Neblina', icon: '🌫️', mood: 'cloudy', group: 'Nublado' },
  { codes: [51, 53, 55, 56, 57], label: 'Llovizna', icon: '🌦️', mood: 'rainy', group: 'Lluvia' },
  { codes: [61, 63, 65, 66, 67], label: 'Lluvia', icon: '🌧️', mood: 'rainy', group: 'Lluvia' },
  { codes: [80, 81, 82], label: 'Chubascos', icon: '🌦️', mood: 'rainy', group: 'Lluvia' },
  { codes: [71, 73, 75, 77], label: 'Nieve', icon: '❄️', mood: 'snowy', group: 'Nieve' },
  { codes: [85, 86], label: 'Chubascos de nieve', icon: '🌨️', mood: 'snowy', group: 'Nieve' },
  { codes: [95, 96, 99], label: 'Tormenta', icon: '⛈️', mood: 'stormy', group: 'Tormenta' },
];
const GROUP_COLORS = { Soleado: '#ffcf33', Nublado: '#9b7bff', Lluvia: '#4fc3ff', Nieve: '#a8e6ff', Tormenta: '#ff4fa3' };
const MOUTHS = {
  sunny: 'M107 126 q8 9 16 0',
  cloudy: 'M108 128 q7 4 14 0',
  rainy: 'M108 131 q7 -6 14 0',
  snowy: 'M107 126 q8 9 16 0',
  stormy: 'M111 128 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0',
};

/* ---------- Planes sugeridos según clima y compañía ---------- */
// Cada plan: [emoji, título, descripción]
const PLANS = {
  lluvia: {
    solo: [
      ['📚', 'Maratón de lectura', 'Elige ese libro pendiente, prepara un chocolate caliente y lee con el sonido de la lluvia.'],
      ['🎬', 'Cine en casa', 'Arma una lista de 3 películas cómodas, haz crispetas y ponte la cobija más suave.'],
      ['🎨', 'Tarde creativa', 'Dibuja, pinta o haz un collage con revistas viejas. ¡Nadie tiene que verlo!'],
      ['💻', 'Aprende algo nuevo', 'Sigue un tutorial corto: un idioma, programación o fotografía con el celular.'],
    ],
    pareja: [
      ['🍝', 'Cocinen algo nuevo', 'Escojan una receta que nunca hayan hecho y cocínenla juntos con música de fondo.'],
      ['🛋️', 'Fuerte de cobijas', 'Armen un fuerte en la sala, lleven snacks y vean una película dentro.'],
      ['🧩', 'Rompecabezas y playlist', 'Un rompecabezas, una playlist hecha entre los dos y algo calientito para tomar.'],
      ['☕', 'Café nuevo con paraguas', 'Salgan con un solo paraguas a un café que no conozcan.'],
    ],
    amigos: [
      ['🎲', 'Noche de juegos de mesa', 'Cartas, parqués o el juego que tengan: el que pierda lava la loza.'],
      ['🎤', 'Karaoke en casa', 'Busquen pistas de karaoke y armen un concurso con jurado y todo.'],
      ['🍕', 'Pizza casera', 'Cada quien prepara su pizza con toppings locos y votan por la mejor.'],
      ['🎮', 'Torneo de videojuegos', 'Armen llaves de eliminación y premien al campeón con un postre.'],
    ],
  },
  frio: {
    solo: [
      ['🧣', 'Caminata abrigada', 'Ponte tu abrigo favorito, compra un café para llevar y camina sin prisa.'],
      ['🍲', 'Sopa casera', 'Prepara una sopa reconfortante desde cero. ¡Plan y almuerzo resueltos!'],
      ['🏛️', 'Museo o biblioteca', 'Visita un museo o biblioteca de tu ciudad: calientito y lleno de ideas.'],
      ['📓', 'Té y journaling', 'Prepara un té y escribe tus metas del mes o algo bonito que te pasó.'],
    ],
    pareja: [
      ['🌄', 'Mirador con bebida caliente', 'Suban a un mirador con un termo de chocolate o tinto y disfruten la vista.'],
      ['🧀', 'Chocolate con queso', 'Busquen el mejor chocolate con queso de la zona y califíquenlo del 1 al 10.'],
      ['🧺', 'Mercado o feria artesanal', 'Recorran un mercado local y regálense algo pequeño el uno al otro.'],
      ['📸', 'Sesión de fotos abrigados', 'Bufandas, gorros y luz de la tarde: hagan fotos para el recuerdo.'],
    ],
    amigos: [
      ['🥣', 'Noche de sopas', 'Cada quien trae una sopa o un pan diferente y hacen una cata.'],
      ['🔥', 'Fogata o asado', 'Si se puede, hagan una fogata con malvaviscos y cuenten historias.'],
      ['🎳', 'Bolos', 'Una tarde de bolos bajo techo: el que gane escoge la comida.'],
      ['🔐', 'Escape room', 'Pongan a prueba el trabajo en equipo en un escape room.'],
    ],
  },
  calor: {
    solo: [
      ['🏊', 'Piscina o río', 'Busca una piscina o un charco seguro y date un buen chapuzón.'],
      ['🍦', 'Ruta del helado', 'Prueba un sabor de helado que nunca hayas probado y cómelo a la sombra.'],
      ['🚲', 'Bici temprano', 'Sal a montar bici temprano, antes de que el sol pegue fuerte.'],
      ['🌴', 'Hamaca y podcast', 'Busca una hamaca o una sombra rica y escucha un podcast nuevo.'],
    ],
    pareja: [
      ['🧺', 'Picnic a la sombra', 'Frutas frías, limonada y un árbol grande: picnic perfecto.'],
      ['🌅', 'Atardecer con limonada', 'Esperen el atardecer en un lugar abierto con una limonada de coco.'],
      ['🍧', 'Cita de raspados', 'Busquen el mejor raspado o salpicón de la ciudad.'],
      ['🏞️', 'Paseo al río', 'Escápense a un río o quebrada cercana y lleven almuerzo.'],
    ],
    amigos: [
      ['🍲', 'Paseo de olla', 'Organicen un paseo de olla al río: cada quien lleva algo.'],
      ['💦', 'Guerra de agua', 'Pistolas de agua y globos: gana el que quede más seco.'],
      ['🏐', 'Vóley en la piscina', 'Piscina, balón y música: el plan clásico que nunca falla.'],
      ['🍉', 'Tarde de patilla y juegos', 'Patilla fría, parque y juegos como el ponchado o el fútbol.'],
    ],
  },
  agradable: {
    solo: [
      ['🥾', 'Caminata a un mirador', 'Elige un sendero o mirador cercano y disfruta el aire libre.'],
      ['📷', 'Fotos urbanas', 'Sal a fotografiar colores, puertas o grafitis de tu ciudad.'],
      ['☕', 'Café al aire libre', 'Busca una terraza, pide tu bebida favorita y lee un rato.'],
      ['🚴', 'Ruta en bici', 'Arma una ruta en bici por un barrio que no conozcas.'],
    ],
    pareja: [
      ['🧺', 'Picnic en el parque', 'Lleven una manta, snacks y un juego de cartas.'],
      ['🗺️', 'Exploren un barrio nuevo', 'Caminen por un barrio que no conozcan y prueben algo típico.'],
      ['🌻', 'Jardín botánico', 'Visiten un jardín botánico o vivero y escojan una planta juntos.'],
      ['🛍️', 'Mercado de pulgas', 'Busquen tesoros en un mercado de pulgas con un presupuesto pequeño.'],
    ],
    amigos: [
      ['⚽', 'Partido en el parque', 'Fútbol, vóley o ultimate: armen equipos y a sudar.'],
      ['🌮', 'Ruta de comida callejera', 'Cada quien escoge una parada y califican todo al final.'],
      ['🥾', 'Senderismo', 'Escojan un sendero fácil, lleven agua y celebren arriba con fotos.'],
      ['🧺', 'Picnic colaborativo', 'Cada quien lleva un plato y una canción para la playlist.'],
    ],
  },
  noche: {
    solo: [
      ['✨', 'Mirar estrellas', 'Busca un lugar oscuro y seguro y usa una app para reconocer constelaciones.'],
      ['🧖', 'Noche de autocuidado', 'Skincare, ducha larga y tu serie favorita. Te lo mereces.'],
      ['📝', 'Tres cosas buenas', 'Escribe tres cosas buenas que te pasaron hoy y una meta para mañana.'],
      ['🎧', 'Playlist nueva', 'Arma una playlist con canciones que te recuerden momentos felices.'],
    ],
    pareja: [
      ['🕯️', 'Cena con velas', 'Cocinen algo sencillo, apaguen las luces y prendan unas velas.'],
      ['🌙', 'Mirar la luna', 'Salgan a ver la luna y las estrellas con una bebida caliente.'],
      ['🍰', 'Postre en un lugar nuevo', 'Busquen una pastelería o heladería que no conozcan.'],
      ['💬', 'Preguntas profundas', 'Túrnense haciéndose preguntas que nunca se hayan hecho.'],
    ],
    amigos: [
      ['👻', 'Películas de terror', 'Apaguen la luz y vean una de terror: el que grite paga las crispetas.'],
      ['🃏', 'Noche de cartas', 'UNO, póker de mentiritas o el juego que todos amen.'],
      ['🍔', 'Cena compartida', 'Hagan hamburguesas caseras y que cada quien arme la suya.'],
      ['🔥', 'Historias alrededor de una vela', 'Luz tenue y historias de miedo o de anécdotas vergonzosas.'],
    ],
  },
};
const PLAN_REASONS = {
  lluvia: 'está lloviendo', frio: 'hace frío', calor: 'hace calor',
  agradable: 'el clima está agradable', noche: 'ya es de noche',
};
const COMPANIES = ['solo', 'pareja', 'amigos'];

/* ---------- Tattoo check: 60 ideas random y locas ---------- */
const TATTOOS = [
  'Nubi con chaqueta de cuero y gafas de sol', 'Una arepa con alas de ángel', 'La palabra "WiFi" en letras góticas',
  'Un gato tocando guitarra eléctrica', 'Un aguacate haciendo el saludo rockero 🤘', 'El ícono de batería al 1%',
  'Una calavera con moñito rosado', 'Un unicornio en patineta', 'La frase "404: ex not found"',
  'Un tinto humeante con corona', 'Un dinosaurio comiendo helado', 'Un rayo con carita feliz',
  'Una tostada con tatuajes (tattoo-ception)', 'Un pato con cresta punk', 'El emoji 💀 pero con pestañas',
  'Un cactus abrazando un globo', 'Una nube lloviendo escarcha', 'Un taco con alas de murciélago',
  'Un corazón que dice "MAMÁ"… pero con un flamenco adentro', 'Un hámster DJ', 'Una fresa con chaqueta de cuero',
  'Un ovni llevándose una vaca de peluche', 'El botón de "saltar intro"', 'Una tortuga con cohete',
  'Un sapo con corona y guitarra', 'La palabra "chao" en letras de fuego', 'Un ojo con delineado perfecto',
  'Un pingüino surfista', 'Un corazón con curita', 'Un caracol con casa de discoteca',
  'Una empanada con aureola', 'Un cohete hecho de crayones', 'Una mariposa con audífonos',
  'La frase "No pasa nada" en letra de abuela', 'Un perro salchicha que le da la vuelta al brazo', 'Un mapache robando estrellas',
  'Una calavera comiendo sushi', 'Un rayo dentro de una gota de lluvia', 'Un pollito con mohicano',
  'La letra de tu canción favorita… pero solo "la la la"', 'Un sol con gafas de sol', 'Un alien tomando limonada',
  'Una cereza con ojos de anime', 'La palabra "drama" tachada', 'Un tiburón con flotador',
  'Un lápiz dibujando otro tatuaje', 'Una luna durmiendo con antifaz', 'Un oso con chaqueta de jean llena de parches',
  'Un gato astronauta', 'Una vela cuya llama sonríe', 'Un mango con piercing en la nariz',
  'La palabra "vibes" en cursiva gigante', 'Un caballito de mar rockero', 'Un hongo con lunares de corazones',
  'El código QR de tu canción favorita', 'Un cupcake con colmillos de vampiro', 'Una guitarra hecha de pétalos',
  'Un búho con delineado y piercing', 'Una ballena cantando en un micrófono', 'Nubi tatuada dentro de tu tatuaje 🤯',
];

/* ---------- Borra a tu ex ---------- */
const EX_ITEMS = [
  ['📸', 'Las fotos juntos'],
  ['💬', 'El chat (y los audios de 5 minutos)'],
  ['🎧', '"Nuestra" playlist'],
  ['🧥', 'El buzo que nunca te devolvió'],
  ['📱', 'Su número de contacto'],
  ['👀', 'Ver sus historias a escondidas'],
  ['🌙', 'El "¿estás despierto?" de las 2 a. m.'],
  ['💭', 'Los "¿y si…?"'],
];

/* ---------- Estado ---------- */
const state = {
  unit: 'C',
  current: null,   // { place, data }
  compare: [],     // [{ place, data }]
  charts: {},
  company: 'amigos', // solo | pareja | amigos
  plan: null,        // { key, item }
  tattoo: null,      // { key, verdict, idea }
  exDeleted: [],     // índices borrados de EX_ITEMS
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel) => document.querySelector(sel);

const storage = {
  get(key, fallback) { try { var v = localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* sin almacenamiento */ } },
};

/* ---------- Utilidades de datos ---------- */
const toUnit = (c) => (state.unit === 'F' ? c * 9 / 5 + 32 : c);
const fmtT = (c) => `${Math.round(toUnit(c))}°`;
const round1 = (n) => Math.round(n * 10) / 10;
const argMax = (arr) => arr.reduce((best, v, i) => (v > arr[best] ? i : best), 0);
const mean = (arr) => arr.reduce((s, v) => s + v, 0) / arr.length;
const orZero = (v) => (v === null || v === undefined ? 0 : v);

function weatherInfo(code, isDay = 1) {
  const w = WEATHER.find((x) => x.codes.includes(code)) ||
    { label: 'Desconocido', icon: '🌈', mood: 'cloudy', group: 'Nublado' };
  return Object.assign({}, w, { icon: !isDay && w.night ? w.night : w.icon });
}

function dayName(dateStr, index) {
  if (index === 0) return 'Hoy';
  if (index === 1) return 'Mañana';
  return new Date(`${dateStr}T12:00:00`).toLocaleDateString('es', { weekday: 'short', day: 'numeric' });
}

/* ---------- API ---------- */
// fetch con límite de tiempo: si la red no responde, avisamos en vez de quedarnos esperando
async function fetchWithTimeout(url, ms = 12000) {
  const ctrl = 'AbortController' in window ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
  try {
    return await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function searchPlaces(name) {
  const url = `${API_GEO}?name=${encodeURIComponent(name)}&count=6&language=es&format=json`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`Geocoding ${res.status}`);
  const json = await res.json();
  return json.results || [];
}

async function getForecast(place) {
  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max',
    timezone: 'auto',
    forecast_days: '7',
  });
  const res = await fetchWithTimeout(`${API_FORECAST}?${params}`);
  if (!res.ok) throw new Error(`Forecast ${res.status}`);
  return res.json();
}

/* ---------- Análisis: los "insights" de la semana ---------- */
function analyze(data) {
  const d = data.daily;
  const maxs = d.temperature_2m_max;
  const mins = d.temperature_2m_min;
  const rains = d.precipitation_probability_max.map(orZero);
  const hot = argMax(maxs);
  const wet = argMax(rains);
  const groups = {};
  d.weather_code.forEach((code) => {
    const g = weatherInfo(code).group;
    groups[g] = (groups[g] || 0) + 1;
  });
  return {
    avg: mean(maxs.map((v, i) => (v + mins[i]) / 2)),
    hot, wet, maxs, mins, rains, groups,
    amplitude: Math.max(...maxs) - Math.min(...mins),
  };
}

function nubiSays(current, daily) {
  const t = current.temperature_2m;
  const rain = orZero(daily.precipitation_probability_max[0]);
  const uv = orZero(daily.uv_index_max[0]);
  const tips = [];
  if (rain >= 60) tips.push('¡Lleva paraguas! ☂️ Hoy hay mucha probabilidad de lluvia.');
  else if (rain >= 30) tips.push('Quizás llueva un poquito 🌂, mejor prevenir.');
  if (t >= 28) tips.push('¡Hace calorcito! Toma mucha agua 🧃');
  else if (t <= 10) tips.push('Brrr… ponte tu abrigo más lindo 🧣');
  else tips.push('Clima ideal para programar con un cafecito ☕');
  if (uv >= 7) tips.push('UV alto: no olvides el protector solar 🧴');
  return tips.join(' ');
}

/* ---------- Render ---------- */
function renderAll() {
  if (!state.current) return;
  renderCurrent();
  renderPlan(false);
  renderTattoo(false);
  renderExWhy();
  renderInsights();
  renderDays();
  renderCharts();
  renderCompare();
}

function setMood(mood) {
  const nubi = $('#nubi');
  nubi.dataset.mood = mood;
  $('#nubiMouth').setAttribute('d', MOUTHS[mood] || MOUTHS.sunny);
}

function renderCurrent() {
  const { place, data } = state.current;
  const c = data.current;
  const w = weatherInfo(c.weather_code, c.is_day);
  $('#placeName').textContent = place.name;
  $('#placeMeta').textContent = [place.admin1, place.country].filter(Boolean).join(', ') || ' ';
  $('#localTime').textContent = c.time.slice(11, 16);
  $('#curIcon').textContent = w.icon;
  $('#curTemp').textContent = fmtT(c.temperature_2m);
  $('#curDesc').textContent = w.label;
  $('#curFeels').textContent = fmtT(c.apparent_temperature);
  $('#curHum').textContent = `${c.relative_humidity_2m}%`;
  $('#curWind').textContent = `${Math.round(c.wind_speed_10m)} km/h`;
  setMood(w.mood);
  $('#nubiBubble').textContent = `${place.name}: ${nubiSays(c, data.daily)}`;
}

function renderInsights() {
  const { data } = state.current;
  const a = analyze(data);
  const unitScale = state.unit === 'F' ? 9 / 5 : 1;
  animateNumber($('#insAvg'), toUnit(a.avg), 1, '°');
  animateNumber($('#insHot'), toUnit(a.maxs[a.hot]), 0, '°');
  animateNumber($('#insWet'), a.rains[a.wet], 0, '%');
  animateNumber($('#insAmp'), a.amplitude * unitScale, 1, '°');
  $('#insHotDay').textContent = dayName(data.daily.time[a.hot], a.hot);
  $('#insWetDay').textContent = dayName(data.daily.time[a.wet], a.wet);
}

function renderDays() {
  const d = state.current.data.daily;
  const list = $('#days');
  list.innerHTML = '';
  d.time.forEach((t, i) => {
    const w = weatherInfo(d.weather_code[i]);
    const li = document.createElement('li');
    li.className = 'day';
    li.style.setProperty('--i', i);
    li.title = w.label;
    li.innerHTML = `
      <span class="day-name">${dayName(t, i)}</span>
      <span class="day-icon">${w.icon}</span>
      <span class="day-temps"><b>${fmtT(d.temperature_2m_max[i])}</b> / <span>${fmtT(d.temperature_2m_min[i])}</span></span>
      <span class="day-rain">💧 ${orZero(d.precipitation_probability_max[i])}%</span>`;
    list.appendChild(li);
  });
}

/* ---------- Gráficos ---------- */
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function makeChart(key, canvasId, config) {
  if (!window.Chart) return;
  if (state.charts[key]) state.charts[key].destroy();
  state.charts[key] = new Chart(document.getElementById(canvasId), config);
}

function destroyChart(key) {
  if (state.charts[key]) { state.charts[key].destroy(); delete state.charts[key]; }
}

function baseScales(extra = {}) {
  const muted = cssVar('--muted');
  const grid = cssVar('--line');
  return Object.assign({
    x: { ticks: { color: muted, maxRotation: 0, autoSkipPadding: 12 }, grid: { display: false }, border: { display: false } },
    y: { ticks: { color: muted, callback: (v) => `${v}°` }, grid: { color: grid }, border: { display: false } },
  }, extra);
}

function softGradient(color) {
  return (ctx) => {
    const { ctx: c, chartArea } = ctx.chart;
    if (!chartArea) return `${color}33`;
    const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    g.addColorStop(0, `${color}66`);
    g.addColorStop(1, `${color}00`);
    return g;
  };
}

function renderCharts() {
  if (!window.Chart) return;
  Chart.defaults.font.family = "'Nunito', system-ui, sans-serif";
  Chart.defaults.font.weight = 600;
  const ink = cssVar('--ink');
  const surface = cssVar('--surface');
  const pink = cssVar('--pink');
  const sky = cssVar('--sky');
  const tooltip = { backgroundColor: ink, titleColor: surface, bodyColor: surface, padding: 10, cornerRadius: 12, displayColors: false };
  const { data } = state.current;

  // 1) Próximas 24 horas
  const h = data.hourly;
  const hourKey = data.current.time.slice(0, 13);
  let start = h.time.findIndex((t) => t.slice(0, 13) === hourKey);
  if (start < 0) start = 0;
  const end = Math.min(start + 24, h.time.length);
  const idx = Array.from({ length: end - start }, (_, k) => start + k);

  makeChart('hourly', 'hourlyChart', {
    data: {
      labels: idx.map((i) => h.time[i].slice(11, 16)),
      datasets: [
        {
          type: 'line', label: 'Temperatura', yAxisID: 'y',
          data: idx.map((i) => round1(toUnit(h.temperature_2m[i]))),
          borderColor: pink, backgroundColor: softGradient(pink), fill: true, tension: .4,
          borderWidth: 3, pointRadius: 0, pointHoverRadius: 7, pointHoverBackgroundColor: pink,
        },
        {
          type: 'bar', label: 'Lluvia', yAxisID: 'y1',
          data: idx.map((i) => orZero(h.precipitation_probability[i])),
          backgroundColor: `${sky}88`, borderRadius: 8, barPercentage: .6,
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: Object.assign({}, tooltip, { callbacks: { label: (c) => (c.dataset.yAxisID === 'y1' ? `☔ ${c.raw}% lluvia` : `🌡️ ${c.raw}°`) } }),
      },
      scales: baseScales({
        y1: { position: 'right', min: 0, max: 100, grid: { display: false }, border: { display: false }, ticks: { color: cssVar('--muted'), callback: (v) => `${v}%` } },
      }),
    },
  });

  // 2) Rango mínimo–máximo por día (barras flotantes)
  const d = data.daily;
  makeChart('range', 'rangeChart', {
    type: 'bar',
    data: {
      labels: d.time.map((t, i) => dayName(t, i)),
      datasets: [{
        data: d.time.map((_, i) => [round1(toUnit(d.temperature_2m_min[i])), round1(toUnit(d.temperature_2m_max[i]))]),
        backgroundColor: d.time.map((_, i) => SERIES_COLORS[i % SERIES_COLORS.length]),
        borderRadius: 999, borderSkipped: false, barPercentage: .55,
      }],
    },
    options: {
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: Object.assign({}, tooltip, { callbacks: { label: (c) => `❄️ ${Math.round(c.raw[0])}°  →  🔥 ${Math.round(c.raw[1])}°` } }),
      },
      scales: (() => { const s = baseScales(); s.y.beginAtZero = false; s.y.grace = 2; return s; })(),
    },
  });

  // 3) Mezcla del clima (dona)
  const groups = analyze(data).groups;
  const names = Object.keys(groups);
  makeChart('mix', 'mixChart', {
    type: 'doughnut',
    data: {
      labels: names,
      datasets: [{
        data: names.map((n) => groups[n]),
        backgroundColor: names.map((n) => GROUP_COLORS[n]),
        borderColor: surface, borderWidth: 4, hoverOffset: 14, borderRadius: 10,
      }],
    },
    options: {
      maintainAspectRatio: false,
      cutout: '58%',
      plugins: {
        legend: { position: 'bottom', labels: { color: ink, usePointStyle: true, pointStyle: 'circle', padding: 16 } },
        tooltip: Object.assign({}, tooltip, { callbacks: { label: (c) => `${c.label}: ${c.raw} día${c.raw === 1 ? '' : 's'}` } }),
      },
    },
  });
}

/* ---------- Plan sugerido ---------- */
// Clasifica el clima actual en un tipo de plan
function planBucket(current) {
  const w = weatherInfo(current.weather_code, current.is_day);
  const t = current.temperature_2m;
  if (w.mood === 'rainy' || w.mood === 'stormy') return 'lluvia';
  if (w.mood === 'snowy' || t <= 12) return 'frio';
  if (!current.is_day) return 'noche';
  if (t >= 27) return 'calor';
  return 'agradable';
}

// force = true siempre sortea otro plan; si no, solo cambia cuando cambia la ciudad, el clima o la compañía
function renderPlan(force) {
  if (!state.current) return;
  const { place, data } = state.current;
  const bucket = planBucket(data.current);
  const key = `${place.id}|${bucket}|${state.company}`;
  const list = PLANS[bucket][state.company];

  $('#planWhy').textContent = `En ${place.name} ${PLAN_REASONS[bucket]} (${fmtT(data.current.temperature_2m)}), así que Nubi sugiere…`;
  document.querySelectorAll('.company button').forEach((b) => {
    b.setAttribute('aria-checked', String(b.dataset.company === state.company));
  });

  if (!force && state.plan && state.plan.key === key) return;

  // Sorteo sin repetir el plan anterior
  const prev = state.plan && state.plan.key === key ? state.plan.item : null;
  const options = list.filter((p) => p !== prev);
  const item = options[Math.floor(Math.random() * options.length)];
  state.plan = { key, item };

  $('#planEmoji').textContent = item[0];
  $('#planTitle').textContent = item[1];
  $('#planDesc').textContent = item[2];
  const body = $('#planBody');
  body.classList.remove('plan-anim');
  void body.offsetWidth; // reinicia la animación
  body.classList.add('plan-anim');
}

function initPlan() {
  const saved = storage.get('nubi-company', 'amigos');
  state.company = COMPANIES.includes(saved) ? saved : 'amigos';
  document.querySelectorAll('.company button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.company = btn.dataset.company;
      storage.set('nubi-company', state.company);
      renderPlan(true);
    });
  });
  $('#planRoll').addEventListener('click', () => {
    if (!state.current) { toast('Primero busca una ciudad 🔍'); return; }
    const dice = $('#planRoll .dice');
    dice.classList.remove('rolling');
    void dice.offsetWidth;
    dice.classList.add('rolling');
    renderPlan(true);
  });
}

/* ---------- Tattoo check ---------- */
// Número "aleatorio" fijo para un texto: la misma ciudad el mismo día da el mismo veredicto
function seeded(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}

function tattooVerdict(place, current, daily) {
  const t = current.temperature_2m;
  const uv = orZero(daily.uv_index_max[0]);
  const w = weatherInfo(current.weather_code, current.is_day);
  const day = current.time.slice(0, 10);
  if (uv >= 8) return { ok: false, reason: `El índice UV está en ${Math.round(uv)}: el sol es el peor enemigo de un tatuaje fresco ☀️🙅` };
  if (t >= 30) return { ok: false, reason: `Hace ${fmtT(t)}: el sudor y la piscina no son amigos de la tinta nueva 💦` };
  if (w.mood === 'stormy') return { ok: false, reason: 'Hay tormenta ⛈️ y Nubi no quiere que salgas de casa hoy.' };
  if (seeded(`${day}|${place.id}`) < 0.18) return { ok: false, reason: 'El clima está bien, pero Nubi tiene un mal presentimiento 🔮 Mejor otro día.' };
  if (w.mood === 'rainy') return { ok: true, reason: 'Llueve: perfecto para quedarte en casa cuidando tu tattoo lejos del sol 🌧️' };
  if (t <= 15) return { ok: true, reason: `Hace ${fmtT(t)}: con ropa abrigada el tattoo queda protegido 🧥` };
  return { ok: true, reason: 'El clima está tranqui y el universo dice que sí ✨' };
}

function randomFrom(list, avoid) {
  const options = list.length > 1 ? list.filter((x) => x !== avoid) : list;
  return options[Math.floor(Math.random() * options.length)];
}

function renderTattoo(newIdea) {
  if (!state.current) return;
  const { place, data } = state.current;
  const v = tattooVerdict(place, data.current, data.daily);
  const key = `${place.id}|${data.current.time.slice(0, 10)}`;
  const changed = !state.tattoo || state.tattoo.key !== key;
  const idea = changed || newIdea ? randomFrom(TATTOOS, state.tattoo && state.tattoo.idea) : state.tattoo.idea;
  state.tattoo = { key, verdict: v, idea };

  $('#tattooVerdict').classList.toggle('is-no', !v.ok);
  $('#tattooStamp').textContent = v.ok ? '¡SÍ, TATÚATE! 🖋️' : 'NO, NO TE TATÚES 🙅';
  $('#tattooText').textContent = `Hoy en ${place.name}: ${v.reason}`;
  $('#tattooIdeaLabel').textContent = v.ok ? 'Tu tattoo random de hoy:' : 'Guarda esta idea para otro día:';
  $('#tattooIdea').textContent = idea;

  if (changed) restartAnim($('#tattooStamp'), 'stamp-anim');
  if (changed || newIdea) restartAnim($('#tattooIdea'), 'idea-anim');
}

function initTattoo() {
  $('#tattooRoll').addEventListener('click', () => {
    if (!state.current) { toast('Primero busca una ciudad 🔍'); return; }
    restartAnim($('#tattooRoll .dice'), 'rolling');
    renderTattoo(true);
  });
}

// Reinicia una animación CSS quitando y poniendo la clase
function restartAnim(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/* ---------- Borra a tu ex ---------- */
// El nombre solo se usa en pantalla: no se guarda ni se envía
function exName() {
  const v = $('#exName').value.trim();
  return v || 'tu ex';
}

function renderExWhy() {
  if (!state.current) return;
  const { place, data } = state.current;
  const bucket = planBucket(data.current);
  const lines = {
    lluvia: `Llueve en ${place.name}: la lluvia lo lava todo 🌧️ Hasta a ${exName()}.`,
    frio: `Hace frío en ${place.name}, pero tu corazón ya no 🧊❤️‍🔥`,
    calor: `Hace calor en ${place.name}: suelta peso para tu glow up ☀️`,
    agradable: `Está bonito en ${place.name}: día perfecto para soltar 🌤️`,
    noche: `Es de noche en ${place.name}: no le escribas. Mejor bórralo 🌙`,
  };
  $('#exWhy').textContent = lines[bucket];
}

function renderEx() {
  const list = $('#exList');
  list.innerHTML = '';
  EX_ITEMS.forEach((item, i) => {
    const done = state.exDeleted.includes(i);
    const li = document.createElement('li');
    if (done) li.className = 'deleted';
    const label = document.createElement('span');
    label.className = 'ex-item';
    label.textContent = `${item[0]} ${item[1]}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-btn';
    btn.textContent = done ? 'Borrado ✓' : 'Borrar';
    btn.disabled = done;
    btn.addEventListener('click', () => deleteExItem(i, li));
    li.append(label, btn);
    list.appendChild(li);
  });
  updateExMeter();
}

function exPercent() {
  return Math.round((state.exDeleted.length / EX_ITEMS.length) * 100);
}

function updateExMeter() {
  const pct = exPercent();
  const name = exName();
  const msgs = [
    [0, 'todavía duele, y está bien 🥺'],
    [1, 'vas bien, sigue así 💪'],
    [40, `${name} ya está perdiendo poder ✂️`],
    [70, 'casi, casi… 🔥'],
    [100, `¡LIBRE! Adiós, ${name} 👋🤘✨`],
  ];
  let msg = msgs[0][1];
  msgs.forEach(([min, text]) => { if (pct >= min) msg = text; });
  $('#exBar').style.width = `${pct}%`;
  $('#exMeter').setAttribute('aria-valuenow', String(pct));
  $('#exLabel').textContent = `Nivel de superación: ${pct}% · ${msg}`;
  $('#exCard').classList.toggle('done', pct === 100);
}

function deleteExItem(i, li) {
  if (state.exDeleted.includes(i)) return;
  state.exDeleted.push(i);
  li.classList.add('deleted');
  const btn = li.querySelector('button');
  btn.textContent = 'Borrado ✓';
  btn.disabled = true;
  burst(btn, ['🗑️', '💔', '✨'], 5);
  updateExMeter();
  if (state.exDeleted.length === EX_ITEMS.length) exFinished();
}

function exFinished() {
  burst($('#exCard'), ['🤘', '💖', '✨', '⚡', '🎉'], 22);
  celebrate();
  $('#nubiBubble').textContent = `¡Lo lograste! ${exName() === 'tu ex' ? 'Tu ex' : exName()} ya es historia 🤘✨`;
  toast('¡Ex eliminado con éxito! 🗑️💖');
}

function initEx() {
  renderEx();
  $('#exName').addEventListener('input', () => { updateExMeter(); renderExWhy(); });
  $('#exAll').addEventListener('click', () => {
    const items = document.querySelectorAll('#exList li');
    let delay = 0;
    EX_ITEMS.forEach((_, i) => {
      if (state.exDeleted.includes(i)) return;
      setTimeout(() => deleteExItem(i, items[i]), delay);
      delay += reduceMotion ? 0 : 160;
    });
  });
  $('#exReset').addEventListener('click', () => {
    state.exDeleted = [];
    $('#exName').value = '';
    renderEx();
    renderExWhy();
    if (state.current) {
      $('#nubiBubble').textContent = `${state.current.place.name}: ${nubiSays(state.current.data.current, state.current.data.daily)}`;
    }
  });
}

/* ---------- Compartir ---------- */
function shareMessage(kind) {
  const city = state.current ? state.current.place.name : 'mi ciudad';
  if (kind === 'plan' && state.plan) {
    const p = state.plan.item;
    return `Nubi dice que hoy en ${city} el plan es: ${p[0]} ${p[1]} 🤘 ¿Y tú qué plan tienes?`;
  }
  if (kind === 'tattoo' && state.tattoo) {
    return state.tattoo.verdict.ok
      ? `Según Nubi, hoy en ${city} SÍ es día de tatuarse… y me tocó: "${state.tattoo.idea}" 😂🖋️ ¿Qué te toca a ti?`
      : `Según Nubi, hoy en ${city} NO es día de tatuarse 🙅‍♀️🖋️ ¿Y en tu ciudad?`;
  }
  if (kind === 'ex') {
    // Nunca incluimos el nombre del ex en lo que se comparte
    return `Ya borré a mi ex al ${exPercent()}% con Nubi Clima 🗑️💔🤘 ¿Te atreves?`;
  }
  return '¡Mira el clima con actitud en Nubi Clima! 🤘☁️';
}

async function share(kind) {
  const url = location.href.split('#')[0].split('?')[0];
  const text = shareMessage(kind);
  if (navigator.share) {
    try { await navigator.share({ title: 'Nubi Clima · Dahi-rv', text, url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast('¡Copiado! Pégalo en tus historias o en el chat 📋✨');
  } catch (e) {
    toast('No pude copiar el texto 😿');
  }
}

function initShare() {
  document.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', () => share(btn.dataset.share));
  });
}

/* ---------- Comparación de ciudades ---------- */
function isInCompare(place) {
  return state.compare.some((x) => x.place.id === place.id);
}

// El botón muestra si la ciudad actual ya está en la comparación
function updateCompareButton() {
  const btn = $('#addCompare');
  const cur = state.current;
  const added = !!cur && isInCompare(cur.place);
  btn.classList.toggle('is-added', added);
  btn.textContent = added
    ? `✓ ${cur.place.name} está en la comparación · ver ↓`
    : '＋ Añadir a la comparación';
}

// Lleva a la sección de comparación y la resalta para que se note el cambio
function scrollToCompare() {
  const card = $('#compareCard');
  card.classList.add('in');
  card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  card.classList.remove('flash');
  void card.offsetWidth; // reinicia la animación
  card.classList.add('flash');
}

function renderCompare() {
  updateCompareButton();
  const chips = $('#compareChips');
  chips.innerHTML = '';
  state.compare.forEach((item, i) => {
    const li = document.createElement('li');
    const sw = document.createElement('span');
    sw.className = 'swatch';
    sw.style.background = SERIES_COLORS[i];
    const label = document.createElement('span');
    label.textContent = `${item.place.name} · ${fmtT(mean(item.data.daily.temperature_2m_max))} prom.`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '×';
    btn.setAttribute('aria-label', `Quitar ${item.place.name}`);
    btn.addEventListener('click', () => { state.compare.splice(i, 1); renderCompare(); });
    li.append(sw, label, btn);
    chips.appendChild(li);
  });

  const empty = state.compare.length === 0;
  $('#compareEmpty').hidden = !empty;
  $('#compareHint').hidden = state.compare.length !== 1;
  $('#compareBox').hidden = empty;
  if (empty) { destroyChart('compare'); return; }

  const first = state.compare[0].data.daily.time;
  makeChart('compare', 'compareChart', {
    type: 'line',
    data: {
      labels: first.map((t, i) => dayName(t, i)),
      datasets: state.compare.map((item, i) => ({
        label: item.place.name,
        data: item.data.daily.temperature_2m_max.map((v) => round1(toUnit(v))),
        borderColor: SERIES_COLORS[i], backgroundColor: SERIES_COLORS[i],
        tension: .4, borderWidth: 3, pointRadius: 5, pointHoverRadius: 8,
      })),
    },
    options: {
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { labels: { color: cssVar('--ink'), usePointStyle: true, pointStyle: 'circle' } },
        tooltip: { backgroundColor: cssVar('--ink'), titleColor: cssVar('--surface'), bodyColor: cssVar('--surface'), padding: 10, cornerRadius: 12 },
      },
      scales: baseScales(),
    },
  });
}

/* ---------- Animaciones y detalles cute ---------- */
function animateNumber(el, to, decimals = 0, suffix = '') {
  const from = parseFloat(el.dataset.value || '0');
  el.dataset.value = to;
  if (reduceMotion) { el.textContent = to.toFixed(decimals) + suffix; return; }
  const duration = 800;
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (from + (to - from) * eased).toFixed(decimals) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function celebrate() {
  const nubi = $('#nubi');
  nubi.classList.remove('happy');
  void nubi.getBoundingClientRect(); // reinicia la animación
  nubi.classList.add('happy');
}

let toastTimer;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function setLoading(on) {
  $('#nubi').classList.toggle('thinking', on);
  $('#dashboard').classList.toggle('loading', on);
  if (on) $('#nubiBubble').textContent = 'Buscando datos en las nubes… ☁️✨';
}

// Explosión de emojis desde un elemento (para celebrar)
function burst(el, emojis, count) {
  if (reduceMotion) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'pop';
    s.textContent = emojis[i % emojis.length];
    s.style.left = `${r.left + r.width / 2 + (Math.random() * 120 - 60)}px`;
    s.style.top = `${r.top + r.height / 2}px`;
    s.style.setProperty('--dx', `${Math.random() * 200 - 100}px`);
    s.style.setProperty('--dy', `${Math.random() * -80}px`);
    s.style.animationDelay = `${Math.random() * .25}s`;
    document.body.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  }
}

function initClickHearts() {
  if (reduceMotion) return;
  const emojis = ['💖', '✨', '🤘', '⭐', '⚡', '🖤'];
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('input')) return;
    const s = document.createElement('span');
    s.className = 'pop';
    s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    s.style.left = `${e.clientX}px`;
    s.style.top = `${e.clientY}px`;
    s.style.setProperty('--dx', `${Math.random() * 60 - 30}px`);
    document.body.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  });
}

function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    });
  }, { threshold: .12 });
  items.forEach((el) => io.observe(el));
}

/* ---------- Tema y unidades ---------- */
function currentTheme() {
  const t = document.documentElement.dataset.theme;
  if (t) return t;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function initTheme() {
  const saved = storage.get('nubi-theme', null);
  if (saved) document.documentElement.dataset.theme = saved;
  const btn = $('#themeBtn');
  const paint = () => { btn.textContent = currentTheme() === 'dark' ? '☀️' : '🌙'; };
  btn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    storage.set('nubi-theme', next);
    paint();
    renderCharts();
    renderCompare();
  });
  paint();
}

function initUnits() {
  state.unit = storage.get('nubi-unit', 'C') === 'F' ? 'F' : 'C';
  const btn = $('#unitBtn');
  btn.textContent = `°${state.unit}`;
  btn.addEventListener('click', () => {
    state.unit = state.unit === 'C' ? 'F' : 'C';
    storage.set('nubi-unit', state.unit);
    btn.textContent = `°${state.unit}`;
    renderAll();
  });
}

/* ---------- Búsqueda ---------- */
async function loadPlace(place) {
  setLoading(true);
  try {
    const data = await getForecast(place);
    state.current = { place, data };
    renderAll();
    celebrate();
    hideNetError();
  } catch (err) {
    console.error(err);
    showNetError(() => loadPlace(place));
    $('#nubiBubble').textContent = 'Las nubes no me respondieron… inténtalo otra vez 🥺';
  } finally {
    setLoading(false);
  }
}

/* ---------- Avisos de red ---------- */
function showNetError(retry) {
  const box = $('#netError');
  box.hidden = false;
  $('#netRetry').onclick = () => { hideNetError(); retry(); };
}
function hideNetError() { $('#netError').hidden = true; }

// Busca una ciudad mostrando que Nubi está trabajando y avisando si la red falla
async function searchAndLoad(query, onEmpty) {
  setLoading(true);
  try {
    const results = await searchPlaces(query);
    hideNetError();
    if (!results.length) { setLoading(false); onEmpty(); return; }
    await loadPlace(results[0]);
  } catch (err) {
    console.error(err);
    setLoading(false);
    $('#nubiBubble').textContent = 'Las nubes no me respondieron… inténtalo otra vez 🥺';
    showNetError(() => searchAndLoad(query, onEmpty));
  }
}

/* ---------- Gráficos: fuente de respaldo ---------- */
// Si la librería no cargó desde el primer servidor (red bloqueada), la pedimos a otro
function ensureCharts() {
  if (window.Chart) return;
  const s = document.createElement('script');
  s.src = 'https://unpkg.com/chart.js@4.4.1/dist/chart.umd.js';
  s.onload = () => { if (state.current) { renderCharts(); renderCompare(); } };
  s.onerror = () => toast('Los gráficos no pudieron cargarse en esta red 📉');
  document.head.appendChild(s);
}

function initSearch() {
  const form = $('#searchForm');
  const input = $('#cityInput');
  const list = $('#suggestions');
  let timer;
  let lastQuery = '';
  let lastResults = [];

  const hideList = () => { list.hidden = true; list.innerHTML = ''; };
  const pick = (place) => { input.value = ''; hideList(); loadPlace(place); };

  const showList = (results) => {
    list.innerHTML = '';
    if (!results.length) { hideList(); return; }
    results.forEach((place) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'option');
      btn.textContent = place.name;
      const small = document.createElement('small');
      small.textContent = [place.admin1, place.country].filter(Boolean).join(', ');
      btn.appendChild(small);
      btn.addEventListener('click', () => pick(place));
      li.appendChild(btn);
      list.appendChild(li);
    });
    list.hidden = false;
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { hideList(); return; }
    timer = setTimeout(async () => {
      try {
        const results = await searchPlaces(q);
        lastQuery = q;
        lastResults = results;
        if (input.value.trim() === q) showList(results);
      } catch (e) { hideList(); }
    }, 300);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.blur(); // cierra el teclado en el celular
    if (q === lastQuery && lastResults.length) { pick(lastResults[0]); return; }
    hideList();
    searchAndLoad(q, () => toast(`No encontré "${q}" 🔍`));
  });

  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideList(); });
  document.addEventListener('click', (e) => { if (!form.contains(e.target)) hideList(); });

  document.querySelectorAll('.chip[data-city]').forEach((chip) => {
    chip.addEventListener('click', () => {
      searchAndLoad(chip.dataset.city, () => toast(`No encontré "${chip.dataset.city}" 🔍`));
    });
  });

  $('#addCompare').addEventListener('click', () => {
    const cur = state.current;
    if (!cur) { toast('Primero busca una ciudad 🔍'); return; }
    if (isInCompare(cur.place)) { scrollToCompare(); return; }
    if (state.compare.length >= MAX_COMPARE) {
      toast(`Máximo ${MAX_COMPARE} ciudades 🌸 Quita una con la ×`);
      scrollToCompare();
      return;
    }
    state.compare.push(cur);
    renderCompare();
    celebrate();
    toast(`${cur.place.name} añadida a la comparación ✨`);
    scrollToCompare();
  });
}

/* ---------- Inicio ---------- */
function init() {
  initTheme();
  initUnits();
  initSearch();
  initPlan();
  initTattoo();
  initEx();
  initShare();
  initReveal();
  initClickHearts();
  ensureCharts();
  loadPlace(DEFAULT_PLACE);
  window.__nubiReady = true;
}

document.addEventListener('DOMContentLoaded', init);
