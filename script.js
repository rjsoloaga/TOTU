const translations = {
    es:     { sol: "Sol",     lluvia: "Lluvia", viento: "Viento", calor: "Calor",      humedad: "Humedad",
              name: "Español" },
    qom:    { sol: "Nala'",   lluvia: "Auot",   viento: "La'at",  calor: "Ntap",       humedad: "Laquitaxa",
              name: "Qom (L'aqtaqa)" },
    wichi:  { sol: "Fwala",   lluvia: "Womcha", viento: "Inwäk",  calor: "Nahayofw",   humedad: "Tasey",
              name: "Wichí (Lhamtés)" },
    moqoit: { sol: "RA>AASA", lluvia: "ỸAXAT",  viento: "NONOT",  calor: "PA>ỸIAXA",   humedad: "LAUALO>OOMQATE>",
              name: "Moqoit (La'qaatqa)" }
};

// ─── Idioma activo del simulador ─────────────────────────────────────────────
let currentLang = 'es';

function setLang(lang) {
    currentLang = lang;
    // Actualiza botones pill
    document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById('lang-' + lang);
    if (activeBtn) activeBtn.classList.add('active');
    // Si ya hay una alerta activa, la re-renderiza en el nuevo idioma
    const current = document.getElementById('totu-text')?.dataset.phenomenon;
    if (current) simulate(current);
}

// ─── Reloj en vivo (navbar) ───────────────────────────────────────────────────
function updateClock() {
    const now  = new Date();
    const dd   = String(now.getDate()).padStart(2, '0');
    const mm   = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const hh   = String(now.getHours()).padStart(2, '0');
    const min  = String(now.getMinutes()).padStart(2, '0');

    const dateEl = document.getElementById('nav-date');
    const timeEl = document.getElementById('nav-time');
    if (dateEl) dateEl.textContent = `${dd}/${mm}/${yyyy}`;
    if (timeEl) timeEl.textContent = `${hh}:${min}`;
}
updateClock();
setInterval(updateClock, 1000);

// ─── Ciudades del Chaco con coordenadas exactas ───────────────────────────────
// Usamos Open-Meteo (https://open-meteo.com/) — CORS-friendly, gratuita, sin API key
const CHACO_CITIES = [
    { name: 'Resistencia',        lat: -27.4514, lon: -58.9867 },
    { name: 'Pte. R. Sáenz Peña', lat: -26.7853, lon: -60.4419 },
    { name: 'Castelli',           lat: -25.9500, lon: -60.6167 },
    { name: 'Villa Ángela',       lat: -27.5762, lon: -60.7118 },
    { name: 'Charata',            lat: -27.2167, lon: -61.1833 },
    { name: 'Gral. San Martín',   lat: -26.5333, lon: -59.3500 },
    { name: 'Barranqueras',       lat: -27.4833, lon: -58.9333 }
];

// ─── Códigos WMO → descripción en español e icono ────────────────────────────
const WMO_CODES = {
    0:  { desc: 'Cielo despejado',        icon: 'fa-sun'         },
    1:  { desc: 'Mayormente despejado',   icon: 'fa-sun'         },
    2:  { desc: 'Parcialmente nublado',   icon: 'fa-cloud-sun'   },
    3:  { desc: 'Nublado / Cubierto',     icon: 'fa-cloud'       },
    45: { desc: 'Neblina',                icon: 'fa-smog'        },
    48: { desc: 'Neblina con escarcha',   icon: 'fa-smog'        },
    51: { desc: 'Llovizna leve',          icon: 'fa-cloud-rain'  },
    53: { desc: 'Llovizna moderada',      icon: 'fa-cloud-rain'  },
    55: { desc: 'Llovizna densa',         icon: 'fa-cloud-rain'  },
    61: { desc: 'Lluvia leve',            icon: 'fa-cloud-rain'  },
    63: { desc: 'Lluvia moderada',        icon: 'fa-cloud-showers-heavy' },
    65: { desc: 'Lluvia intensa',         icon: 'fa-cloud-showers-heavy' },
    71: { desc: 'Nevada leve',            icon: 'fa-snowflake'   },
    73: { desc: 'Nevada moderada',        icon: 'fa-snowflake'   },
    75: { desc: 'Nevada intensa',         icon: 'fa-snowflake'   },
    77: { desc: 'Granizo menudo',         icon: 'fa-snowflake'   },
    80: { desc: 'Chubascos leves',        icon: 'fa-cloud-rain'  },
    81: { desc: 'Chubascos moderados',    icon: 'fa-cloud-showers-heavy' },
    82: { desc: 'Chubascos violentos',    icon: 'fa-cloud-showers-heavy' },
    85: { desc: 'Nevadas leves',          icon: 'fa-snowflake'   },
    86: { desc: 'Nevadas intensas',       icon: 'fa-snowflake'   },
    95: { desc: 'Tormenta eléctrica',     icon: 'fa-bolt'        },
    96: { desc: 'Tormenta con granizo',   icon: 'fa-bolt'        },
    99: { desc: 'Tormenta severa',        icon: 'fa-bolt'        }
};

function getWmo(code) {
    return WMO_CODES[code] || { desc: 'Variable', icon: 'fa-cloud-sun' };
}

// ─── Renderiza una tarjeta de ciudad ─────────────────────────────────────────
function renderCityCard(city, data) {
    const c    = data.current;
    const wmo  = getWmo(c.weather_code);
    const temp = Math.round(c.temperature_2m);
    const hum  = Math.round(c.relative_humidity_2m);
    const wind = Math.round(c.wind_speed_10m);
    const feel = Math.round(c.apparent_temperature);

    return `
        <div class="city-card">
            <i class="fas ${wmo.icon} weather-icon"></i>
            <div class="city-name">${city.name}</div>
            <span class="city-condition">${wmo.desc}</span>
            <div class="city-temp">${temp}<sup>°C</sup></div>
            <div class="city-stats">
                <span class="city-stat"><i class="fas fa-tint"></i> ${hum}%</span>
                <span class="city-stat"><i class="fas fa-wind"></i> ${wind} km/h</span>
                <span class="city-stat"><i class="fas fa-thermometer-half"></i> ST ${feel}°C</span>
            </div>
        </div>`;
}

// ─── Fetch paralelo a Open-Meteo para todas las ciudades ─────────────────────
async function fetchAllCities() {
    const grid = document.getElementById('city-weather-grid');
    if (!grid) return;

    const BASE = 'https://api.open-meteo.com/v1/forecast';
    const PARAMS = 'current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&wind_speed_unit=kmh&timezone=America%2FArgentina%2FSalta';

    const promises = CHACO_CITIES.map(city =>
        fetch(`${BASE}?latitude=${city.lat}&longitude=${city.lon}&${PARAMS}`)
            .then(r => r.ok ? r.json() : null)
            .catch(() => null)
    );

    const results = await Promise.all(promises);

    const html = CHACO_CITIES.map((city, i) => {
        if (results[i] && results[i].current) {
            return renderCityCard(city, results[i]);
        }
        return `
            <div class="city-card">
                <div class="city-name">${city.name}</div>
                <span class="city-condition">Sin conexión</span>
                <div class="city-temp">--<sup>°C</sup></div>
            </div>`;
    }).join('');

    grid.innerHTML = html;
}

// ─── Simulador de alerta TOTU (con selector de idioma) ───────────────────────
function simulate(phenomenon) {
    const device  = document.getElementById('totu-device');
    const light   = document.getElementById('totu-light');
    const text    = document.getElementById('totu-text');
    const subtext = document.getElementById('totu-subtext');
    const langTag = document.getElementById('totu-lang-tag');

    // Guardamos el fenómeno activo para re-renderizar al cambiar idioma
    text.dataset.phenomenon = phenomenon;

    const rTemp = Math.floor(Math.random() * 20) + 15;   // 15–35 °C
    const rHum  = Math.floor(Math.random() * 60) + 40;   // 40–100 %
    const rWind = Math.floor(Math.random() * 35) + 5;    // 5–40 km/h

    const cfg = {
        sol:    { color: '#e8b709', shadow: 'rgba(232,183,9,0.5)',   blink: false,
                  sub: () => `🌡 ${rTemp}°C · Humedad: ${Math.max(20, rHum - 20)}%` },
        lluvia: { color: '#3498db', shadow: 'rgba(52,152,219,0.5)',  blink: true,
                  sub: () => `🌧 ${Math.floor(Math.random()*20)+1}mm · Humedad: ${Math.min(100, rHum+15)}%` },
        viento: { color: '#7f8c8d', shadow: 'rgba(127,140,141,0.5)', blink: true,
                  sub: () => `💨 ${rWind+10} km/h · Ráfagas: ${rWind+25} km/h` }
    };

    const t   = translations[currentLang];
    const es  = translations.es;
    const c   = cfg[phenomenon];

    // Texto principal: idioma nativo (si no es español, muestra también español)
    const nativeWord = t[phenomenon];
    const esWord     = es[phenomenon];
    text.textContent = currentLang === 'es'
        ? esWord
        : `${nativeWord}`;

    // Subtexto con traducción cruzada
    subtext.textContent = currentLang === 'es'
        ? c.sub()
        : `"${esWord}" en ${t.name} · ${c.sub()}`;

    // Tag de idioma activo
    langTag.textContent = t.name;
    langTag.style.display = 'block';

    light.style.background   = c.color;
    light.style.boxShadow    = `0 0 50px ${c.shadow}`;
    device.style.borderColor = c.color;
    light.classList.toggle('blink', c.blink);
}

// ─── Formulario de contacto ───────────────────────────────────────────────────
if (document.getElementById('totu-form')) {
    document.getElementById('totu-form').addEventListener('submit', e => {
        e.preventDefault();
        alert('Señal enviada con éxito. El equipo de TOTU se contactará pronto.');
    });
}

// ─── Lightbox de galería ─────────────────────────────────────────────────────
(function initLightbox() {
    const galleryItems = () => Array.from(document.querySelectorAll('.gallery-item'));
    const lb      = document.getElementById('lightbox');
    const lbImg   = document.getElementById('lightbox-img');
    const lbCap   = document.getElementById('lightbox-caption');
    const btnClose = document.getElementById('lightbox-close');
    const btnPrev  = document.getElementById('lightbox-prev');
    const btnNext  = document.getElementById('lightbox-next');
    if (!lb) return;

    let currentIndex = 0;

    function openLightbox(index) {
        const items = galleryItems();
        currentIndex = index;
        const img  = items[index].querySelector('img');
        lbImg.src  = img.src;
        lbCap.textContent = img.alt;
        lb.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lb.classList.remove('active');
        document.body.style.overflow = '';
    }

    function navigate(dir) {
        const items = galleryItems();
        currentIndex = (currentIndex + dir + items.length) % items.length;
        const img = items[currentIndex].querySelector('img');
        lbImg.src = img.src;
        lbCap.textContent = img.alt;
    }

    document.getElementById('gallery-grid')?.addEventListener('click', e => {
        const item = e.target.closest('.gallery-item');
        if (item) openLightbox(parseInt(item.dataset.index));
    });

    btnClose.addEventListener('click', closeLightbox);
    lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
    btnPrev.addEventListener('click', () => navigate(-1));
    btnNext.addEventListener('click', () => navigate(1));
    document.addEventListener('keydown', e => {
        if (!lb.classList.contains('active')) return;
        if (e.key === 'Escape')     closeLightbox();
        if (e.key === 'ArrowLeft')  navigate(-1);
        if (e.key === 'ArrowRight') navigate(1);
    });
})();

// ─── Arranque ─────────────────────────────────────────────────────────────────
fetchAllCities();
setInterval(fetchAllCities, 600000); // Actualizar cada 10 minutos