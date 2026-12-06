(function () {
  'use strict';

  const hero = document.querySelector('.hero');
  const art = document.querySelector('.hero-art');

  if (!hero || !art) return;

  const style = document.createElement('style');

  style.textContent = `
    .hero .hero-grid {
  grid-template-columns: minmax(0, 1fr);
  gap: 25px;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.hero .hero-grid > * {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}

.hero .hero-art {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
@media (max-width: 750px) {
  .hero .hero-grid {
    box-sizing: border-box;
    grid-template-columns: minmax(0, 1fr);
  }

  .hero .hero-art {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    max-width: 100%;
  }

  .afro-weather-grid,
  .afro-weather-search,
  .afro-quick-links {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
  }

  .afro-weather-grid > *,
  .afro-weather-search > *,
  .afro-quick-links > * {
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
  }
}
    .hero h1 br {
      display: none;
    }

    .hero h1 em::before {
      content: ' ';
    }
@media (max-width: 750px) {
  .hero {
    padding-top: 12px;
  }
}
    .afro-news-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      background: linear-gradient(90deg,#bd071b,#e31b36);
      color: white;
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 25px;
      overflow: hidden;
    }

    .afro-news-label {
      font-size: 12px;
      font-weight: 900;
      flex-shrink: 0;
    }

    .afro-news-link {
      flex: 1;
      min-width: 0;
      font-size: 14px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .hero .hero-art {
      padding: 22px;
      min-height: 340px;
      border: 1px solid #477c91;
      background: linear-gradient(145deg,#164e70,#071b2b);
      transition: background 1s ease;
      gap: 20px;
    }

    .afro-weather-title {
      font-size: 24px;
      font-weight: 900;
      color: white;
    }

    .afro-weather-grid {
      display: grid;
      grid-template-columns: 1fr 1.1fr 1fr;
      align-items: center;
      gap: 20px;
    }

    .afro-weather-place {
      font-size: 15px;
      font-weight: 700;
      color: white;
      overflow-wrap: anywhere;
    }

    .afro-temperature {
      font-size: 54px;
      font-weight: 900;
      color: white;
      margin: 8px 0;
    }

    .afro-weather-condition {
      font-size: 17px;
      color: white;
    }

    .afro-weather-details {
      font-size: 13px;
      line-height: 1.8;
      color: #d7edf7;
      margin-top: 12px;
    }

    .afro-earth {
      width: 190px;
      height: 190px;
      max-width: 100%;
      aspect-ratio: 1;
      border-radius: 50%;
      margin: auto;
      background-color: #0756b5;
      background-image: url('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg');
      background-size: auto 100%;
      background-repeat: repeat-x;
      box-shadow:
  inset -12px -8px 24px #001b4655,
  inset 8px 5px 18px #ffffff55,
  0 0 25px #39aaff88,
  0 0 45px #16c79a33;
filter: brightness(1.35) saturate(1.65) contrast(1.08);
      animation: afroEarthRotate 28s linear infinite;
    }

    @keyframes afroEarthRotate {
      from { background-position: 0 center; }
      to { background-position: -380px center; }
    }

    .afro-weather-search {
      display: grid;
      gap: 8px;
      min-width: 0;
    }

    .afro-weather-search input,
    .afro-weather-search select,
    .afro-weather-search button {
      width: 100%;
      min-width: 0;
      padding: 11px;
      border: 1px solid #ffffff44;
      border-radius: 10px;
      background: #102c40;
      color: white;
      font-size: 14px;
    }

    .afro-weather-search input::placeholder {
      color: #b7cbd7;
    }

    .afro-weather-search button {
      cursor: pointer;
      font-weight: 700;
    }

    .afro-weather-search button:hover {
      background: #087b60;
    }

    .afro-weather-search .afro-country {
      text-align: left;
      background: #ffffff12;
    }
@media (max-width: 750px) {
  .afro-weather-search {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .afro-weather-search > :not(.afro-country) {
    grid-column: 1 / -1;
  }

  .afro-weather-search .afro-country {
    padding: 10px 6px;
    font-size: 13px;
    text-align: center;
    min-height: 44px;
  }

  .afro-weather-search .afro-country[data-country="FR"] {
    grid-column: 1 / -1;
  }
}
    .afro-quick-links {
      display: grid;
      grid-template-columns: repeat(3,minmax(0,1fr));
      gap: 10px;
    }

    .afro-quick-links a {
      background: #102c40bb;
      border: 1px solid #ffffff44;
      border-radius: 12px;
      padding: 14px 5px;
      text-align: center;
      font-weight: 800;
      color: white;
      font-size: 14px;
    }

    .afro-quick-links a:hover {
      border-color: #16c79a;
      background: #087b60;
    }

    .afro-weather-source {
      font-size: 10px;
      color: #c0d5dd;
      text-align: right;
    }

    #afro-weather-status {
      font-size: 12px;
      color: #d7edf7;
      overflow-wrap: anywhere;
    }

    @media(max-width:750px) {
      .afro-weather-grid {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 15px;
      }

      .afro-weather-search {
        grid-column: 1 / -1;
      }

      .afro-earth {
        width: 135px;
        height: 135px;
      }

      @keyframes afroEarthRotate {
        from { background-position: 0 center; }
        to { background-position: -270px center; }
      }

      .afro-temperature {
        font-size: 42px;
      }

      .afro-weather-title {
        font-size: 21px;
      }

      .afro-news-bar {
        gap: 8px;
        padding: 12px;
      }

      .afro-news-label {
        font-size: 10px;
      }

      .afro-news-link {
        font-size: 12px;
      }

      .hero .hero-art {
        padding: 16px;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      .afro-earth {
        animation: none;
      }
    }
  `;

  document.head.appendChild(style);

  const banner = document.createElement('div');
  banner.className = 'afro-news-bar';

  banner.innerHTML = `
    <span class="afro-news-label">
      ⚡ LATEST NEWS
    </span>
    <a class="afro-news-link"
       id="afro-top-headline"
       href="#headlines">
      Loading latest headlines...
    </a>
    <span aria-hidden="true">❯</span>
  `;

  hero.querySelector('.hero-grid')
    .firstElementChild.prepend(banner);

  art.setAttribute('aria-label', 'World weather');

  art.innerHTML = `
    <div class="afro-weather-title">
      🌤️ World Weather
    </div>

    <div class="afro-weather-grid">

      <div>
        <div class="afro-weather-place"
             id="afro-weather-place">
          📍 Munich, Germany
        </div>

        <div class="afro-temperature"
             id="afro-temperature">—</div>

        <div class="afro-weather-condition"
             id="afro-weather-condition">
          Loading weather...
        </div>

        <div class="afro-weather-details">
          💧 Humidity:
          <strong id="afro-humidity">—</strong>
          <br>
          💨 Wind:
          <strong id="afro-wind">—</strong>
        </div>
      </div>

      <div class="afro-earth"
           role="img"
           aria-label="Rotating planet Earth">
      </div>

      <div class="afro-weather-search">

        <form id="afro-weather-form">
          <input id="afro-city"
                 type="search"
                 aria-label="Search weather location"
                 placeholder="Search city or country..."
                 required>

          <button type="submit"
                  style="margin-top:7px">
            🔍 Check weather
          </button>
        </form>

        <select id="afro-weather-results"
                aria-label="Select matching location"
                hidden>
        </select>

        <button class="afro-country"
                data-city="Munich"
                data-country="DE">
          🇩🇪 Germany
        </button>

        <button class="afro-country"
                data-city="London"
                data-country="GB">
          🇬🇧 United Kingdom
        </button>

        <button class="afro-country"
                data-city="Abuja"
                data-country="NG">
          🇳🇬 Nigeria
        </button>

        <button class="afro-country"
                data-city="Accra"
                data-country="GH">
          🇬🇭 Ghana
        </button>

        <button class="afro-country"
                data-city="Paris"
                data-country="FR">
          🇫🇷 France
        </button>

        <div id="afro-weather-status"
             role="status"></div>

      </div>
    </div>

    <div class="afro-quick-links">
      <a href="#football">⚽ Football</a>
      <a href="#currency">💱 Money</a>
      <a href="#jobs">💼 Jobs</a>
    </div>

    <div class="afro-weather-source">
      Weather data:
      <a href="https://open-meteo.com/"
         target="_blank"
         rel="noopener noreferrer">
        Open-Meteo
      </a>
    </div>
  `;

  const get = id => document.getElementById(id);

  let selectedPlace = {
    name: 'Munich',
    country: 'Germany',
    latitude: 48.137,
    longitude: 11.575
  };

  let weatherRequest = 0;
  let searchRequest = 0;
  let locations = [];

  function weatherDescription(code) {
    if (code === 0) return '☀️ Clear sky';
    if (code === 1) return '🌤️ Mostly clear';
    if (code === 2) return '⛅ Partly cloudy';
    if (code === 3) return '☁️ Overcast';
    if ([45,48].includes(code)) return '🌫️ Fog';
    if (code >= 51 && code <= 57) return '🌦️ Drizzle';
    if (code >= 61 && code <= 67) return '🌧️ Rain';
    if (code >= 71 && code <= 77) return '❄️ Snow';
    if (code >= 80 && code <= 82) return '🌧️ Rain showers';
    if ([85,86].includes(code)) return '❄️ Snow showers';
    if (code >= 95) return '⛈️ Thunderstorm';
    return 'Weather conditions unavailable';
  }

  function updateBackground(code, isDay) {
  code = Number(code);
  isDay = Number(isDay) === 1;

  const snow = [71,73,75,77,85,86].includes(code);
  const rain = [51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code);
  const cloudy = [2,3,45,48].includes(code);

      art.style.background = !isDay
      ? 'radial-gradient(circle at 75% 12%, #dceaff55, transparent 20%), linear-gradient(160deg, #162e55, #050e20 85%)'
      : snow
      ? 'linear-gradient(160deg, #819eb5, #45647e, #19364d)'
      : rain
      ? 'linear-gradient(160deg, #536779, #243b53, #081b30)'
      : [45,48].includes(code)
      ? 'linear-gradient(160deg, #849ba9, #526e80, #19394f)'
      : cloudy
      ? 'radial-gradient(ellipse at 80% 15%, #c4d9e855, transparent 45%), linear-gradient(160deg, #397a9e, #173e58 70%, #b8875555)'
      : 'radial-gradient(circle at 85% 12%, #ffe6a088, transparent 25%), linear-gradient(160deg, #167bc1, #125480 65%, #d59a5e)';

  art.style.position = 'relative';
  art.style.overflow = 'hidden';

  art.querySelector('.afro-weather-effects')?.remove();

  const layer = document.createElement('div');
  layer.className = 'afro-weather-effects';
  layer.setAttribute('aria-hidden','true');

  Object.assign(layer.style, {
    position: 'absolute',
    inset: '0',
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: '1'
  });

  art.appendChild(layer);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const count = snow ? 45 : rain ? 65 : cloudy ? 5 : !isDay ? 35 : 1;

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('span');

    Object.assign(particle.style, {
      position: 'absolute',
      left: Math.random() * 100 + '%',
      top: '0',
      pointerEvents: 'none'
    });

    layer.appendChild(particle);

    if (snow || rain) {
      particle.style.width = snow ? '5px' : '2px';
      particle.style.height = snow ? '5px' : '22px';
      particle.style.background = snow ? '#ffffff' : '#b9e5ff';
      particle.style.borderRadius = '50%';
      particle.style.opacity = '0.65';

      particle.animate([
        {transform:'translate(0,-30px)'},
        {transform:'translate(-35px,' + (art.clientHeight + 40) + 'px)'}
      ], {
        duration: snow ? 4000 + Math.random()*5000 : 700 + Math.random()*900,
        delay: -Math.random()*5000,
        iterations: Infinity
      });

    } else if (cloudy) {
      particle.style.top = Math.random()*70 + '%';
      particle.style.width = '130px';
      particle.style.height = '45px';
      particle.style.background = '#ffffff';
      particle.style.borderRadius = '50%';
      particle.style.filter = 'blur(18px)';
      particle.style.opacity = '0.18';

      particle.animate([
        {transform:'translateX(-200px)'},
        {transform:'translateX(' + art.clientWidth + 'px)'}
      ], {
        duration: 18000 + Math.random()*12000,
        delay: -Math.random()*20000,
        iterations: Infinity
      });

    } else if (!isDay) {
      particle.style.top = Math.random()*100 + '%';
      particle.style.width = '3px';
      particle.style.height = '3px';
      particle.style.background = 'white';
      particle.style.borderRadius = '50%';

      particle.animate([
        {opacity:0.15},
        {opacity:0.9},
        {opacity:0.15}
      ], {
        duration: 2000 + Math.random()*3000,
        iterations: Infinity
      });

    } else {
      particle.style.left = '75%';
      particle.style.top = '5%';
      particle.style.width = '90px';
      particle.style.height = '90px';
      particle.style.borderRadius = '50%';
      particle.style.background = '#ffdb70';
      particle.style.filter = 'blur(25px)';
      particle.style.opacity = '0.45';

      particle.animate([
        {opacity:0.25},
        {opacity:0.55},
        {opacity:0.25}
      ], {
        duration:5000,
        iterations:Infinity
      });
    }
  }
}

  async function loadWeather(place) {
    selectedPlace = place;
    const request = ++weatherRequest;

    get('afro-weather-place').textContent =
      '📍 ' + [place.name,place.country]
        .filter(Boolean).join(', ');

    get('afro-temperature').textContent = '—';
    get('afro-humidity').textContent = '—';
    get('afro-wind').textContent = '—';
    get('afro-weather-condition').textContent =
      'Loading weather...';

    get('afro-weather-status').textContent = '';

    try {
      const endpoint = new URL(
        'https://api.open-meteo.com/v1/forecast'
      );

      endpoint.search = new URLSearchParams({
        latitude: place.latitude,
        longitude: place.longitude,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'weather_code',
          'wind_speed_10m',
          'is_day'
        ].join(','),
        timezone: 'auto'
      });

      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error('Weather unavailable');
      }

      const data = await response.json();

      if (request !== weatherRequest) return;

      const current = data.current;

      if (!current) throw new Error('No weather data');

      get('afro-temperature').textContent =
        Math.round(current.temperature_2m) + '°C';

      get('afro-weather-condition').textContent =
        weatherDescription(current.weather_code);

      get('afro-humidity').textContent =
        current.relative_humidity_2m + '%';

      get('afro-wind').textContent =
        Math.round(current.wind_speed_10m) + ' km/h';

      try {
        updateBackground(
          current.weather_code,
          current.is_day
        );
      } catch (animationError) {
        console.warn(
          'Weather animation error:',
          animationError
        );
      }


      get('afro-weather-status').textContent =
        'Weather updated';

    } catch (error) {
      if (request !== weatherRequest) return;

      get('afro-weather-condition').textContent =
        'Weather unavailable';

      get('afro-weather-status').textContent =
        'Please try again later.';
    }
  }

  async function searchWeather(name, country) {
    const request = ++searchRequest;
    const results = get('afro-weather-results');

    results.hidden = true;

    get('afro-weather-status').textContent =
      'Searching location...';

    try {
      const countries = {
        germany: ['Berlin','DE'],
        nigeria: ['Abuja','NG'],
        ghana: ['Accra','GH'],
        france: ['Paris','FR'],
        'united kingdom': ['London','GB'],
        uk: ['London','GB'],
        usa: ['Washington','US'],
        'united states': ['Washington','US'],
        italy: ['Rome','IT'],
        spain: ['Madrid','ES'],
        kenya: ['Nairobi','KE'],
        'south africa': ['Pretoria','ZA']
      };

      const match = countries[name.toLowerCase()];

      if (match) {
        name = match[0];
        country = match[1];
      }

      const endpoint = new URL(
        'https://geocoding-api.open-meteo.com/v1/search'
      );

      endpoint.search = new URLSearchParams({
        name: name,
        count: 8,
        language: 'en',
        format: 'json'
      });

      if (country) {
        endpoint.searchParams.set(
          'countryCode',country
        );
      }

      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error('Search unavailable');
      }

      const data = await response.json();

      if (request !== searchRequest) return;

      locations = data.results || [];

      if (!locations.length) {
        get('afro-weather-status').textContent =
          'Location not found. Try a city name.';
        return;
      }

      results.replaceChildren();

      locations.forEach((place,index) => {
        const option = document.createElement('option');

        option.value = String(index);

        option.textContent = [
          place.name,
          place.admin1,
          place.country
        ].filter(Boolean).join(', ');

        results.appendChild(option);
      });

      results.hidden = locations.length < 2;

      await loadWeather(locations[0]);

    } catch (error) {
      if (request !== searchRequest) return;

      get('afro-weather-status').textContent =
        'Location search unavailable.';
    }
  }

  get('afro-weather-form')
    .addEventListener('submit',event => {
      event.preventDefault();

      const name = get('afro-city').value.trim();

      if (name) searchWeather(name);
    });

  get('afro-weather-results')
    .addEventListener('change',event => {
      const place = locations[Number(event.target.value)];

      if (place) loadWeather(place);
    });

  art.querySelectorAll('[data-city]')
    .forEach(button => {
      button.addEventListener('click',() => {
        get('afro-city').value = '';

        searchWeather(
          button.dataset.city,
          button.dataset.country
        );
      });
    });

  let headlines = [];
  let headlineIndex = 0;

  function showHeadline() {
    const link = get('afro-top-headline');

    if (!headlines.length) return;

    const story =
      headlines[headlineIndex % headlines.length];

    link.textContent = story.title;
    link.href = story.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer nofollow';

    headlineIndex++;
  }

  async function loadHeadlines() {
    try {
      const response = await fetch(
        './data.json?ts=' + Date.now(),
        {cache:'no-store'}
      );

      if (!response.ok) throw new Error();

      const data = await response.json();

      headlines = (Array.isArray(data.news)
        ? data.news : [])
        .filter(story =>
          story.title &&
          /^https:\/\//i.test(story.url || '')
        )
        .slice(0,10);

      if (headlines.length) {
        headlineIndex = 0;
        showHeadline();
      } else {
        const link = get('afro-top-headline');

        link.textContent = 'Explore daily headlines';
        link.href = '#headlines';
        link.removeAttribute('target');
      }

    } catch (error) {
      if (!headlines.length) {
        get('afro-top-headline').textContent =
          'Explore daily headlines';
      }
    }
  }

  loadWeather(selectedPlace);
  loadHeadlines();

  setInterval(showHeadline,8000);
  setInterval(loadHeadlines,60000);

  setInterval(() => {
    loadWeather(selectedPlace);
  },600000);

})();
