/* =========================================================================
   ILLIKO — Composants UI partagés (ui.js)
   ========================================================================= */
(function (global) {
  'use strict';
  const D = global.ILLIKO;

  /* ---------- Logo -------------------------------------------------------- */
  function logoMark(size) {
    size = size || 38;
    return `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs><linearGradient id="ilg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop stop-color="#19bda3"/><stop offset="1" stop-color="#0b8073"/></linearGradient></defs>
      <rect width="48" height="48" rx="14" fill="url(#ilg)"/>
      <path d="M11 25.5 24 14l13 11.5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14.5 24v10.5h19V24" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>
      <path d="M25.6 22.2l-6 8.4h4.2l-1.2 5.2 6.2-8.6h-4.2z" fill="#ff6b5e"/>
    </svg>`;
  }
  function logo(size) {
    return `<span class="logo">${logoMark(size)}<span>ill<span class="brand-k">i</span>ko<small>services à la personne</small></span></span>`;
  }
  function logoWord() {
    return `<span class="logo" style="gap:0"><span>ill<span class="brand-k">i</span>ko</span></span>`;
  }

  /* ---------- Icônes (Lucide-style, stroke) ------------------------------- */
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/>',
    calCheck: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M3 9h18M8 2.5v4M16 2.5v4M9 15l2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.6 1-5.8-4.3-4.1 5.9-.9z"/>',
    heart: '<path d="M12 20.5S3.5 15 3.5 8.9A4.4 4.4 0 0 1 12 6a4.4 4.4 0 0 1 8.5 2.9C20.5 15 12 20.5 12 20.5Z"/>',
    check: '<path d="M4 12.5l5 5 11-11"/>',
    checkC: '<circle cx="12" cy="12" r="9"/><path d="M8 12.2l2.6 2.6L16 9.4"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    chat: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v7A2.5 2.5 0 0 1 17.5 15H9l-4 3.5V15H6.5"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.6 3-6 7-6s7 2.4 7 6"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 19c0-3.2 2.6-5.4 6.5-5.4S15.5 15.8 15.5 19"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6M21.5 19c0-2.6-1.4-4.4-3.8-5"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    bag: '<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 14h2"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    chevR: '<path d="M9 5l7 7-7 7"/>',
    chevL: '<path d="M15 5l-7 7 7 7"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    filter: '<path d="M3 5h18M6 12h12M10 19h4"/>',
    phone: '<path d="M4 5c0 8 7 15 15 15l-1-4-4-1-2 2c-2-1-5-4-6-6l2-2-1-4z"/>',
    send: '<path d="M4 12l16-8-6 16-2.6-6.2z"/><path d="M11.4 13.8 20 4"/>',
    camera: '<path d="M4 8h3l1.5-2h7L18 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/>',
    edit: '<path d="M4 20h4L18 10l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    repeat: '<path d="M4 9a5 5 0 0 1 5-5h9m0 0-3-3m3 3-3 3"/><path d="M20 15a5 5 0 0 1-5 5H6m0 0 3 3m-3-3 3-3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2l1.6 2.6 3-.6.6 3L21 10l-1.8 2.6 1.8 2.4-2.8 2-.6 3-3-.6L12 22l-1.6-2.6-3 .6-.6-3L4 14l1.8-2L4 9.6l2.8-2 .6-3 3 .6z"/>',
    logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 12h11m-3-3 3 3-3 3M9 4v16"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    dl: '<path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14"/>',
    share: '<circle cx="6" cy="12" r="2.4"/><circle cx="17" cy="6" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="M8.2 11 15 7.2M8.2 13l6.8 3.8"/>',
    play: '<path d="M7 4.5 19 12 7 19.5z"/>',
    quote: '<path d="M8 7c-2.5 0-4 2-4 4.5S5.5 16 8 16c1.4 0 1.5-2 .5-2.4C7 13 7 9 9 9zM18 7c-2.5 0-4 2-4 4.5S15.5 16 18 16c1.4 0 1.5-2 .5-2.4C17 13 17 9 19 9z"/>',
    car: '<path d="M5 16l1.4-5A2 2 0 0 1 8.3 9.5h7.4a2 2 0 0 1 1.9 1.5L19 16"/><path d="M4 16h16v3h-2v-2H6v2H4z"/><circle cx="7.5" cy="16.5" r="1"/><circle cx="16.5" cy="16.5" r="1"/>',
    lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 6 3.5 9S14.5 18.5 12 21C9.5 18.5 8.5 15 8.5 12S9.5 5.5 12 3Z"/>',
    medal: '<circle cx="12" cy="14" r="5"/><path d="M12 14v-1m-3-4L7 3h10l-2 6"/><path d="m10.5 13.5 1 1 2-2"/>',
    flame: '<path d="M12 3c1 4 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 .5 1 1.5 1.5 2 1 0-2-1-4-1-6 .8.3 1.6.7 2 0z"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18"/>',
    smoke: '<path d="M3 17h14v3H3zM17 17v3M20 12c1-1 1-3-1-4M17.5 8c1.5-1 1.5-3 0-4"/>',
    euro: '<path d="M17 6.5A6 6 0 1 0 17 18M5 10.5h8M5 13.5h7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8.5h.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    mapPinned: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="13" cy="18" r="2"/>',
    trophy: '<path d="M8 4h8v4a4 4 0 0 1-8 0z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M10 12.5V15h4v-2.5M8 20h8M10 20l.5-2.5h3L14 20"/>',
    badge: '<path d="M12 3l2.2 1.6 2.7-.3 1 2.5 2.3 1.4-.9 2.6.9 2.6-2.3 1.4-1 2.5-2.7-.3L12 21l-2.2-1.6-2.7.3-1-2.5-2.3-1.4.9-2.6-.9-2.6 2.3-1.4 1-2.5 2.7.3z"/><path d="M9 12l2 2 4-4"/>',
    clockFast: '<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 1M9 3h6"/>'
  };
  function icon(name, cls, sw) {
    return `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:1em;height:1em">${P[name] || ''}</svg>`;
  }
  function svcIcon(key) {
    const s = D.svc(key);
    const path = (D.ICON && D.ICON[s && s.icon]) || '';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  /* ---------- Étoiles / rating ------------------------------------------- */
  function stars(r) {
    let h = '<span class="stars">';
    for (let i = 1; i <= 5; i++) h += `<svg viewBox="0 0 24 24" fill="${i <= Math.round(r) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6">${P.star}</svg>`;
    return h + '</span>';
  }
  function ratingInline(r, c) {
    return `<span class="rating"><svg viewBox="0 0 24 24" fill="currentColor">${P.star}</svg><span class="num">${r.toFixed(1)}</span>${c != null ? `<span class="count">(${c})</span>` : ''}</span>`;
  }

  /* ---------- Avatar ------------------------------------------------------ */
  function av(g, n, size, ring) {
    const img = `<img class="avatar" width="${size}" height="${size}" style="width:${size}px;height:${size}px" src="${D.avatar(g, n)}" alt="" loading="lazy">`;
    return ring ? `<span class="avatar-ring" style="display:inline-block">${img}</span>` : img;
  }

  /* ---------- Bloc prix (avec crédit d'impôt) ---------------------------- */
  function priceBlock(gross, credit, unit) {
    const n = D.net(gross, credit);
    if (credit === false) return `<span class="price"><span class="net">${D.eur(gross)}</span>${unit ? `<span class="unit">${unit}</span>` : ''}</span>`;
    return `<span class="price"><span class="net">${D.eur(n)}</span><span class="gross">${D.eur(gross)}</span>${unit ? `<span class="unit">${unit}</span>` : ''}</span>`;
  }
  function creditPill(sm) {
    return `<span class="credit-pill">${icon('euro')} −50 % crédit d'impôt</span>`;
  }

  /* ---------- Toast ------------------------------------------------------- */
  function toast(msg, type) {
    let c = document.getElementById('toasts');
    if (!c) { c = document.createElement('div'); c.id = 'toasts'; document.body.appendChild(c); }
    const t = document.createElement('div');
    t.className = 'toast ' + (type === 'ok' ? 'ok' : '');
    t.innerHTML = (type === 'ok' ? icon('checkC') : icon('info')) + '<span>' + msg + '</span>';
    c.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; t.style.transition = '.3s'; setTimeout(() => t.remove(), 320); }, 2600);
  }

  /* ---------- Modal / sheet ---------------------------------------------- */
  let curOverlay = null;
  function modal(inner, opts) {
    opts = opts || {};
    closeModal();
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${inner}</div>`;
    ov.addEventListener('click', e => { if (e.target === ov) closeModal(); });
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    curOverlay = ov;
    ov.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeModal));
    return ov;
  }
  function closeModal() {
    if (curOverlay) { curOverlay.remove(); curOverlay = null; document.body.style.overflow = ''; }
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* ---------- QR code (lib vendored: global QRCode) ---------------------- */
  function qr(el, text, size, dark) {
    if (!global.QRCode) { el.innerHTML = '<div class="muted small">QR indisponible</div>'; return; }
    el.innerHTML = '';
    new global.QRCode(el, { text: text, width: size || 168, height: size || 168, colorDark: dark || '#12263a', colorLight: '#ffffff', correctLevel: global.QRCode.CorrectLevel.M });
    return el;
  }
  function qrDataURL(el) { const c = el.querySelector('canvas'); return c ? c.toDataURL('image/png') : null; }

  /* ---------- Notifications (panneau partagé) ---------------------------- */
  function notifUnread(key) { return (D.Store.get(key, []) || []).filter(n => !n.read).length; }
  function openNotifs(key) {
    const list = D.Store.get(key, []);
    modal(`<div class="sheet-head"><b>Notifications</b><button class="x-btn" data-close>${icon('x')}</button></div>
      <div class="sheet-body" style="padding-top:8px">${list.length ? list.map(n => `<div class="flex gap-12" style="align-items:flex-start;padding:12px 8px;border-radius:12px;margin:2px -4px;${n.read ? '' : 'background:var(--teal-50)'}">
        <span style="width:38px;height:38px;border-radius:11px;background:${n.read ? 'var(--bg-2)' : '#fff'};display:flex;align-items:center;justify-content:center;color:var(--teal-700);flex:0 0 auto">${icon(n.icon || 'bell')}</span>
        <div style="flex:1;min-width:0"><b class="small">${esc(n.title)}</b><div class="tiny muted">${esc(n.text)}</div><div class="tiny" style="color:var(--faint);margin-top:2px">${esc(n.when)}</div></div>
        ${n.read ? '' : '<span style="width:8px;height:8px;border-radius:50%;background:var(--coral-500);flex:0 0 auto;margin-top:14px"></span>'}
      </div>`).join('') : '<div class="empty">' + icon('bell') + '<h3>Aucune notification</h3><p>Vous êtes à jour !</p></div>'}</div>`);
    list.forEach(n => n.read = true); D.Store.set(key, list);
  }
  function bellButton(el, key, onAfter) {
    const paint = () => { const n = notifUnread(key); el.innerHTML = icon('bell') + (n ? `<span class="tab-badge" style="top:2px;right:2px">${n}</span>` : ''); };
    el.style.position = 'relative';
    el.onclick = () => { openNotifs(key); const iv = setInterval(() => { if (!document.querySelector('.overlay')) { clearInterval(iv); paint(); onAfter && onAfter(); } }, 300); };
    paint();
  }

  /* ---------- Confetti (succès réservation) ------------------------------ */
  function confetti() {
    const cols = ['#16b39b', '#ff6b5e', '#f6a609', '#0e9e8a', '#5fd0be'];
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:200;overflow:hidden';
    for (let i = 0; i < 80; i++) {
      const p = document.createElement('i');
      const x = Math.random() * 100, d = 2 + Math.random() * 2, delay = Math.random();
      p.style.cssText = `position:absolute;top:-12px;left:${x}vw;width:9px;height:14px;background:${cols[i % 5]};opacity:.95;border-radius:2px;transform:rotate(${Math.random() * 360}deg);animation:cf ${d}s ${delay}s ease-in forwards`;
      box.appendChild(p);
    }
    if (!document.getElementById('cfk')) {
      const st = document.createElement('style'); st.id = 'cfk';
      st.textContent = '@keyframes cf{to{transform:translateY(105vh) rotate(720deg);opacity:0}}';
      document.head.appendChild(st);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4200);
  }

  /* ---------- Divers ------------------------------------------------------ */
  function esc(s) { return (s == null ? '' : String(s)).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function money(n) { return D.eur(n); }
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.from((r || document).querySelectorAll(s)); }

  /* ---------- Fallback images (jamais d'image cassée) --------------------- */
  const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c6ece5"/><stop offset="1" stop-color="#5fd0be"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><path d="M160 170l40-34 40 34M172 165v34h56v-34" stroke="#0b8073" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/></svg>');
  document.addEventListener('error', function (e) {
    const t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.fb) { t.dataset.fb = '1'; t.src = FALLBACK; }
  }, true);

  global.UI = { logo, logoMark, logoWord, icon, svcIcon, stars, ratingInline, av, priceBlock, creditPill, toast, modal, closeModal, qr, qrDataURL, confetti, esc, money, qs, qsa, P, notifUnread, openNotifs, bellButton };
})(window);
