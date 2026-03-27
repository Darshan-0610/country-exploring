/* ─ Country Explorer · main.js ─────────────────────────────────────────────
   Three.js rotating Earth with geolocation targeting
   + 3D card tilt, population bar, stagger observer, keyboard shortcut
─────────────────────────────────────────────────────────────────────────── */

// ── Earth ──────────────────────────────────────────────────────────────────
(function initEarth() {
  const canvas = document.getElementById('earth-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const W = window.innerWidth, H = window.innerHeight;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
  camera.position.set(0, 0, 3.2);

  // ── Build Earth texture on canvas ────────────────────────────────────────
  const TC = 1024, TR = 512;
  const tc  = document.createElement('canvas');
  tc.width  = TC; tc.height = TR;
  const ctx = tc.getContext('2d');

  // ocean
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, TR);
  oceanGrad.addColorStop(0,   '#0B1E3A');
  oceanGrad.addColorStop(0.5, '#0D2545');
  oceanGrad.addColorStop(1,   '#091628');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, TC, TR);

  // continent helper: convert [lon,lat] → canvas pixel
  const px = (lon, lat) => [(lon + 180) / 360 * TC, (90 - lat) / 180 * TR];

  function continent(pts, fill) {
    ctx.beginPath();
    const [sx, sy] = px(...pts[0]);
    ctx.moveTo(sx, sy);
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = px(...pts[i]);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  const landDark  = '#2A4A1E';
  const landMid   = '#2F5422';
  const landLight = '#3A6428';
  const desert    = '#7A5C28';

  // North America
  continent([[-168,72],[-140,72],[-95,75],[-85,70],[-65,65],[-52,47],[-53,43],[-62,44],[-70,41],[-75,35],[-80,25],[-87,15],[-92,15],[-104,18],[-117,22],[-118,32],[-120,38],[-125,48],[-130,54],[-140,58],[-155,60],[-165,65],[-168,70]], landDark);
  // Greenland
  continent([[-75,76],[-30,83],[-18,77],[-20,70],[-45,60],[-65,63],[-75,70]], '#3A5A3A');
  // South America
  continent([[-80,12],[-75,10],[-65,0],[-50,-5],[-35,-7],[-35,-25],[-52,-35],[-65,-55],[-75,-50],[-80,-40],[-82,-20],[-80,-2],[-80,12]], landMid);
  // Europe
  continent([[-10,36],[10,36],[28,38],[36,42],[34,48],[28,56],[20,63],[12,68],[2,65],[-5,58],[-8,48],[-10,40]], landDark);
  // Scandinavia
  continent([[4,58],[8,58],[30,70],[28,72],[18,72],[4,64]], landDark);
  // Africa
  continent([[-18,16],[0,16],[12,24],[37,22],[42,12],[42,2],[38,-8],[34,-20],[28,-35],[18,-35],[14,-18],[8,-5],[2,4],[-18,14]], desert);
  ctx.fillStyle = landMid;
  ctx.fillRect(...px(25,-35).concat([20,30]));  // southern africa hint
  // Eurasia (Asia block)
  continent([[26,42],[36,42],[50,36],[58,22],[65,22],[74,16],[80,10],[80,20],[85,28],[90,24],[100,20],[104,2],[110,2],[120,14],[130,32],[135,46],[140,52],[130,60],[110,70],[90,76],[60,72],[40,70],[30,64],[26,56]], landLight);
  // Indian subcontinent
  continent([[62,24],[68,24],[72,18],[78,8],[80,9],[86,20],[88,26],[80,28],[74,28],[68,24]], '#3A5C20');
  // Japan
  continent([[130,32],[132,34],[132,42],[130,44],[128,40],[130,36]], landDark);
  // Southeast Asia
  continent([[96,28],[104,20],[108,14],[110,2],[116,0],[120,4],[116,10],[108,16],[100,14],[96,18]], landDark);
  // Australia
  continent([[114,-22],[122,-18],[130,-12],[138,-16],[148,-16],[152,-24],[152,-38],[138,-40],[125,-36],[114,-30]], desert);
  // New Zealand rough
  continent([[170,-36],[172,-34],[174,-40],[168,-46],[170,-42]], landDark);

  // clouds (white blobs)
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#FFFFFF';
  [[200, 60, 120, 30], [400, 100, 160, 25], [600, 200, 100, 22], [300, 350, 140, 28], [700, 420, 90, 20]].forEach(([x, y, w, h]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // polar ice caps
  const northPole = ctx.createLinearGradient(0, 0, 0, TR * 0.12);
  northPole.addColorStop(0, 'rgba(230,245,255,0.9)');
  northPole.addColorStop(1, 'rgba(200,230,255,0)');
  ctx.fillStyle = northPole;
  ctx.fillRect(0, 0, TC, TR * 0.12);

  const southPole = ctx.createLinearGradient(0, TR * 0.88, 0, TR);
  southPole.addColorStop(0, 'rgba(200,230,255,0)');
  southPole.addColorStop(1, 'rgba(230,245,255,0.85)');
  ctx.fillStyle = southPole;
  ctx.fillRect(0, TR * 0.88, TC, TR * 0.12);

  const earthTex = new THREE.CanvasTexture(tc);

  // ── Sphere ────────────────────────────────────────────────────────────────
  const earthGeo = new THREE.SphereGeometry(1, 64, 64);
  const earthMat = new THREE.MeshPhongMaterial({
    map: earthTex,
    specular: new THREE.Color(0x1a3a5a),
    shininess: 18,
  });
  const earth = new THREE.Mesh(earthGeo, earthMat);
  earth.rotation.x = 0.18; // slight tilt
  scene.add(earth);

  // ── Atmosphere glow ───────────────────────────────────────────────────────
  const atmoGeo = new THREE.SphereGeometry(1.035, 64, 64);
  const atmoMat = new THREE.MeshPhongMaterial({
    color: 0x2B7EC8,
    transparent: true,
    opacity: 0.08,
    side: THREE.FrontSide,
  });
  scene.add(new THREE.Mesh(atmoGeo, atmoMat));

  // thin outer rim
  const rimGeo = new THREE.SphereGeometry(1.06, 64, 64);
  const rimMat = new THREE.MeshPhongMaterial({
    color: 0x5BA8E5,
    transparent: true,
    opacity: 0.04,
    side: THREE.FrontSide,
  });
  scene.add(new THREE.Mesh(rimGeo, rimMat));

  // ── Lighting ──────────────────────────────────────────────────────────────
  const sunLight = new THREE.DirectionalLight(0xFFF4E0, 1.8);
  sunLight.position.set(5, 3, 5);
  scene.add(sunLight);
  scene.add(new THREE.AmbientLight(0x1a1028, 0.6));

  // ── User location marker ──────────────────────────────────────────────────
  let userMarker = null;

  function addUserMarker(lat, lon) {
    const phi   = (90 - lat) * Math.PI / 180;
    const theta = (lon + 180) * Math.PI / 180;
    const r = 1.025;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);

    const markerGeo = new THREE.SphereGeometry(0.018, 12, 12);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xE8A045 });
    userMarker = new THREE.Mesh(markerGeo, markerMat);
    userMarker.position.set(x, y, z);
    earth.add(userMarker);

    // pulsing ring
    const ringGeo = new THREE.RingGeometry(0.028, 0.038, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xE8A045, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(x, y, z);
    ring.lookAt(new THREE.Vector3(x * 2, y * 2, z * 2));
    earth.add(ring);

    // tween earth rotation to face user
    const targetLon = -lon;
    const currentY  = earth.rotation.y;
    const diff = ((targetLon * Math.PI / 180) - currentY + Math.PI) % (2 * Math.PI) - Math.PI;
    earth.rotation.y = currentY + diff;
  }

  // ── Geolocation ───────────────────────────────────────────────────────────
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => addUserMarker(coords.latitude, coords.longitude),
      () => {} // silent fail
    );
  }

  // ── Position Earth to the right side ─────────────────────────────────────
  earth.position.x = 1.2;
  earth.position.y = -0.1;

  // ── Resize ────────────────────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    earth.position.x = w < 768 ? 0 : 1.2;
  });

  if (window.innerWidth < 768) earth.position.x = 0;

  // ── Render loop ───────────────────────────────────────────────────────────
  let frame = 0;
  (function animate() {
    requestAnimationFrame(animate);
    frame++;
    earth.rotation.y += 0.0012;
    if (userMarker) {
      const scale = 1 + 0.3 * Math.sin(frame * 0.05);
      userMarker.scale.set(scale, scale, scale);
    }
    renderer.render(scene, camera);
  })();
})();

// ── 3D card tilt ──────────────────────────────────────────────────────────
document.querySelectorAll('.card-outer').forEach((wrap) => {
  const card = wrap.querySelector('.c-card');
  if (!card) return;
  wrap.addEventListener('mousemove', (e) => {
    const r  = wrap.getBoundingClientRect();
    const cx = r.width / 2, cy = r.height / 2;
    const rotX = ((e.clientY - r.top  - cy) / cy) * -7;
    const rotY = ((e.clientX - r.left - cx) / cx) *  7;
    card.style.transform = `translateY(-7px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });
  wrap.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

// ── Population bar ────────────────────────────────────────────────────────
const popBar = document.querySelector('.pop-bar-fg');
if (popBar) {
  const pct = parseFloat(popBar.dataset.pct) || 0;
  const display = Math.max(0.4, Math.min(pct * 500, 100));
  setTimeout(() => { popBar.style.width = display + '%'; }, 250);
}

// ── Search keyboard shortcut ( / ) ────────────────────────────────────────
const searchInput = document.querySelector('.search-shell input');
if (searchInput) {
  if (window.innerWidth > 768) searchInput.focus();
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchInput && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === 'Escape') searchInput.blur();
  });
}

// ── Hint pills ────────────────────────────────────────────────────────────
document.querySelectorAll('.pill[data-fill]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (searchInput) {
      searchInput.value = btn.dataset.fill;
      searchInput.closest('form').submit();
    }
  });
});

// ── Stagger observer ──────────────────────────────────────────────────────
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.style.animationPlayState = 'running';
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.appear > *').forEach((el) => {
  el.style.animationPlayState = 'paused';
  io.observe(el);
});

// ── Panel scroll-reveal ───────────────────────────────────────────────────
const panelObserver = new IntersectionObserver((entries) => {
  entries.forEach((en, i) => {
    if (en.isIntersecting) {
      setTimeout(() => en.target.classList.add('panel-visible'), i * 90);
      panelObserver.unobserve(en.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('.panel, .kpi, .nbr').forEach(el => {
  el.classList.add('panel-hidden');
  panelObserver.observe(el);
});

// ── Animated number counters ──────────────────────────────────────────────
function animateCounter(el) {
  const raw = el.textContent.replace(/,/g, '').trim();
  const num = parseFloat(raw);
  if (isNaN(num) || num < 1000) return;
  const duration = 1400;
  const start = performance.now();
  const startVal = num * 0.02;
  (function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(startVal + (num - startVal) * ease).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = num.toLocaleString();
  })(start);
}

const kpiObserver = new IntersectionObserver((entries) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      animateCounter(en.target);
      kpiObserver.unobserve(en.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.kpi-value, .prow-val.lit').forEach(el => kpiObserver.observe(el));

// ── Cursor glow ───────────────────────────────────────────────────────────
const cursorGlow = document.createElement('div');
cursorGlow.className = 'cursor-glow';
document.body.appendChild(cursorGlow);

let mouseX = -400, mouseY = -400, glowX = -400, glowY = -400;

document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

(function animGlow() {
  glowX += (mouseX - glowX) * 0.1;
  glowY += (mouseY - glowY) * 0.1;
  cursorGlow.style.transform = `translate(${glowX - 200}px, ${glowY - 200}px)`;
  requestAnimationFrame(animGlow);
})();

document.querySelectorAll('a, button, .c-card, .pill, .nbr, .map-cta').forEach(el => {
  el.addEventListener('mouseenter', () => cursorGlow.classList.add('glow-big'));
  el.addEventListener('mouseleave', () => cursorGlow.classList.remove('glow-big'));
});

// ── Page-exit transition ──────────────────────────────────────────────────
document.body.classList.add('page-enter');
requestAnimationFrame(() => setTimeout(() => document.body.classList.add('page-ready'), 10));

document.querySelectorAll('a[href]').forEach(link => {
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;
  link.addEventListener('click', e => {
    e.preventDefault();
    document.body.classList.add('page-exit');
    setTimeout(() => { window.location.href = href; }, 300);
  });
});

// ── Floating ambient particles ────────────────────────────────────────────
(function spawnParticles() {
  const container = document.createElement('div');
  container.className = 'particles-layer';
  document.body.appendChild(container);
  const colors = ['rgba(232,160,69,', 'rgba(123,94,167,', 'rgba(196,73,32,'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 2.5 + 0.8;
    const col = colors[Math.floor(Math.random() * colors.length)];
    const op = (Math.random() * 0.2 + 0.06).toFixed(2);
    p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}vw;background:${col}${op});animation-duration:${Math.random()*16+10}s;animation-delay:${(Math.random()*-20).toFixed(1)}s;`;
    container.appendChild(p);
  }
})();

// ── Panel heading shimmer on hover ────────────────────────────────────────
document.querySelectorAll('.panel-head').forEach(h => {
  h.addEventListener('mouseenter', () => {
    h.classList.add('shimmer-active');
    setTimeout(() => h.classList.remove('shimmer-active'), 700);
  });
});
