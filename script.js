document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const body = document.body;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ===== Modo claro / oscuro ===== */
  const toggle = document.getElementById('themeToggle');
  function setMode(mode, save) {
    const dark = mode === 'dark';
    root.setAttribute('data-bs-theme', mode);
    toggle.querySelector('i').className = dark ? 'fas fa-sun' : 'fas fa-moon';
    toggle.querySelector('span').textContent = dark ? 'Claro' : 'Oscuro';
    toggle.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    if (save) store.set('gx-mode', mode);
  }
  setMode(root.getAttribute('data-bs-theme') || 'light', false);
  toggle.addEventListener('click', () =>
    setMode(root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark', true));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!store.get('gx-mode')) setMode(e.matches ? 'dark' : 'light', false);
  });

  /* ===== Color de acento ===== */
  const dots = [...document.querySelectorAll('.gx-color-dot')];
  function setAccent(a) {
    body.dataset.gxTheme = a;
    dots.forEach(d => d.classList.toggle('active', d.dataset.theme === a));
    store.set('gx-accent', a);
  }
  dots.forEach(d => d.addEventListener('click', () => setAccent(d.dataset.theme)));
  setAccent(store.get('gx-accent') || 'crimson');

  /* ===== Filtro de proyectos ===== */
  const items = [...document.querySelectorAll('.project-item')];
  const filterBtns = [...document.querySelectorAll('.gx-filter-btn')];
  function filter(f) {
    items.forEach(i => i.classList.toggle('d-none', f !== 'all' && i.dataset.category !== f));
    filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === f));
  }
  document.querySelectorAll('[data-filter]').forEach(el =>
    el.addEventListener('click', () => filter(el.dataset.filter)));
  document.querySelectorAll('.skill-box').forEach(box =>
    box.addEventListener('click', () => {
      filter(box.dataset.skill);
      document.getElementById('proyectos').scrollIntoView({ behavior: 'smooth' });
    }));

  /* ===== Enlaces del menú desplegable: cerrar y bajar a la sección ===== */
  const drawerEl = document.getElementById('gxLeftDrawer');
  drawerEl.querySelectorAll('a[href^="#"]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      drawerEl.addEventListener('hidden.bs.offcanvas',
        () => target && target.scrollIntoView({ behavior: 'smooth' }), { once: true });
      bootstrap.Offcanvas.getOrCreateInstance(drawerEl).hide();
    }));

  /* ===== Modal de demos ===== */
  const demos = {
    'Sistema de Gestión Estudiantil': ['C# · Windows Forms · SQLite', 'Registro de estudiantes, asistencia diaria, calificaciones y reportes académicos.'],
    'Motor Relacional de Inventario': ['MySQL · SQL Queries · Diagrama ER', 'Tablas normalizadas (hasta 3FN) para equipos, préstamos de laboratorio y mantenimiento.'],
    'Dashboard Financiero & KPIs': ['Excel avanzado · Macros · KPIs', 'Tablas dinámicas, validación de datos y macros para proyectar métricas.']
  };
  const modal = new bootstrap.Modal(document.getElementById('gxLogicModal'));
  document.querySelectorAll('.interactive-demo-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      const name = btn.dataset.project;
      const [stack, desc] = demos[name] || ['', ''];
      const box = document.getElementById('gxModalBodyContent');
      box.innerHTML = '';
      const h = document.createElement('h6'); h.className = 'fw-bold'; h.textContent = name;
      const s = document.createElement('p'); s.className = 'gx-accent small fw-semibold mb-2'; s.textContent = stack;
      const p = document.createElement('p'); p.className = 'mb-0'; p.textContent = desc;
      box.append(h, s, p);
      modal.show();
    }));

  /* ===== Formulario de contacto ===== */
  const form = document.getElementById('contactForm');
  const alertBox = document.getElementById('formAlert');
  form.addEventListener('submit', e => {
    e.preventDefault();
    alertBox.classList.remove('d-none');
    form.reset();
    setTimeout(() => alertBox.classList.add('d-none'), 6000);
  });

  /* ===== Foto de perfil ===== */
  const img = document.getElementById('profileImagePreview');
  const fallback = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="100%" height="100%" fill="#444"/><text x="50%" y="50%" fill="#fff" font-size="64" text-anchor="middle" font-family="sans-serif">WF</text></svg>');
  img.addEventListener('error', () => { img.src = fallback; }, { once: true });
  document.getElementById('uploadPhotoInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { img.src = reader.result; };
    reader.readAsDataURL(file);
  });

  /* ===== Enlace activo en la barra lateral ===== */
  const links = [...document.querySelectorAll('.gx-side-link')];
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting)
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => io.observe(s));
});
