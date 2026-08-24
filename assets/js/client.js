/* =========================================================================
   ILLIKO — Espace client (demandeur)  ·  client.js
   ========================================================================= */
(function () {
  'use strict';
  const D = window.ILLIKO, U = window.UI, $ = U.qs, $$ = U.qsa;
  const app = $('#app');

  let profile = D.Store.get('clientProfile');
  const state = {
    view: 'explore',
    filters: { service: '', q: '', sort: 'reco', date: '', slot: '', onlyAvail: false, maxNet: 0, minRating: 0, hood: '', options: [] },
    booking: null
  };
  const isoDay = d => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const activeFilterCount = () => { const f = state.filters; return (f.maxNet ? 1 : 0) + (f.minRating ? 1 : 0) + (f.hood ? 1 : 0) + f.options.length; };

  /* ---------- Navigation ---------- */
  const TABS = [
    ['explore', 'Explorer', 'search'],
    ['reservations', 'Réservations', 'calendar'],
    ['messages', 'Messages', 'chat'],
    ['favorites', 'Favoris', 'heart'],
    ['profile', 'Profil', 'user']
  ];
  function unread() { return (D.Store.get('threads', []) || []).reduce((s, t) => s + (t.unread || 0), 0); }
  function renderNav() {
    const u = unread();
    const item = (t, isTab) => {
      const active = state.view === t[0] || (state.view === 'provider' && t[0] === 'explore') ? 'active' : '';
      const badge = t[0] === 'messages' && u ? `<span class="tab-badge">${u}</span>` : '';
      return `<a class="${active}" data-go="${t[0]}">${U.icon(t[2])}<span>${t[1]}</span>${badge}</a>`;
    };
    $('#tabbar').innerHTML = TABS.map(t => item(t, true)).join('');
    $('#topnav').innerHTML = TABS.map(t => `<a class="${state.view === t[0] || (state.view === 'provider' && t[0] === 'explore') ? 'active' : ''}" data-go="${t[0]}">${t[1]}</a>`).join('');
    $$('[data-go]').forEach(a => a.onclick = () => go(a.dataset.go));
  }
  function go(view, arg) {
    state.view = view; state.arg = arg;
    renderNav();
    window.scrollTo(0, 0);
    ({ explore: vExplore, reservations: vReservations, messages: vMessages, favorites: vFavorites, profile: vProfile, provider: vProvider }[view] || vExplore)(arg);
  }

  /* ---------- Appbar ---------- */
  $('#brand').innerHTML = U.logo();
  $('#btnLoc').innerHTML = U.icon('pin');
  $('#btnLoc').onclick = () => U.toast('Zone : Bordeaux et alentours');
  U.bellButton($('#btnBell'), 'clientNotifs');
  function paintProfileBtn() { $('#btnProfile').innerHTML = U.av(profile.g, profile.av, 38); $('#btnProfile').onclick = () => go('profile'); }
  paintProfileBtn();

  /* ============ EXPLORE ============ */
  // Contexte de disponibilité (date + moment) actif dès qu'une date ou un moment est choisi
  function availCtx() { const f = state.filters; return { active: !!(f.date || f.slot), date: f.date || isoDay(new Date()), slot: f.slot }; }
  function provAvailable(p) { const c = availCtx(); return c.active ? D.isAvail(p, c.date, c.slot) : null; }
  function availBadge(p) {
    const avail = provAvailable(p); if (avail === null) return '';
    const c = availCtx();
    const when = (state.filters.date ? D.fmtDate(c.date) : "aujourd'hui") + (c.slot ? ' · ' + D.period(c.slot).label.toLowerCase() : '');
    return avail
      ? `<span class="badge badge-ok" style="background:#e7f6ee;color:var(--ok)">${U.icon('checkC')} Dispo ${when}</span>`
      : `<span class="badge" style="background:#f0f2f4;color:var(--faint)">${U.icon('clock')} Indispo ce créneau</span>`;
  }

  function providerCard(p) {
    const favs = D.Store.get('favorites', []);
    const on = favs.includes(p.id);
    const sk = state.filters.service && p.services.includes(state.filters.service) ? state.filters.service : p.services[0];
    const s = D.svc(sk);
    const avail = provAvailable(p);
    return `<article class="pcard" data-pid="${p.id}" style="${avail === false ? 'opacity:.62' : ''}">
      <div class="ph">
        <img src="${D.IMG.u(p.cover, 640, 420)}" alt="${s.label}">
        <div class="tags">${availBadge(p) || (p.star ? '<span class="badge badge-amber">★ Top intervenant</span>' : '')}${p.agree ? '<span class="badge badge-teal">Agréé SAP</span>' : ''}</div>
        <button class="fav ${on ? 'on' : ''}" data-fav="${p.id}" aria-label="Favori">${U.icon('heart')}</button>
        ${U.av(p.g, p.av, 52)}
      </div>
      <div class="pb">
        <div class="between"><span class="pname">${p.first} ${p.last} ${p.verified ? U.icon('badge', 'v') : ''}</span>${U.ratingInline(p.rating, p.reviews)}</div>
        <div class="meta">${U.icon('pin')} ${p.hood} · ${p.dist.toFixed(1)} km ${U.icon('clockFast')} répond en ${p.resp}</div>
        <div class="svc-list">${p.services.slice(0, 3).map(k => `<span class="badge">${D.svc(k).short}</span>`).join('')}</div>
        <div class="foot">
          <div>${U.priceBlock(s.rate, s.credit, '/ h')}${s.credit ? '<div class="tiny" style="color:var(--coral-600);font-weight:700">crédit d\'impôt déduit</div>' : ''}</div>
          <span class="btn btn-outline btn-sm">Voir le profil</span>
        </div>
      </div>
    </article>`;
  }

  function vExplore() {
    const f = state.filters;
    const list = filtered();
    const ctx = availCtx();
    const reco = D.PROVIDERS.filter(p => p.star).slice(0, 6);
    const nAdv = activeFilterCount();
    const svcChips = D.SERVICES.map(s =>
      `<button class="chip ${f.service === s.key ? 'active' : ''}" data-svc="${s.key}"><span style="display:inline-flex;width:16px;height:16px">${U.svcIcon(s.key)}</span>${s.short}</button>`).join('');
    const anyFilter = ctx.active || f.onlyAvail || nAdv || f.service || f.q;
    const hdr = ctx.active
      ? `${list.length} intervenant${list.length > 1 ? 's' : ''} ${f.onlyAvail ? 'disponible' + (list.length > 1 ? 's' : '') : ''} ${state.filters.date ? D.fmtDate(ctx.date) : "aujourd'hui"}${ctx.slot ? ' · ' + D.period(ctx.slot).label.toLowerCase() : ''}`
      : `${f.service ? D.svc(f.service).label : 'Tous les intervenants'} · ${list.length}`;

    app.innerHTML = `
      <section class="view">
        <div class="between mb-16" style="align-items:flex-end">
          <div><h1 style="font-size:1.7rem">Bonjour ${profile.first} 👋</h1><p class="muted">Un besoin ? Choisissez une date et un moment : on ne vous montre que les gens disponibles.</p></div>
        </div>

        <div class="searchbar mb-16">
          <div class="fld"><span class="ic">${U.icon('search')}</span><div style="flex:1"><label>Service</label>
            <select id="fService"><option value="">Tous les services</option>${D.SERVICES.map(s => `<option value="${s.key}" ${f.service === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div></div>
          <div class="sep"></div>
          <div class="fld"><span class="ic">${U.icon('calendar')}</span><div style="flex:1"><label>Date</label>
            <input id="fDate" type="date" min="${isoDay(new Date())}" value="${f.date}"></div></div>
          <div class="sep"></div>
          <div class="fld"><span class="ic">${U.icon('clock')}</span><div style="flex:1"><label>Moment</label>
            <select id="fSlot"><option value="">Peu importe</option>${D.PERIODS.map(pr => `<option value="${pr.key}" ${f.slot === pr.key ? 'selected' : ''}>${pr.label}</option>`).join('')}</select></div></div>
          <button class="btn btn-primary" id="fSearch" style="border-radius:var(--r-pill)">${U.icon('search')} Rechercher</button>
        </div>

        <div class="filters mb-16">${svcChips}</div>

        ${!anyFilter && reco.length ? `<div class="between mb-8"><h3>⭐ Top intervenants près de vous</h3></div>
        <div class="scroll-x mb-24">${reco.map(p => `<div style="flex:0 0 300px">${providerCard(p)}</div>`).join('')}</div>` : ''}

        <div class="between mb-16 wrap gap-12">
          <h3 style="font-size:1.1rem">${hdr}</h3>
          <div class="flex gap-8 wrap">
            <button class="chip" id="btnFilters">${U.icon('sliders')} Filtres${nAdv ? ` <span class="badge badge-credit" style="padding:1px 7px">${nAdv}</span>` : ''}</button>
            <button class="chip ${isNowMode() ? 'active' : ''}" id="chNow">${U.icon('clockFast')} Dispo maintenant</button>
            ${ctx.active ? `<button class="chip ${f.onlyAvail ? 'active' : ''}" id="chOnly">${U.icon('checkC')} Uniquement dispo</button>` : ''}
            <select class="input" id="fSort" style="height:38px;width:auto;font-size:.9rem;font-weight:700">
              <option value="reco" ${f.sort === 'reco' ? 'selected' : ''}>Recommandés</option>
              <option value="rating" ${f.sort === 'rating' ? 'selected' : ''}>Mieux notés</option>
              <option value="price" ${f.sort === 'price' ? 'selected' : ''}>Prix croissant</option>
              <option value="distance" ${f.sort === 'distance' ? 'selected' : ''}>Plus proches</option>
            </select>
          </div>
        </div>
        ${anyFilter ? `<button class="btn btn-ghost btn-sm mb-16" id="btnReset" style="color:var(--muted)">${U.icon('x')} Réinitialiser la recherche</button>` : ''}
        <div class="plist" id="plist">${list.map(providerCard).join('') || emptyBox('Aucun intervenant disponible sur ce créneau', 'Essayez une autre date, un autre moment, ou élargissez vos filtres.', 'calendar')}</div>
      </section>`;

    // wire
    $('#fService').onchange = e => { f.service = e.target.value; go('explore'); };
    $('#fDate').onchange = e => { f.date = e.target.value; go('explore'); };
    $('#fSlot').onchange = e => { f.slot = e.target.value; go('explore'); };
    $('#fSort').onchange = e => { f.sort = e.target.value; go('explore'); };
    $('#fSearch').onclick = () => { U.toast(list.length ? list.length + ' intervenant(s) trouvé(s)' : 'Aucun résultat, élargissez la recherche', list.length ? 'ok' : ''); };
    $('#chNow').onclick = () => { if (isNowMode()) { f.date = ''; f.slot = ''; f.onlyAvail = false; } else { f.date = isoDay(new Date()); f.slot = D.periodOf(new Date().getHours()); f.onlyAvail = true; } go('explore'); };
    if ($('#chOnly')) $('#chOnly').onclick = () => { f.onlyAvail = !f.onlyAvail; go('explore'); };
    $('#btnFilters').onclick = openFilters;
    if ($('#btnReset')) $('#btnReset').onclick = () => { Object.assign(f, { service: '', q: '', date: '', slot: '', onlyAvail: false, maxNet: 0, minRating: 0, hood: '', options: [] }); go('explore'); };
    $$('[data-svc]').forEach(b => b.onclick = () => { f.service = f.service === b.dataset.svc ? '' : b.dataset.svc; go('explore'); });
    wireCards();
  }

  function isNowMode() { const f = state.filters; return f.onlyAvail && f.date === isoDay(new Date()) && f.slot === D.periodOf(new Date().getHours()); }

  function filtered() {
    const f = state.filters;
    let list = D.PROVIDERS.slice();
    if (f.service) list = list.filter(p => p.services.includes(f.service));
    if (f.q) { const q = f.q.toLowerCase(); list = list.filter(p => (p.first + ' ' + p.last + ' ' + p.hood + ' ' + p.services.join(' ')).toLowerCase().includes(q)); }
    // filtres avancés
    if (f.minRating) list = list.filter(p => p.rating >= f.minRating);
    if (f.hood) list = list.filter(p => p.hood === f.hood);
    if (f.maxNet) list = list.filter(p => { const sk = f.service && p.services.includes(f.service) ? f.service : p.services[0]; return D.net(p.rate, D.svc(sk).credit) <= f.maxNet; });
    (f.options || []).forEach(opt => {
      if (opt === 'agree') list = list.filter(p => p.agree);
      else if (opt === 'vehicule') list = list.filter(p => p.tags.some(t => /Véhicul/i.test(t)));
      else if (opt === 'anglais') list = list.filter(p => (p.langs || []).includes('Anglais'));
      else if (opt === 'nonfumeur') list = list.filter(p => p.tags.some(t => /fumeu/i.test(t)));
    });
    // disponibilité
    const ctx = availCtx();
    if (ctx.active && f.onlyAvail) list = list.filter(p => D.isAvail(p, ctx.date, ctx.slot));
    // tri
    if (f.sort === 'price') list.sort((a, b) => a.rate - b.rate);
    else if (f.sort === 'rating') list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    else if (f.sort === 'distance') list.sort((a, b) => a.dist - b.dist);
    else list.sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || b.rating - a.rating);
    // les disponibles remontent en premier si contexte actif (sans masquer les autres)
    if (ctx.active && !f.onlyAvail) list.sort((a, b) => (D.isAvail(b, ctx.date, ctx.slot) ? 1 : 0) - (D.isAvail(a, ctx.date, ctx.slot) ? 1 : 0));
    return list;
  }

  /* ---------- Filtres avancés (sheet) ---------- */
  function openFilters() {
    const f = state.filters;
    const opts = [['agree', 'Agréé services à la personne'], ['vehicule', 'Véhiculé·e'], ['anglais', 'Parle anglais'], ['nonfumeur', 'Non-fumeur·se']];
    U.modal(`<div class="sheet-head"><b>Filtres</b><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body">
        <label class="field"><span>Prix net maximum (crédit d'impôt déduit)</span>
          <div class="between"><input type="range" id="flMax" min="0" max="20" step="1" value="${f.maxNet}" style="flex:1;accent-color:var(--teal-600)"><b id="flMaxV" style="width:96px;text-align:right">${f.maxNet ? D.eur(f.maxNet) + '/h' : 'Tous'}</b></div></label>
        <span class="field"><span>Note minimum</span></span>
        <div class="flex gap-8 wrap mb-16" id="flRating">${[0, 4, 4.5, 4.8].map(r => `<button class="chip ${f.minRating === r ? 'active' : ''}" data-r="${r}">${r ? '★ ' + r.toFixed(r % 1 ? 1 : 0) + '+' : 'Toutes'}</button>`).join('')}</div>
        <label class="field"><span>Quartier</span>
          <select class="input" id="flHood"><option value="">Tout Bordeaux</option>${D.HOODS.map(h => `<option ${f.hood === h ? 'selected' : ''}>${h}</option>`).join('')}</select></label>
        <span class="field"><span>Options</span></span>
        <div class="flex gap-8 wrap" id="flOpts">${opts.map(o => `<button class="chip ${f.options.includes(o[0]) ? 'active' : ''}" data-o="${o[0]}">${o[1]}</button>`).join('')}</div>
      </div>
      <div class="sheet-foot"><button class="btn btn-ghost" id="flClear">Tout effacer</button><button class="btn btn-primary" id="flApply">Voir les résultats</button></div>`);
    let tmp = { maxNet: f.maxNet, minRating: f.minRating, hood: f.hood, options: f.options.slice() };
    $('#flMax').oninput = e => { tmp.maxNet = +e.target.value; $('#flMaxV').textContent = tmp.maxNet ? D.eur(tmp.maxNet) + '/h' : 'Tous'; };
    $$('#flRating [data-r]').forEach(b => b.onclick = () => { tmp.minRating = +b.dataset.r; $$('#flRating .chip').forEach(x => x.classList.toggle('active', +x.dataset.r === tmp.minRating)); });
    $('#flHood').onchange = e => tmp.hood = e.target.value;
    $$('#flOpts [data-o]').forEach(b => b.onclick = () => { const o = b.dataset.o; tmp.options.includes(o) ? tmp.options = tmp.options.filter(x => x !== o) : tmp.options.push(o); b.classList.toggle('active'); });
    $('#flClear').onclick = () => { Object.assign(f, { maxNet: 0, minRating: 0, hood: '', options: [] }); U.closeModal(); go('explore'); };
    $('#flApply').onclick = () => { Object.assign(f, tmp); U.closeModal(); go('explore'); };
  }

  function wireCards() {
    $$('.pcard').forEach(c => c.onclick = e => {
      if (e.target.closest('[data-fav]')) return;
      go('provider', c.dataset.pid);
    });
    $$('[data-fav]').forEach(b => b.onclick = e => { e.stopPropagation(); toggleFav(b.dataset.fav, b); });
  }
  function toggleFav(pid, btn) {
    let favs = D.Store.get('favorites', []);
    if (favs.includes(pid)) { favs = favs.filter(x => x !== pid); U.toast('Retiré des favoris'); }
    else { favs.unshift(pid); U.toast('Ajouté aux favoris ❤', 'ok'); }
    D.Store.set('favorites', favs);
    if (btn) btn.classList.toggle('on');
    if (state.view === 'favorites') go('favorites');
  }

  /* ============ PROVIDER DETAIL ============ */
  function vProvider(pid) {
    const p = D.provider(pid); if (!p) return go('explore');
    const favs = D.Store.get('favorites', []); const on = favs.includes(p.id);
    const reviews = D.reviewsFor(p, 5);
    const mainSvc = D.svc(p.services[0]);
    const g = p.gallery;
    app.innerHTML = `
      <section class="view">
        <button class="btn btn-ghost btn-sm mb-16" id="back">${U.icon('chevL')} Retour</button>
        <div class="gal mb-24">
          <img src="${D.IMG.u(g[0], 800, 700)}" alt=""><img src="${D.IMG.u(g[1], 400, 350)}" alt="">
          <img src="${D.IMG.u(g[2], 400, 350)}" alt=""><img src="${D.IMG.u(g[3] || g[0], 400, 350)}" alt="">
          <img src="${D.IMG.u(g[1], 400, 350)}" alt="">
        </div>
        <div class="grid" style="grid-template-columns:1fr;gap:30px">
          <div style="display:grid;grid-template-columns:1fr;gap:26px" id="pvcols">
            <div>
              <div class="pv-head mb-16">
                ${U.av(p.g, p.av, 76, true)}
                <div style="flex:1;min-width:200px">
                  <div class="between"><h1 style="font-size:1.6rem">${p.first} ${p.last} ${p.verified ? U.icon('badge', 'v') : ''}</h1>
                  <button class="btn-icon btn-outline" id="favBtn" title="Favori" style="color:${on ? 'var(--coral-500)' : 'var(--ink)'}">${U.icon('heart')}</button></div>
                  <div class="meta muted">${U.icon('pin')} ${p.hood}, Bordeaux · ${p.dist.toFixed(1)} km · ${p.age} ans</div>
                  <div class="flex gap-12 mt-8 wrap">${U.ratingInline(p.rating, p.reviews)} <span class="badge badge-ok">${U.icon('check')} ${p.done} missions</span> <span class="badge">${U.icon('clockFast')} Répond en ${p.resp}</span></div>
                </div>
              </div>
              <div class="flex gap-8 wrap mb-16">
                ${p.verified ? '<span class="badge badge-verified">' + U.icon('shield') + ' Identité vérifiée</span>' : ''}
                ${p.agree ? '<span class="badge badge-teal">' + U.icon('badge') + ' Agréé services à la personne</span>' : ''}
                ${p.tags.map(t => `<span class="badge">${t}</span>`).join('')}
                ${p.langs.map(l => `<span class="badge">${U.icon('lang')} ${l}</span>`).join('')}
              </div>
              <h3 class="mb-8">À propos</h3>
              <p class="muted mb-24" style="line-height:1.6">${U.esc(p.bio)}</p>

              <h3 class="mb-16">Prestations proposées</h3>
              <div class="grid mb-24" style="gap:10px">
                ${p.services.map(k => { const s = D.svc(k); return `<div class="card card-pad between">
                  <div class="flex gap-12" style="align-items:center"><span style="width:40px;height:40px;border-radius:11px;background:var(--teal-50);color:var(--teal-700);display:flex;align-items:center;justify-content:center">${U.svcIcon(k)}</span>
                  <div><b>${s.label}</b><div class="tiny muted">${s.tagline}</div></div></div>
                  <div style="text-align:right">${U.priceBlock(p.rate, s.credit, '/h')}</div></div>`; }).join('')}
              </div>

              <h3 class="mb-16">Disponibilités</h3>
              <div class="weekstrip mb-24">${weekStripStatic(p)}</div>

              <div class="between mb-16"><h3>Avis (${p.reviews})</h3>${U.ratingInline(p.rating)}</div>
              <div>${reviews.map(reviewRow).join('')}</div>
            </div>
          </div>
        </div>
      </section>
      <div style="position:sticky;bottom:0;background:rgba(255,255,255,.96);backdrop-filter:blur(10px);border-top:1px solid var(--line);margin:24px -20px -40px;padding:14px 20px;z-index:30" class="between">
        <div>${U.priceBlock(p.rate, mainSvc.credit, '/ h')}<div class="tiny muted">crédit d'impôt de 50 % inclus</div></div>
        <div class="flex gap-8">
          <button class="btn btn-outline" id="msgP">${U.icon('chat')} Message</button>
          <button class="btn btn-primary btn-lg" id="bookP">Réserver</button>
        </div>
      </div>`;
    $('#back').onclick = () => go('explore');
    $('#favBtn').onclick = () => { toggleFav(p.id); go('provider', p.id); };
    $('#bookP').onclick = () => openBooking(p);
    $('#msgP').onclick = () => { ensureThread(p); go('messages', 't_' + p.id); };
  }
  function reviewRow(r) {
    return `<div class="review"><div class="rh">${U.av(r.g, r.av, 42)}<div><b>${r.name}</b><div class="when">${r.when}</div></div><div style="margin-left:auto">${U.stars(r.r)}</div></div><p class="muted">${U.esc(r.t)}</p></div>`;
  }
  function weekStripStatic(p) {
    const today = new Date();
    let h = '';
    for (let i = 0; i < 7; i++) {
      const d = D.addDays(today, i);
      const a = D.availDay(p, d.getDay());
      const none = !a.matin && !a.aprem && !a.soir;
      const periods = D.PERIODS.map(pr => `<span style="display:block;font-size:.62rem;font-weight:800;padding:2px 0;margin-top:3px;border-radius:5px;${a[pr.key] ? 'background:var(--teal-50);color:var(--teal-700)' : 'color:var(--faint);opacity:.45'}">${pr.abbr}</span>`).join('');
      h += `<div class="daybtn" style="width:66px;padding:9px 4px;cursor:default;${none ? 'opacity:.5' : ''}"><span>${D.DAYS[d.getDay()]}</span><b>${d.getDate()}</b>${periods}</div>`;
    }
    return h;
  }

  /* ============ BOOKING FLOW ============ */
  const BTIMES = [8, 9, 10, 11, 12, 14, 16, 17, 18, 19];
  function firstAvailTime(p, date) { for (const h of BTIMES) if (D.isAvail(p, date, D.periodOf(h))) return pad(h); return null; }
  function pad(h) { return String(h).padStart(2, '0') + ':00'; }
  function openBooking(p, presetSvc) {
    const svcKey = presetSvc || (state.filters.service && p.services.includes(state.filters.service) ? state.filters.service : p.services[0]);
    const f = state.filters;
    const date = f.date ? new Date(f.date) : new Date();
    let time = f.slot ? pad(D.period(f.slot).hours[0]) : '14:00';
    if (!D.isAvail(p, date, D.periodOf(parseInt(time)))) { const t = firstAvailTime(p, date); if (t) time = t; }
    state.booking = { pid: p.id, service: svcKey, date, time, dur: svcKey === 'menage' ? 3 : 2, recur: 'once', address: profile.address, note: '' };
    renderBooking(1);
  }
  function renderBooking(step) {
    const b = state.booking, p = D.provider(b.pid), s = D.svc(b.service);
    const gross = p.rate * b.dur, net = D.net(gross, s.credit);
    const head = `<div class="sheet-head"><div class="flex gap-12" style="align-items:center">${U.av(p.g, p.av, 40)}<div><b>Réserver ${p.first}</b><div class="tiny muted">${s.label}</div></div></div><button class="x-btn" data-close>${U.icon('x')}</button></div>`;
    const steps = `<div class="steps"><div class="s ${step >= 1 ? 'done' : ''}"></div><div class="s ${step >= 2 ? 'done' : ''}"></div><div class="s ${step >= 3 ? 'done' : ''}"></div></div>`;
    let body = '', foot = '';

    if (step === 1) {
      const days = Array.from({ length: 14 }, (_, i) => D.addDays(new Date(), i));
      const dayFree = D.isAvail(p, b.date, ''); // le prestataire a-t-il un créneau ce jour ?
      body = `<div class="sheet-body">${steps}
        <label class="field"><span>Prestation</span>
          <select class="input" id="bSvc">${p.services.map(k => `<option value="${k}" ${k === b.service ? 'selected' : ''}>${D.svc(k).label}</option>`).join('')}</select></label>
        <span class="field"><span>Date <span class="tiny muted" style="font-weight:600">· vert = ${p.first} est disponible</span></span></span>
        <div class="weekstrip mb-16" id="bDays">${days.map(d => { const free = D.isAvail(p, d, ''); return `<button class="daybtn ${sameDay(d, b.date) ? 'active' : ''}" data-d="${d.toISOString()}" style="${free ? '' : 'opacity:.45'}"><span>${D.DAYS[d.getDay()]}</span><b>${d.getDate()}</b>${free ? '<div class="dotm" style="background:var(--ok)"></div>' : '<div style="height:5px"></div>'}</button>`; }).join('')}</div>
        <span class="field"><span>Heure de début</span></span>
        ${dayFree ? `<div class="timegrid mb-16" id="bTimes">${BTIMES.map(h => { const t = pad(h); const ok = D.isAvail(p, b.date, D.periodOf(h)); return `<button class="${t === b.time ? 'active' : ''}" ${ok ? `data-t="${t}"` : 'disabled style="opacity:.35;cursor:not-allowed"'}>${t}</button>`; }).join('')}</div>`
          : `<div class="card card-pad mb-16 muted small">${U.icon('info')} ${p.first} n'est pas disponible ce jour-là. Choisissez une autre date en vert ci-dessus.</div>`}
        <div class="between mb-16"><span class="b">Durée</span><div class="stepper"><button id="dMinus">−</button><b id="dVal">${b.dur} h</b><button id="dPlus">+</button></div></div>
        <span class="field"><span>Fréquence</span></span>
        <div class="opt-row">
          ${[['once', 'Une fois', 'Ponctuel'], ['weekly', 'Chaque semaine', '−10 % fidélité'], ['biweekly', 'Tous les 15 j', 'Régulier']].map(o => `<div class="opt ${b.recur === o[0] ? 'active' : ''}" data-r="${o[0]}">${o[1]}<small>${o[2]}</small></div>`).join('')}
        </div></div>`;
      foot = `<div class="sheet-foot"><div>${priceMini(net, gross, s.credit)}</div><button class="btn btn-primary" id="bNext">Continuer ${U.icon('arrowR')}</button></div>`;
    }
    else if (step === 2) {
      body = `<div class="sheet-body">${steps}
        <label class="field"><span>Adresse de la prestation</span><input class="input" id="bAddr" value="${U.esc(b.address || '')}" placeholder="Numéro, rue, ville"></label>
        <label class="field"><span>Instructions d'accès (facultatif)</span><textarea class="input" id="bNote" placeholder="Code, étage, où sont les clés, allergies, animaux…">${U.esc(b.note || '')}</textarea></label>
        <div class="card card-pad" style="background:var(--teal-50);border-color:var(--teal-100)">
          <div class="flex gap-12"><span style="color:var(--teal-700)">${U.icon('shield')}</span><div class="small">Votre adresse n'est communiquée à l'intervenant qu'après confirmation. Paiement bloqué jusqu'à la fin de la prestation.</div></div>
        </div></div>`;
      foot = `<div class="sheet-foot"><button class="btn btn-ghost" id="bBack">${U.icon('chevL')} Retour</button><button class="btn btn-primary" id="bNext">Récapitulatif ${U.icon('arrowR')}</button></div>`;
    }
    else {
      body = `<div class="sheet-body">${steps}
        <div class="card card-pad mb-16">
          <div class="between mb-8"><span class="muted">Intervenant</span><b>${p.first} ${p.last}</b></div>
          <div class="between mb-8"><span class="muted">Prestation</span><b>${s.label}</b></div>
          <div class="between mb-8"><span class="muted">Quand</span><b>${D.fmtDate(b.date)} · ${b.time}</b></div>
          <div class="between mb-8"><span class="muted">Durée</span><b>${b.dur} h</b></div>
          <div class="between mb-8"><span class="muted">Fréquence</span><b>${{ once: 'Une fois', weekly: 'Chaque semaine', biweekly: 'Tous les 15 jours' }[b.recur]}</b></div>
          <div class="between"><span class="muted">Adresse</span><b style="text-align:right;max-width:60%">${U.esc(b.address || '—')}</b></div>
        </div>
        <div class="card card-pad mb-16">
          <div class="between mb-8"><span>${s.label} · ${p.rate} €/h × ${b.dur} h</span><b>${D.eur(gross)}</b></div>
          ${s.credit ? `<div class="between mb-8" style="color:var(--coral-600)"><span>Crédit d'impôt (−50 %)${b.recur !== 'once' ? '' : ''}</span><b>− ${D.eur(gross - net)}</b></div>` : ''}
          <hr class="hr mb-8" style="margin:8px 0">
          <div class="between big-price"><span class="b">À payer aujourd'hui</span><span class="n" style="color:var(--teal-700)">${D.eur(net)}</span></div>
        </div>
        <span class="field"><span>Moyen de paiement</span></span>
        <div class="card card-pad between" style="cursor:pointer"><div class="flex gap-12" style="align-items:center">${U.icon('card')}<b>Visa •••• 4242</b></div><span class="badge badge-ok">Par défaut</span></div>
        <p class="tiny muted mt-8">Prototype de démonstration — aucun paiement réel n'est effectué.</p></div>`;
      foot = `<div class="sheet-foot"><button class="btn btn-ghost" id="bBack">${U.icon('chevL')} Retour</button><button class="btn btn-primary btn-lg" id="bPay">${U.icon('lock')} Payer ${D.eur(net)}</button></div>`;
    }

    U.modal(head + body + foot);
    // wiring
    if (step === 1) {
      $('#bSvc').onchange = e => { b.service = e.target.value; b.dur = b.service === 'menage' ? 3 : 2; renderBooking(1); };
      $$('#bDays [data-d]').forEach(x => x.onclick = () => { b.date = new Date(x.dataset.d); if (!D.isAvail(p, b.date, D.periodOf(parseInt(b.time)))) { const t = firstAvailTime(p, b.date); if (t) b.time = t; } renderBooking(1); });
      $$('#bTimes [data-t]').forEach(x => x.onclick = () => { b.time = x.dataset.t; $$('#bTimes button').forEach(y => y.classList.remove('active')); x.classList.add('active'); });
      $('#dMinus').onclick = () => { b.dur = Math.max(1, b.dur - 1); $('#dVal').textContent = b.dur + ' h'; refreshMini(); };
      $('#dPlus').onclick = () => { b.dur = Math.min(10, b.dur + 1); $('#dVal').textContent = b.dur + ' h'; refreshMini(); };
      $$('[data-r]').forEach(x => x.onclick = () => { b.recur = x.dataset.r; $$('[data-r]').forEach(y => y.classList.remove('active')); x.classList.add('active'); });
      $('#bNext').onclick = () => { if (!D.isAvail(p, b.date, D.periodOf(parseInt(b.time)))) { U.toast('Choisissez un créneau où ' + p.first + ' est disponible'); return; } renderBooking(2); };
    } else if (step === 2) {
      $('#bBack').onclick = () => renderBooking(1);
      $('#bNext').onclick = () => { b.address = $('#bAddr').value; b.note = $('#bNote').value; renderBooking(3); };
    } else {
      $('#bBack').onclick = () => renderBooking(2);
      $('#bPay').onclick = () => confirmBooking();
    }
    function refreshMini() { const gr = p.rate * b.dur, nt = D.net(gr, s.credit); const el = $('#bMini'); if (el) el.outerHTML = priceMini(nt, gr, s.credit); }
  }
  function priceMini(net, gross, credit) {
    return `<span id="bMini"><span class="b" style="font-size:1.2rem">${D.eur(net)}</span> ${credit ? `<span class="gross" style="color:var(--faint);text-decoration:line-through">${D.eur(gross)}</span>` : ''}<div class="tiny muted">crédit d'impôt inclus</div></span>`;
  }
  function confirmBooking() {
    const b = state.booking, p = D.provider(b.pid), s = D.svc(b.service);
    const gross = p.rate * b.dur;
    const resa = { id: 'r' + Date.now(), pid: b.pid, service: b.service, date: b.date.toISOString(), time: b.time, dur: b.dur, gross, recur: b.recur, address: b.address, status: 'confirmed', note: b.note };
    D.Store.push('reservations', resa);
    ensureThread(p, `Bonjour ${p.first} ! Je viens de réserver « ${s.label} » le ${D.fmtDate(b.date)} à ${b.time}. À bientôt 🙂`);
    U.confetti();
    showReceipt(resa);
  }
  function showReceipt(r) {
    const p = D.provider(r.pid), s = D.svc(r.service), net = D.net(r.gross, s.credit), credit = r.gross - net;
    const ref = 'ILK-' + r.id.slice(-6).toUpperCase();
    U.modal(`<div class="sheet-head"><div class="flex gap-12" style="align-items:center"><span style="width:38px;height:38px;border-radius:50%;background:var(--ok-bg);color:var(--ok);display:flex;align-items:center;justify-content:center">${U.icon('checkC')}</span><div><b>Réservation confirmée</b><div class="tiny muted">Réf. ${ref}</div></div></div><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body">
        <div class="flex gap-12 mb-16" style="align-items:center">${U.av(p.g, p.av, 52)}<div><b>${p.first} ${p.last}</b><div class="tiny muted">${s.label} · ${D.fmtDate(r.date)} à ${r.time} · ${r.dur} h</div></div></div>
        <div class="card card-pad mb-16">
          <div class="between mb-8"><span class="muted">Montant de la prestation</span><b>${D.eur(r.gross)}</b></div>
          ${s.credit ? `<div class="between mb-8" style="color:var(--coral-600)"><span>Avance crédit d'impôt (−50 %)</span><b>− ${D.eur(credit)}</b></div>` : ''}
          <hr class="hr mb-8" style="margin:8px 0">
          <div class="between big-price"><span class="b">Payé</span><span class="n" style="color:var(--teal-700)">${D.eur(net)}</span></div>
        </div>
        ${s.credit ? `<div class="card card-pad" style="background:var(--teal-50);border-color:var(--teal-100)">
          <div class="flex gap-12"><span style="color:var(--teal-700)">${U.icon('badge')}</span><div class="small"><b>Attestation fiscale.</b> Cette prestation ouvre droit au crédit d'impôt de 50 %, déjà déduit ci-dessus grâce à l'avance immédiate. Elle figurera sur votre <b>attestation annuelle</b> à joindre à votre déclaration.</div></div>
        </div>` : ''}
        <p class="tiny muted mt-8 center">Reçu envoyé par email · Prototype (aucun paiement réel)</p>
      </div>
      <div class="sheet-foot"><button class="btn btn-outline" id="rcDl">${U.icon('dl')} Reçu</button><button class="btn btn-primary" id="rcOk">Voir mes réservations</button></div>`);
    $('#rcOk').onclick = () => { U.closeModal(); U.toast('Réservation confirmée ✓', 'ok'); go('reservations'); };
    $('#rcDl').onclick = () => U.toast('Reçu PDF — prototype');
  }

  /* ============ RESERVATIONS / PLANNING ============ */
  function vReservations(sub) {
    const all = D.Store.get('reservations', []);
    const now = new Date();
    const upcoming = all.filter(r => new Date(r.date) >= new Date(now.toDateString()) && r.status !== 'done').sort((a, b) => new Date(a.date) - new Date(b.date));
    const past = all.filter(r => !(new Date(r.date) >= new Date(now.toDateString())) || r.status === 'done').sort((a, b) => new Date(b.date) - new Date(a.date));
    const tab = sub || state._resTab || 'up'; state._resTab = tab;
    const list = tab === 'up' ? upcoming : past;
    app.innerHTML = `<section class="view">
      <div class="between mb-16"><h1 style="font-size:1.7rem">Mes réservations</h1></div>
      <div class="seg mb-24" id="resSeg"><button class="${tab === 'up' ? 'active' : ''}" data-t="up">À venir (${upcoming.length})</button><button class="${tab === 'past' ? 'active' : ''}" data-t="past">Passées (${past.length})</button></div>
      <div class="grid" style="gap:14px">${list.map(resaCard).join('') || emptyBox('Aucune réservation ' + (tab === 'up' ? 'à venir' : 'passée'), 'Explorez les intervenants pour réserver.', 'calendar')}</div>
    </section>`;
    $$('#resSeg button').forEach(x => x.onclick = () => vReservations(x.dataset.t));
    $$('[data-resa]').forEach(c => wireResa(c));
  }
  function resaCard(r) {
    const p = D.provider(r.pid), s = D.svc(r.service), net = D.net(r.gross, s.credit);
    const badge = r.status === 'done' ? '<span class="badge badge-ok">Terminée</span>' : '<span class="badge badge-teal">Confirmée</span>';
    const recur = r.recur && r.recur !== 'once' ? `<span class="badge">${U.icon('repeat')} ${r.recur === 'weekly' ? 'Chaque semaine' : 'Tous les 15 j'}</span>` : '';
    return `<div class="card card-pad" data-resa="${r.id}">
      <div class="between mb-8" style="align-items:flex-start">
        <div class="flex gap-12">${U.av(p.g, p.av, 52)}<div>
          <b>${p.first} ${p.last}</b><div class="tiny muted">${s.label}</div>
          <div class="flex gap-8 mt-4 wrap">${badge}${recur}</div></div></div>
        <div style="text-align:right"><b>${D.eur(net)}</b><div class="tiny muted">${r.dur} h</div></div>
      </div>
      <div class="flex gap-16 wrap small muted mb-8">
        <span>${U.icon('calendar')} ${D.fmtDate(r.date)}</span><span>${U.icon('clock')} ${r.time}</span><span>${U.icon('pin')} ${U.esc(r.address || 'Bordeaux')}</span>
      </div>
      <div class="flex gap-8 wrap">
        <button class="btn btn-outline btn-sm" data-act="msg">${U.icon('chat')} Message</button>
        ${r.status === 'done' ? (r.rated ? '<button class="btn btn-ghost btn-sm" disabled>★ Avis déposé</button>' : '<button class="btn btn-primary btn-sm" data-act="review">Laisser un avis</button>') : '<button class="btn btn-ghost btn-sm" data-act="cancel">Annuler</button>'}
        <button class="btn btn-ghost btn-sm" data-act="rebook">Réserver à nouveau</button>
      </div>
    </div>`;
  }
  function wireResa(c) {
    const r = D.Store.get('reservations', []).find(x => x.id === c.dataset.resa); if (!r) return;
    const p = D.provider(r.pid);
    c.querySelectorAll('[data-act]').forEach(btn => btn.onclick = () => {
      const a = btn.dataset.act;
      if (a === 'msg') { ensureThread(p); go('messages', 't_' + p.id); }
      else if (a === 'rebook') { go('provider', p.id); setTimeout(() => openBooking(p, r.service), 60); }
      else if (a === 'cancel') { if (confirm('Annuler cette réservation ?')) { const list = D.Store.get('reservations', []).filter(x => x.id !== r.id); D.Store.set('reservations', list); U.toast('Réservation annulée'); vReservations(); } }
      else if (a === 'review') openReview(r);
    });
  }
  function openReview(r) {
    const p = D.provider(r.pid); let rating = 5;
    U.modal(`<div class="sheet-head"><b>Votre avis sur ${p.first}</b><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body review-form">
        <div class="flex gap-12 mb-16" style="align-items:center">${U.av(p.g, p.av, 48)}<div><b>${p.first} ${p.last}</b><div class="tiny muted">${D.svc(r.service).label} · ${D.fmtDate(r.date)}</div></div></div>
        <div class="center mb-16" id="rstars">${[1, 2, 3, 4, 5].map(i => `<span class="rstar on" data-s="${i}">★</span>`).join('')}</div>
        <label class="field"><span>Un mot sur la prestation</span><textarea class="input" id="rtext" placeholder="Ponctualité, qualité, relationnel…"></textarea></label>
      </div>
      <div class="sheet-foot"><span class="muted small">Merci d'aider la communauté</span><button class="btn btn-primary" id="rsend">Publier l'avis</button></div>`);
    $$('#rstars .rstar').forEach(st => st.onclick = () => { rating = +st.dataset.s; $$('#rstars .rstar').forEach(x => x.classList.toggle('on', +x.dataset.s <= rating)); });
    $('#rsend').onclick = () => { const list = D.Store.get('reservations', []); const it = list.find(x => x.id === r.id); if (it) it.rated = true; D.Store.set('reservations', list); U.closeModal(); U.confetti(); U.toast('Merci pour votre avis ★', 'ok'); vReservations('past'); };
  }

  /* ============ MESSAGES ============ */
  function ensureThread(p, firstMsg) {
    const threads = D.Store.get('threads', []);
    let t = threads.find(x => x.pid === p.id);
    if (!t) { t = { id: 't_' + p.id, pid: p.id, unread: 0, msgs: [] }; threads.unshift(t); }
    if (firstMsg) t.msgs.push({ me: true, t: firstMsg, at: nowTime() });
    D.Store.set('threads', threads);
    return t;
  }
  function vMessages(openId) {
    const threads = D.Store.get('threads', []);
    if (!threads.length) { app.innerHTML = `<section class="view"><h1 style="font-size:1.7rem" class="mb-16">Messages</h1>${emptyBox('Pas encore de conversation', 'Contactez un intervenant depuis son profil.', 'chat')}</section>`; return; }
    const active = threads.find(t => t.id === openId) || threads[0];
    active.unread = 0; D.Store.set('threads', threads); renderNav();
    const p = D.provider(active.pid) || { first: 'Intervenant', last: '', g: 'f', av: 1, hood: 'Bordeaux', services: ['menage'], rating: 5, reviews: 0 };
    app.innerHTML = `<section class="view">
      <h1 style="font-size:1.7rem" class="mb-16">Messages</h1>
      <div class="grid" style="grid-template-columns:1fr;gap:20px">
        <div class="scroll-x">${threads.map(t => threadChip(t, t.id === active.id)).join('')}</div>
        <div class="card card-pad">
          <div class="between mb-16"><div class="flex gap-12" style="align-items:center">${U.av(p.g, p.av, 48)}<div><b>${p.first} ${p.last}</b><div class="tiny muted">${p.hood} · ${U.ratingInline(p.rating, p.reviews)}</div></div></div>
          <button class="btn btn-outline btn-sm" id="viewP">Voir le profil</button></div>
          <div class="chatwin">
            <div class="chatlog" id="chatlog">${active.msgs.map(m => `<div class="bubble ${m.me ? 'me' : 'them'}">${U.esc(m.t)}<div class="tiny" style="opacity:.6;margin-top:2px">${m.at || ''}</div></div>`).join('')}</div>
            <div class="msgbar"><input class="input" id="msgIn" placeholder="Écrire un message…"><button class="btn btn-primary" id="msgSend">${U.icon('send')}</button></div>
          </div>
        </div>
      </div>
    </section>`;
    $$('[data-thread]').forEach(c => c.onclick = () => vMessages(c.dataset.thread));
    $('#viewP').onclick = () => go('provider', active.pid);
    const send = () => {
      const v = $('#msgIn').value.trim(); if (!v) return;
      active.msgs.push({ me: true, t: v, at: nowTime() });
      // auto-reply
      setTimeout(() => { const th = D.Store.get('threads', []); const a2 = th.find(x => x.id === active.id); a2.msgs.push({ me: false, t: autoReply(v, p), at: nowTime() }); D.Store.set('threads', th); if (state.view === 'messages') vMessages(active.id); }, 1100);
      D.Store.set('threads', threads); vMessages(active.id);
    };
    $('#msgSend').onclick = send;
    $('#msgIn').onkeydown = e => { if (e.key === 'Enter') send(); };
    const log = $('#chatlog'); if (log) log.scrollTop = log.scrollHeight;
  }
  function threadChip(t, active) {
    const p = D.provider(t.pid) || { first: '…', g: 'f', av: 1 };
    const last = t.msgs[t.msgs.length - 1];
    return `<div class="thread ${active ? 'active' : ''}" data-thread="${t.id}" style="flex:0 0 240px;border:1px solid var(--line);border-radius:var(--r-md)">
      ${U.av(p.g, p.av, 44)}<div style="min-width:0"><div class="between"><b>${p.first}</b>${t.unread ? '<span class="tab-badge" style="position:static">' + t.unread + '</span>' : ''}</div>
      <div class="tiny muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px">${last ? U.esc(last.t) : ''}</div></div></div>`;
  }
  function autoReply(v, p) {
    const R = ['Parfait, c\'est noté ! 🙂', 'Très bien, je confirme. À très vite !', 'Merci pour votre message, je m\'adapte à vos besoins.', 'Avec plaisir ! N\'hésitez pas si vous avez d\'autres questions.', 'Bien reçu ! Je serai ponctuel(le) 👍'];
    return R[(v.length + p.av) % R.length];
  }
  function nowTime() { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

  /* ============ FAVORITES ============ */
  function vFavorites() {
    const favs = D.Store.get('favorites', []);
    const list = favs.map(D.provider).filter(Boolean);
    app.innerHTML = `<section class="view"><h1 style="font-size:1.7rem" class="mb-16">Mes favoris ❤</h1>
      <div class="plist">${list.map(providerCard).join('') || emptyBox('Aucun favori pour l\'instant', 'Touchez le cœur sur un profil pour l\'enregistrer.', 'heart')}</div></section>`;
    wireCards();
  }

  /* ============ PROFILE (façon Airbnb) ============ */
  function vProfile() {
    const resa = D.Store.get('reservations', []);
    const favs = D.Store.get('favorites', []);
    const rated = resa.filter(r => r.rated).length;
    const ref = D.Store.get('referral', { code: 'ILLIKO-2026', credits: 0, filleuls: 0, credited: 0 });
    app.innerHTML = `<section class="view" style="max-width:760px;margin-inline:auto">
      <div class="profile-head mb-24">
        <div class="flex gap-16" style="align-items:center;position:relative;z-index:1">
          <div class="avatar-ring" style="background:rgba(255,255,255,.5)">${U.av(profile.g, profile.av, 88)}</div>
          <div><h1 style="color:#fff;font-size:1.7rem">${profile.first} ${profile.last} ${profile.verified ? U.icon('badge', 'v') : ''}</h1>
          <div style="opacity:.92">${U.icon('pin')} ${profile.city}, ${profile.hood}</div>
          <div style="opacity:.85" class="tiny mt-4">Membre depuis ${profile.since} · Identité vérifiée</div></div>
        </div>
        <div class="flex gap-24 mt-16" style="position:relative;z-index:1">
          <div><div style="font-size:1.5rem;font-weight:800">${resa.length}</div><div class="tiny" style="opacity:.85">Réservations</div></div>
          <div><div style="font-size:1.5rem;font-weight:800">${rated}</div><div class="tiny" style="opacity:.85">Avis donnés</div></div>
          <div><div style="font-size:1.5rem;font-weight:800">${favs.length}</div><div class="tiny" style="opacity:.85">Favoris</div></div>
        </div>
      </div>

      <div class="card card-pad mb-16">
        <div class="between mb-8"><h3>À propos de moi</h3><button class="btn btn-outline btn-sm" id="edProfile">${U.icon('edit')} Modifier</button></div>
        <p class="muted">${U.esc(profile.bio)}</p>
      </div>

      <div class="card card-pad mb-16">
        <h3 class="mb-16">Informations personnelles</h3>
        ${infoRow('user', 'Nom', profile.first + ' ' + profile.last)}
        ${infoRow('chat', 'Email', profile.email)}
        ${infoRow('phone', 'Téléphone', profile.phone)}
        ${infoRow('pin', 'Adresse', profile.address)}
      </div>

      <div class="card card-pad mb-16">
        <h3 class="mb-16">Moyens de paiement</h3>
        <div class="between"><div class="flex gap-12" style="align-items:center">${U.icon('card')}<div><b>Visa •••• 4242</b><div class="tiny muted">Expire 04/28</div></div></div><span class="badge badge-ok">Par défaut</span></div>
        <div class="tiny muted mt-8">Le crédit d'impôt de 50 % est déduit automatiquement à chaque paiement.</div>
      </div>

      <div class="card card-pad mb-16" style="background:linear-gradient(135deg,#ffffff,#fff0ee);border-color:var(--coral-400)">
        <div class="between mb-8"><h3>Parrainez, gagnez 🎁</h3><span class="badge badge-credit">${D.eur(ref.credits)} de crédits</span></div>
        <p class="muted small mb-16">Offrez <b>20 €</b> à un proche sur sa 1re prestation, et recevez <b>20 €</b> dès qu'il réserve.</p>
        <div class="between card card-pad" style="background:#fff;gap:10px;flex-wrap:wrap">
          <div><div class="tiny muted">Votre code de parrainage</div><b style="font-size:1.15rem;letter-spacing:.08em">${ref.code}</b></div>
          <div class="flex gap-8"><button class="btn btn-outline btn-sm" id="refCopy">${U.icon('list')} Copier</button><button class="btn btn-accent btn-sm" id="refShare">${U.icon('share')} Partager</button></div>
        </div>
        <div class="tiny muted mt-8">${ref.filleuls} filleul${ref.filleuls > 1 ? 's' : ''} · ${D.eur(ref.credited)} gagnés au total. Vos crédits sont déduits automatiquement de vos prochaines prestations.</div>
      </div>

      <div class="card card-pad mb-16">
        <h3 class="mb-16">Préférences</h3>
        ${toggleRow('Notifications par email', true)}
        ${toggleRow('Rappels de prestation (SMS)', true)}
        ${toggleRow('Offres et nouveautés', false)}
      </div>

      <a class="card card-pad between mb-16" href="pro.html?onboarding=1" style="cursor:pointer;background:var(--coral-50);border-color:var(--coral-400)">
        <div class="flex gap-12" style="align-items:center"><span style="color:var(--coral-600)">${U.icon('flame')}</span><div><b>Envie d'arrondir vos fins de mois ?</b><div class="tiny muted">Devenez intervenant illiko — inscription guidée, sans paperasse.</div></div></div>
        ${U.icon('chevR')}
      </a>

      <button class="btn btn-ghost btn-block" id="resetDemo" style="color:var(--danger)">${U.icon('logout')} Réinitialiser la démo</button>
    </section>`;
    $('#edProfile').onclick = editProfile;
    $('#resetDemo').onclick = () => { if (confirm('Réinitialiser toutes les données de démonstration ?')) { D.Store.reset(); D.seed(); location.reload(); } };
    $$('.tgl').forEach(t => t.onclick = () => t.classList.toggle('on'));
    if ($('#refCopy')) $('#refCopy').onclick = () => { try { navigator.clipboard && navigator.clipboard.writeText(ref.code).catch(() => {}); } catch (e) {} U.toast('Code copié : ' + ref.code, 'ok'); };
    if ($('#refShare')) $('#refShare').onclick = async () => {
      const msg = `Rejoins-moi sur illiko avec mon code ${ref.code} et gagne 20 € sur ta 1re prestation !`;
      try { if (navigator.share) { await navigator.share({ title: 'illiko', text: msg }); } else { await navigator.clipboard.writeText(msg); U.toast('Invitation copiée ✓', 'ok'); } } catch (e) {}
    };
  }
  function infoRow(ic, k, v) { return `<div class="between" style="padding:9px 0;border-bottom:1px solid var(--line-2)"><span class="muted flex gap-8" style="align-items:center">${U.icon(ic)} ${k}</span><b>${U.esc(v || '—')}</b></div>`; }
  function toggleRow(label, on) { return `<div class="between" style="padding:9px 0"><span>${label}</span><span class="tgl ${on ? 'on' : ''}" style="width:46px;height:26px;border-radius:20px;background:${on ? 'var(--teal-600)' : 'var(--line)'};position:relative;cursor:pointer;transition:.2s;display:inline-block"><span style="position:absolute;top:3px;left:${on ? '23px' : '3px'};width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s;box-shadow:var(--sh-1)"></span></span></div>`; }
  function editProfile() {
    U.modal(`<div class="sheet-head"><b>Modifier mon profil</b><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body">
        <div class="flex gap-16" style="grid-template-columns:1fr 1fr">
        <label class="field" style="flex:1"><span>Prénom</span><input class="input" id="eF" value="${U.esc(profile.first)}"></label>
        <label class="field" style="flex:1"><span>Nom</span><input class="input" id="eL" value="${U.esc(profile.last)}"></label></div>
        <label class="field"><span>Email</span><input class="input" id="eE" value="${U.esc(profile.email)}"></label>
        <label class="field"><span>Téléphone</span><input class="input" id="eP" value="${U.esc(profile.phone)}"></label>
        <label class="field"><span>Adresse</span><input class="input" id="eA" value="${U.esc(profile.address)}"></label>
        <label class="field"><span>Quartier</span><input class="input" id="eH" value="${U.esc(profile.hood)}"></label>
        <label class="field"><span>À propos</span><textarea class="input" id="eB">${U.esc(profile.bio)}</textarea></label>
      </div>
      <div class="sheet-foot"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="eSave">Enregistrer</button></div>`);
    $('#eSave').onclick = () => {
      profile = Object.assign(profile, { first: $('#eF').value, last: $('#eL').value, email: $('#eE').value, phone: $('#eP').value, address: $('#eA').value, hood: $('#eH').value, bio: $('#eB').value });
      D.Store.set('clientProfile', profile); U.closeModal(); paintProfileBtn(); U.toast('Profil mis à jour', 'ok'); vProfile();
    };
  }

  /* ---------- utils ---------- */
  function emptyBox(t, s, ic) { return `<div class="empty">${U.icon(ic || 'search')}<h3>${t}</h3><p>${s}</p></div>`; }
  function sameDay(a, b) { a = new Date(a); b = new Date(b); return a.toDateString() === b.toDateString(); }

  /* ---------- boot ---------- */
  const params = new URLSearchParams(location.search);
  if (params.get('service')) state.filters.service = params.get('service');
  // badge .v styling for verified icon
  const st = document.createElement('style'); st.textContent = '.ic.v{color:var(--teal-600);width:1.05em;height:1.05em;vertical-align:-2px}'; document.head.appendChild(st);
  go('explore');
})();
