// Jiya Jain - portfolio behaviour
const $ = (id) => document.getElementById(id);
const root = document.documentElement;

// ---------- Theme ----------
const store = {
  get() { try { return localStorage.getItem('theme'); } catch { return null; } },
  set(v) { try { localStorage.setItem('theme', v); } catch { /* storage unavailable */ } },
};
function setTheme(theme) {
  root.setAttribute('data-theme', theme);
  for (const icon of [$('themeIcon'), $('themeIconMobile')]) {
    icon.classList.toggle('fa-sun', theme === 'dark');
    icon.classList.toggle('fa-moon', theme !== 'dark');
  }
}
setTheme(store.get() || 'light');
function toggleTheme() {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  setTheme(next);
  store.set(next);
}
$('themeToggle').addEventListener('click', toggleTheme);
$('themeToggleMobile').addEventListener('click', toggleTheme);

// ---------- Mobile menu ----------
const menu = $('mobileMenu');
const menuIcon = $('mobileMenuBtn').querySelector('i');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuIcon.classList.toggle('fa-times', open);
  menuIcon.classList.toggle('fa-bars', !open);
}
$('mobileMenuBtn').addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

// ---------- Smooth anchor scrolling (leaves room for the fixed navbar) ----------
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
  });
});

// ---------- Typing effect ----------
const roles = ['Associate Data Scientist', 'Databricks Data Engineer', 'AI/ML Engineer', 'Generative AI Developer'];
let role = 0;
let shown = 0;
let deleting = false;
function type() {
  const text = roles[role];
  shown += deleting ? -1 : 1;
  $('typedText').textContent = text.slice(0, shown);
  let wait = deleting ? 40 : 90;
  if (!deleting && shown === text.length) {
    deleting = true;
    wait = 2000;
  } else if (deleting && shown === 0) {
    deleting = false;
    role = (role + 1) % roles.length;
    wait = 400;
  }
  setTimeout(type, wait);
}
setTimeout(type, 800);

// ---------- Scroll state: navbar shadow, active link, back-to-top ----------
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links .nav-link');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  $('navbar').classList.toggle('scrolled', y > 50);
  $('scrollTopBtn').classList.toggle('visible', y > 500);
  for (const s of sections) {
    const top = s.offsetTop - 120;
    if (y >= top && y < top + s.offsetHeight) {
      navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${s.id}`));
    }
  }
}, { passive: true });
$('scrollTopBtn').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ---------- Reveal on scroll ----------
const reveal = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) e.target.classList.add('visible');
}, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });
document.querySelectorAll('.fade-in-up').forEach((el) => reveal.observe(el));

// ---------- Count-up numbers ----------
function countUp(el) {
  const target = Number(el.dataset.target);
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(Math.max(now - start, 0) / 1500, 1);
    el.textContent = Math.floor((1 - (1 - t) ** 3) * target);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const counter = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    counter.unobserve(e.target);
    countUp(e.target);
  }
}, { threshold: 0.5 });
document.querySelectorAll('.count').forEach((el) => counter.observe(el));

// ---------- Resume + certificate modals ----------
function setModal(modal, open) {
  modal.classList.toggle('active', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
$('resumeBtn').addEventListener('click', () => setModal($('resumeModal'), true));
$('resumeBtnMobile').addEventListener('click', () => setModal($('resumeModal'), true));
document.querySelectorAll('.modal-overlay').forEach((modal) => {
  modal.querySelector('.modal-close').addEventListener('click', () => setModal(modal, false));
  modal.addEventListener('click', (e) => { if (e.target === modal) setModal(modal, false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) setModal(modal, false);
  });
});

// Each certificate has a PDF and a JPG of the same name: the JPG shows here, the PDF opens in a new tab
document.querySelectorAll('.cert-link').forEach((a) => {
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const name = a.textContent.trim();
    $('certTitle').textContent = name;
    $('certImage').src = a.getAttribute('href').replace('.pdf', '.jpg');
    $('certImage').alt = `${name} certificate, Jiya Jain`;
    $('certOpen').href = a.href;
    setModal($('certModal'), true);
  });
});

// ---------- Contact form (delivered to Jiya's inbox by FormSubmit) ----------
const form = $('contactForm');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');
  const label = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;
  try {
    const data = new FormData(form);
    data.append('_subject', `Portfolio: ${data.get('subject')}`);
    const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    const reply = await res.json();
    if (!res.ok || String(reply.success) !== 'true') throw new Error(reply.message || 'Not sent');
    btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
    btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
    btn.style.boxShadow = '0 4px 15px rgba(34,197,94,0.3)';
    form.reset();
  } catch {
    btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error. Try again?';
    btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
  }
  setTimeout(() => {
    btn.innerHTML = label;
    btn.style.background = '';
    btn.style.boxShadow = '';
    btn.disabled = false;
  }, 4000);
});

// ---------- Particle network ----------
const canvas = $('particlesCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let frame;
function initParticles() {
  cancelAnimationFrame(frame);
  const w = canvas.width = window.innerWidth;
  const h = canvas.height = window.innerHeight;
  const small = w < 480;
  const speed = small ? 0.3 : 0.6;
  const count = small ? 30 : Math.min(Math.floor(w * 0.08), 120);
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * speed,
    vy: (Math.random() - 0.5) * speed,
    r: small ? Math.random() * 2 + 1 : Math.random() * 3 + 1.5,
    alpha: Math.random() * 0.6 + 0.3,
    rgb: Math.random() > 0.5 ? '139, 92, 246' : '99, 102, 241',
  }));
  draw();
}
const wrap = (v, max) => (v < 0 ? max : v > max ? 0 : v);
function draw() {
  const { width: w, height: h } = canvas;
  const dim = root.getAttribute('data-theme') === 'dark' ? 1 : 0.7;
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 0.5;
  particles.forEach((p, i) => {
    p.x = wrap(p.x + p.vx, w);
    p.y = wrap(p.y + p.vy, h);
    const a = p.alpha * dim;
    ctx.fillStyle = `rgba(${p.rgb}, ${a})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${p.rgb}, ${a * 0.2})`;
    for (const q of particles.slice(i + 1)) {
      if (Math.hypot(p.x - q.x, p.y - q.y) >= 150) continue;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
  });
  frame = requestAnimationFrame(draw);
}
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(initParticles, 200);
});
initParticles();
