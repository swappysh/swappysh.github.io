// Sunset mode: a beach at sunset behind the page, timed to the sunset where the owner is.
// The sun is computed in the browser for one fixed spot (params.sunset); nothing is fetched.
// Debug: ?sun=-40 paints the sky 40 minutes before sunset; ?sun=0 is sunset; ?sun=30 is 30 minutes after.
// The caption keeps the real sunset time.
(function () {
  // The owner's spot comes from params.sunset in config.toml, via data-sunset-* on <body>.
  var spot = null;

  function readSpot() {
    var d = document.body.dataset;
    var lat = parseFloat(d.sunsetLat);
    var lon = parseFloat(d.sunsetLon);
    if (isNaN(lat) || isNaN(lon)) return null;
    return { lat: lat, lon: lon, tz: d.sunsetTz || undefined, label: d.sunsetLabel || 'Swapnil' };
  }

  // Sky colours at three moments: 60 min before sunset, at sunset, 45 min after.
  var KEYS = [
    { at: -1, top: [122, 176, 214], mid: [246, 214, 170], low: [255, 204, 128], sun: [255, 244, 206], glow: [255, 214, 140], seaTop: [228, 172, 112], seaLow: [58, 102, 132], sand: [233, 206, 162], sandLow: [214, 180, 132] },
    { at: 0, top: [58, 72, 122], mid: [233, 128, 104], low: [255, 176, 92], sun: [255, 214, 130], glow: [255, 140, 70], seaTop: [216, 128, 86], seaLow: [40, 54, 92], sand: [196, 148, 118], sandLow: [150, 104, 92] },
    { at: 1, top: [14, 20, 46], mid: [52, 50, 96], low: [176, 98, 118], sun: [255, 170, 120], glow: [200, 90, 110], seaTop: [80, 62, 104], seaLow: [16, 24, 50], sand: [88, 74, 92], sandLow: [52, 44, 62] }
  ];

  var params = new URLSearchParams(window.location.search);
  var forced = params.has('sun') ? parseFloat(params.get('sun')) : null;
  var scene = null;
  var caption = null;
  var timer = null;

  // NOAA sunrise/sunset equation. Returns sunset as a Date, or null when the sun doesn't set.
  function sunsetOn(y, m, d, lat, lon) {
    var rad = Math.PI / 180;
    var midnight = Date.UTC(y, m, d);
    var n = Math.round((midnight - Date.UTC(y, 0, 1)) / 864e5) + 1;
    var g = 2 * Math.PI / 365 * (n - 1);
    var eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var cosHa = Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl);
    if (cosHa < -1 || cosHa > 1) return null;
    var ha = Math.acos(cosHa) / rad;
    var minutes = 720 - 4 * (lon - ha) - eqtime;
    return new Date(midnight + minutes * 6e4);
  }

  // The owner's calendar date right now, read in their time zone.
  function spotDate(now) {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: spot.tz, year: 'numeric', month: 'numeric', day: 'numeric' })
      .formatToParts(now).forEach(function (p) { parts[p.type] = parseInt(p.value, 10); });
    return [parts.year, parts.month - 1, parts.day];
  }

  // Minutes from the owner's sunset today (negative before it), and the sunset to name in the caption.
  function sunClock(now) {
    var day = spotDate(now);
    var today = sunsetOn(day[0], day[1], day[2], spot.lat, spot.lon);
    if (!today) return null;
    var minutes = (now - today) / 6e4;
    var next = minutes > 180 ? sunsetOn(day[0], day[1], day[2] + 1, spot.lat, spot.lon) : null;
    return { minutes: minutes, sunset: next || today, upcoming: minutes < -60 || !!next };
  }

  function mix(a, b, t) {
    return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); });
  }

  function rgb(c) { return 'rgb(' + c.join(',') + ')'; }

  // p runs from -1 (an hour before) through 0 (sunset) to 1 (45 minutes after).
  function paint(p) {
    var a = p <= 0 ? KEYS[0] : KEYS[1];
    var b = p <= 0 ? KEYS[1] : KEYS[2];
    var t = p <= 0 ? p + 1 : p;
    var style = scene.style;
    ['top', 'mid', 'low', 'sun', 'glow', 'seaTop', 'seaLow', 'sand', 'sandLow'].forEach(function (key) {
      style.setProperty('--sky-' + key, rgb(mix(a[key], b[key], t)));
    });
    // Sun centre in sun-radii above the horizon: 4 an hour before, 0 at sunset, below after.
    style.setProperty('--sun-lift', (p <= 0 ? -4 * p : -2.6 * Math.min(p / 0.35, 1)).toFixed(3));
    style.setProperty('--glare', Math.max(0, Math.min(1, 1 - p / 0.3)).toFixed(3));
    document.body.classList.toggle('sun-dusk', p > 0.35);
  }

  function formatTime(d) {
    return d.toLocaleTimeString('en-US', { timeZone: spot.tz, hour: 'numeric', minute: '2-digit' }).toLowerCase();
  }

  function formatWait(ms) {
    var minutes = Math.round(ms / 6e4);
    if (minutes < 60) return 'in ' + minutes + 'm';
    return 'in ' + Math.round(minutes / 60) + 'h';
  }

  function update() {
    var now = new Date();
    var clock = sunClock(now);
    var minutes = forced !== null ? forced : (clock ? clock.minutes : 0);
    var p = minutes < 0 ? Math.max(-1, minutes / 60) : Math.min(1, minutes / 45);
    paint(p);
    var where = 'where ' + spot.label + ' is';
    if (!clock) {
      caption.textContent = 'no sunset ' + where + ' today';
    } else if (clock.upcoming && forced === null) {
      caption.textContent = 'next sunset ' + where + ': ' + formatWait(clock.sunset - now) + ' (' + formatTime(clock.sunset) + ' their time)';
    } else {
      caption.textContent = 'sunset ' + where + ': ' + formatTime(clock.sunset) + ' their time';
    }
  }

  function build() {
    scene = document.createElement('div');
    scene.id = 'sunset-scene';
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML =
      '<div class="sunset-sky"></div>' +
      '<div class="sunset-sun"></div>' +
      '<div class="sunset-sea"><div class="sunset-waves"></div><div class="sunset-glare"></div></div>' +
      '<svg class="sunset-sand" viewBox="0 0 1000 200" preserveAspectRatio="none">' +
      '<path class="sunset-sand__wet" d="M0 120 C180 96 330 70 520 66 C700 62 860 40 1000 18 L1000 200 L0 200 Z"/>' +
      '<path class="sunset-sand__dry" d="M0 138 C200 116 360 92 540 88 C720 84 870 64 1000 44 L1000 200 L0 200 Z"/>' +
      '<path class="sunset-foam" d="M0 121 C180 97 330 71 520 67 C700 63 860 41 1000 19"/>' +
      '</svg>';
    document.body.insertBefore(scene, document.body.firstChild);
    caption = document.createElement('p');
    caption.className = 'sunset-caption';
    caption.setAttribute('role', 'status');
    (document.querySelector('.profile-section') || document.body).appendChild(caption);
  }

  function sync(mode) {
    if (mode !== 'sunset') {
      if (timer) { clearInterval(timer); timer = null; }
      document.body.classList.remove('sun-dusk');
      return;
    }
    if (!spot) spot = readSpot() || { lat: 37.77, lon: -122.42, tz: 'America/Los_Angeles', label: 'Swapnil' };
    if (!scene) build();
    update();
    if (!timer) timer = setInterval(update, 60000);
  }

  document.addEventListener('modechange', function (e) {
    sync(e.detail && e.detail.mode);
  });

  window.sunsetDebug = { at: function (minutes) { forced = minutes; if (scene) update(); } };
})();
