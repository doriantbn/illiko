/* =========================================================================
   ILLIKO — Espace intervenant (pro)  ·  pro.js
   ========================================================================= */
(function () {
  'use strict';
  const D = window.ILLIKO, U = window.UI, $ = U.qs, $$ = U.qsa;
  const app = $('#app');
  let pro = D.Store.get('proProfile');
  if (!pro.av7) { pro.av7 = ['MAS', 'S', 'AS', 'S', 'AS', 'MAS', 'MAS']; D.Store.set('proProfile', pro); }
  const state = { view: 'dashboard' };

  /* ---------- Nav ---------- */
  const TABS = [
    ['dashboard', 'Accueil', 'home'],
    ['requests', 'Demandes', 'bell'],
    ['planning', 'Planning', 'calendar'],
    ['reviews', 'Avis', 'star'],
    ['profile', 'Profil', 'user']
  ];
  function reqCount() { return (D.Store.get('proRequests', []) || []).length; }
  function renderNav() {
    const n = reqCount();
    const mk = (t, isTab) => {
      const active = state.view === t[0] || (state.view === 'revenus' && t[0] === 'dashboard') || (state.view === 'pmessages' && t[0] === 'dashboard') || (state.view === 'preview' && t[0] === 'profile') ? 'active' : '';
      if (isTab) return `<a class="${active}" data-go="${t[0]}">${U.icon(t[2])}<span>${t[1]}</span>${t[0] === 'requests' && n ? `<span class="tab-badge">${n}</span>` : ''}</a>`;
      return `<a class="${active}" data-go="${t[0]}">${t[1]}${t[0] === 'requests' && n ? ` (${n})` : ''}</a>`;
    };
    $('#tabbar').innerHTML = TABS.map(t => mk(t, true)).join('');
    $('#topnav').innerHTML = TABS.map(t => mk(t, false)).join('');
    $$('[data-go]').forEach(a => a.onclick = () => go(a.dataset.go));
  }
  function go(view, arg) {
    state.view = view; renderNav(); window.scrollTo(0, 0);
    ({ dashboard: vDash, requests: vRequests, planning: vPlanning, reviews: vReviews, profile: vProfile, revenus: vRevenus, pmessages: vMessages, preview: vPreview }[view] || vDash)(arg);
  }

  /* ---------- Appbar ---------- */
  $('#brand').innerHTML = U.logo();
  U.bellButton($('#btnBell'), 'proNotifs');
  function paintProfileBtn() { $('#btnProfile').innerHTML = U.av(pro.g, pro.av, 38); $('#btnProfile').onclick = () => go('profile'); }
  paintProfileBtn();
  $('#onlineToggle').onclick = function () {
    pro.online = !pro.online; D.Store.set('proProfile', pro);
    this.classList.toggle('on', pro.online);
    $('#onlineTxt').textContent = pro.online ? 'En ligne' : 'Hors ligne';
    U.toast(pro.online ? 'Vous êtes visible par les clients' : 'Vous êtes hors ligne', pro.online ? 'ok' : '');
  };

  /* ---------- helpers earnings ---------- */
  function missions() { return D.Store.get('proMissions', []); }
  function monthEarnings() {
    const m = new Date().getMonth();
    return missions().filter(x => x.status === 'done' && new Date(x.date).getMonth() === m).reduce((s, x) => s + x.gross, 0);
  }
  function weekMissions() {
    const now = new Date(); const in7 = D.addDays(now, 7);
    return missions().filter(x => { const d = new Date(x.date); return d >= new Date(now.toDateString()) && d <= in7 && x.status !== 'done'; });
  }
  function todayMissions() {
    const t = new Date().toDateString();
    return missions().filter(x => new Date(x.date).toDateString() === t).sort((a, b) => a.time.localeCompare(b.time));
  }
  const money = D.eur;

  /* ============ DASHBOARD ============ */
  function vDash() {
    const reqs = D.Store.get('proRequests', []);
    const today = todayMissions();
    const acceptRate = 94;
    app.innerHTML = `<section class="view">
      <div class="dash-hero mb-16">
        <div class="between" style="position:relative;z-index:1;align-items:flex-start">
          <div>
            <div style="opacity:.9;font-weight:600">${capitalize(new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
            <h1 style="color:#fff;font-size:1.7rem;margin:4px 0">Bonjour ${pro.first} 👋</h1>
            <div style="opacity:.95">${today.length ? `Vous avez <b>${today.length} mission${today.length > 1 ? 's' : ''}</b> aujourd'hui.` : "Pas de mission aujourd'hui — profitez-en !"}</div>
          </div>
          <div style="text-align:right"><div style="font-size:2rem;font-weight:800">${money(monthEarnings())}</div><div style="opacity:.9;font-size:.82rem">revenus ce mois</div></div>
        </div>
      </div>

      <div class="stat-grid mb-24">
        ${stat('wallet', money(monthEarnings()), 'Ce mois-ci', '+18 %')}
        ${stat('calendar', weekMissions().length, 'Missions cette semaine', '')}
        ${stat('star', pro.rating.toFixed(1), 'Note moyenne', pro.reviews + ' avis')}
        ${stat('checkC', acceptRate + ' %', "Taux d'acceptation", '')}
      </div>

      <div class="between mb-8"><h3>${U.icon('bell')} Nouvelles demandes ${reqs.length ? `<span class="badge badge-credit">${reqs.length}</span>` : ''}</h3>${reqs.length ? '<button class="btn btn-ghost btn-sm" data-go="requests">Tout voir</button>' : ''}</div>
      <div class="grid mb-24" style="gap:12px">
        ${reqs.slice(0, 2).map(reqCard).join('') || `<div class="card card-pad muted small">Aucune demande en attente pour l'instant.</div>`}
      </div>

      <div class="between mb-8"><h3>${U.icon('calendar')} Aujourd'hui</h3><button class="btn btn-ghost btn-sm" data-go="planning">Planning complet</button></div>
      <div class="agenda mb-24">${today.map(missionSlot).join('') || `<div class="card card-pad muted small">Rien de prévu aujourd'hui.</div>`}</div>

      <div class="stat-grid" style="grid-template-columns:repeat(2,1fr)">
        <button class="card card-pad between" data-go="revenus" style="cursor:pointer;text-align:left">
          <div class="flex gap-12" style="align-items:center"><span style="color:var(--teal-700)">${U.icon('wallet')}</span><div><b>Mes revenus</b><div class="tiny muted">Détail & déclaration CESU</div></div></div>${U.icon('chevR')}</button>
        <button class="card card-pad between" data-go="pmessages" style="cursor:pointer;text-align:left">
          <div class="flex gap-12" style="align-items:center"><span style="color:var(--coral-600)">${U.icon('chat')}</span><div><b>Messages</b><div class="tiny muted">${(D.Store.get('proThreads', []).reduce((s, t) => s + (t.unread || 0), 0)) || 'Aucun'} non lu(s)</div></div></div>${U.icon('chevR')}</button>
      </div>
    </section>`;
    wireGo();
    wireReqCards();
    wireSlots();
  }
  function stat(ic, v, k, trend) {
    return `<div class="stat"><div class="k">${U.icon(ic)} ${k}</div><div class="v">${v}</div>${trend ? `<div class="trend">${trend}</div>` : '<div class="trend" style="color:var(--muted)">&nbsp;</div>'}</div>`;
  }

  /* ============ REQUESTS (prise de commande) ============ */
  function vRequests() {
    const reqs = D.Store.get('proRequests', []);
    app.innerHTML = `<section class="view">
      <div class="between mb-8"><h1 style="font-size:1.7rem">Demandes reçues</h1><span class="badge badge-credit">${reqs.length}</span></div>
      <p class="muted mb-16">Acceptez les missions qui vous conviennent. Répondez vite : les clients choisissent souvent le premier à confirmer.</p>
      <div class="grid" style="gap:14px">${reqs.map(reqCard).join('') || emptyBox("Aucune demande en attente", "Restez en ligne et complétez votre profil pour recevoir plus de demandes.", 'bell')}</div>
    </section>`;
    wireReqCards();
  }
  function reqCard(r) {
    const s = D.svc(r.service);
    return `<div class="req ${r.new ? 'new' : ''}" data-req="${r.id}">
      <div class="between" style="align-items:flex-start">
        <div class="flex gap-12">${U.av(r.cg, r.cav, 50)}<div>
          <b>${U.esc(r.cname)}</b> ${r.new ? '<span class="badge badge-live"><span class="dot"></span>Nouveau</span>' : ''}
          <div class="tiny muted">${U.icon('pin')} ${r.hood} · ${r.dist.toFixed(1)} km</div></div></div>
        <div style="text-align:right"><b style="color:var(--teal-700)">${money(r.gross)}</b><div class="tiny muted">${r.dur} h</div></div>
      </div>
      <div class="flex gap-8 wrap">
        <span class="badge badge-teal">${s.short}</span>
        <span class="badge">${U.icon('calendar')} ${D.fmtDate(r.date)}</span>
        <span class="badge">${U.icon('clock')} ${r.time}</span>
      </div>
      <div class="card" style="background:var(--bg-2);border:none;padding:11px 13px;font-size:.9rem">${U.icon('quote')} ${U.esc(r.msg)}</div>
      <div class="actions">
        <button class="btn btn-outline btn-sm" data-act="msg" style="flex:0 0 auto">${U.icon('chat')}</button>
        <button class="btn btn-ghost btn-sm" data-act="refuse" style="flex:1">Refuser</button>
        <button class="btn btn-primary btn-sm" data-act="accept" style="flex:2">${U.icon('check')} Accepter</button>
      </div>
    </div>`;
  }
  function wireReqCards() {
    $$('[data-req]').forEach(c => {
      const r = D.Store.get('proRequests', []).find(x => x.id === c.dataset.req); if (!r) return;
      c.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
        const a = b.dataset.act;
        if (a === 'accept') acceptReq(r);
        else if (a === 'refuse') { removeReq(r.id); U.toast('Demande refusée'); go(state.view === 'dashboard' ? 'dashboard' : 'requests'); }
        else if (a === 'msg') openReqMessage(r);
      });
    });
  }
  function acceptReq(r) {
    const m = { id: 'm' + Date.now(), cname: r.cname, cg: r.cg, cav: r.cav, service: r.service, date: r.date, time: r.time, dur: r.dur, hood: r.hood, gross: r.gross, status: 'upcoming', address: r.hood + ', Bordeaux', note: r.msg };
    D.Store.push('proMissions', m);
    removeReq(r.id);
    U.confetti(); U.toast('Mission acceptée ✓ Ajoutée à votre planning', 'ok');
    go('planning');
  }
  function removeReq(id) { D.Store.set('proRequests', D.Store.get('proRequests', []).filter(x => x.id !== id)); }
  function openReqMessage(r) {
    U.modal(`<div class="sheet-head"><div class="flex gap-12" style="align-items:center">${U.av(r.cg, r.cav, 40)}<b>${U.esc(r.cname)}</b></div><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body"><div class="bubble them" style="margin-bottom:10px">${U.esc(r.msg)}</div>
      <label class="field"><span>Votre réponse</span><textarea class="input" id="rmsg" placeholder="Bonjour ${U.esc(r.cname.split(' ')[0])}, avec plaisir…"></textarea></label></div>
      <div class="sheet-foot"><button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" id="rsend">${U.icon('send')} Envoyer</button></div>`);
    $('#rsend').onclick = () => { U.closeModal(); U.toast('Message envoyé', 'ok'); };
  }

  /* ============ PLANNING ============ */
  function vPlanning(dayISO) {
    const now = new Date();
    const sel = dayISO ? new Date(dayISO) : now;
    const days = Array.from({ length: 15 }, (_, i) => D.addDays(now, i - 5)); // 5 jours passés → +9
    const ms = missions();
    const dayMissions = ms.filter(x => new Date(x.date).toDateString() === sel.toDateString()).sort((a, b) => a.time.localeCompare(b.time));
    app.innerHTML = `<section class="view">
      <h1 style="font-size:1.7rem" class="mb-16">Mon planning</h1>
      <div class="weekstrip mb-24">${days.map(d => {
        const has = ms.some(x => new Date(x.date).toDateString() === d.toDateString());
        const active = d.toDateString() === sel.toDateString();
        return `<button class="daybtn ${active ? 'active' : ''}" data-day="${d.toISOString()}"><span>${D.DAYS[d.getDay()]}</span><b>${d.getDate()}</b>${has ? `<div class="dotm"></div>` : '<div style="height:5px"></div>'}</button>`;
      }).join('')}</div>
      <div class="between mb-16"><h3>${capitalize(sel.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))}</h3><span class="muted small">${dayMissions.length} mission${dayMissions.length > 1 ? 's' : ''}</span></div>
      <div class="agenda">${dayMissions.map(missionSlot).join('') || emptyBox('Journée libre', 'Aucune mission prévue ce jour-là.', 'calendar')}</div>
    </section>`;
    $$('[data-day]').forEach(b => b.onclick = () => vPlanning(b.dataset.day));
    wireSlots();
    const strip = app.querySelector('.weekstrip'), act = strip && strip.querySelector('.active');
    if (strip && act) strip.scrollLeft = act.offsetLeft - strip.clientWidth / 2 + act.clientWidth / 2;
  }
  function missionSlot(m) {
    const s = D.svc(m.service);
    const done = m.status === 'done';
    return `<div class="slot ${s.color}" data-mission="${m.id}" style="cursor:pointer;${done ? 'opacity:.7' : ''}">
      <div class="time">${m.time}<small>${m.dur} h</small></div>
      <div style="flex:1">
        <div class="between"><span class="st">${s.short} · ${U.esc(m.cname)}</span><b class="small" style="color:var(--teal-700)">${money(m.gross)}</b></div>
        <div class="sm">${U.icon('pin')} ${U.esc(m.address || m.hood)} ${done ? '· <span style="color:var(--ok);font-weight:700">Terminée</span>' : ''}</div>
      </div>
    </div>`;
  }
  function wireSlots() {
    $$('[data-mission]').forEach(c => c.onclick = () => {
      const m = missions().find(x => x.id === c.dataset.mission); if (m) missionDetail(m);
    });
  }
  function missionDetail(m) {
    const s = D.svc(m.service);
    U.modal(`<div class="sheet-head"><div><b>${s.label}</b><div class="tiny muted">${D.fmtDate(m.date)} · ${m.time}</div></div><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body">
        <div class="flex gap-12 mb-16" style="align-items:center">${U.av(m.cg, m.cav, 52)}<div><b>${U.esc(m.cname)}</b><div class="tiny muted">Client</div></div>
        <span style="margin-left:auto" class="badge ${m.status === 'done' ? 'badge-ok' : 'badge-teal'}">${m.status === 'done' ? 'Terminée' : 'À venir'}</span></div>
        <div class="card card-pad mb-16">
          ${row('clock', 'Horaire', m.time + ' · ' + m.dur + ' h')}
          ${row('pin', 'Adresse', m.address || m.hood)}
          ${row('wallet', 'Votre rémunération', money(m.gross))}
          ${m.note ? row('info', 'Consignes', m.note) : ''}
        </div>
      </div>
      <div class="sheet-foot"><button class="btn btn-outline" id="mCall">${U.icon('phone')} Contacter</button>
      ${m.status === 'done'
        ? (m.crated ? '<button class="btn btn-ghost" disabled>★ Client noté</button>' : '<button class="btn btn-primary" id="mRate">' + U.icon('star') + ' Noter le client</button>')
        : '<button class="btn btn-primary" id="mDone">' + U.icon('check') + ' Marquer terminée</button>'}</div>`);
    $('#mCall') && ($('#mCall').onclick = () => U.toast('Appel simulé — prototype'));
    $('#mDone') && ($('#mDone').onclick = () => {
      const list = missions(); const it = list.find(x => x.id === m.id); if (it) it.status = 'done';
      D.Store.set('proMissions', list); U.closeModal(); U.toast('Mission marquée terminée ✓', 'ok'); go('planning');
    });
    $('#mRate') && ($('#mRate').onclick = () => rateClient(m));
  }
  function rateClient(m) {
    let rating = 5;
    U.modal(`<div class="sheet-head"><b>Noter ${U.esc(m.cname)}</b><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body">
        <div class="flex gap-12 mb-16" style="align-items:center">${U.av(m.cg, m.cav, 48)}<div><b>${U.esc(m.cname)}</b><div class="tiny muted">${D.svc(m.service).label} · ${D.fmtDate(m.date)}</div></div></div>
        <p class="muted small mb-8">Votre note aide les autres intervenants. Le client vous note aussi : c'est la confiance dans les deux sens.</p>
        <div class="center mb-16" id="cstars" style="font-size:30px">${[1, 2, 3, 4, 5].map(i => `<span class="rstar" data-s="${i}" style="cursor:pointer;color:var(--amber-500)">★</span>`).join('')}</div>
        <label class="field"><span>Commentaire (facultatif)</span><textarea class="input" id="ctext" placeholder="Accueil, clarté des consignes, ponctualité du paiement…"></textarea></label>
      </div>
      <div class="sheet-foot"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="csend">Publier</button></div>`);
    const paint = () => $$('#cstars .rstar').forEach(x => x.style.color = +x.dataset.s <= rating ? 'var(--amber-500)' : 'var(--line)');
    $$('#cstars .rstar').forEach(st => st.onclick = () => { rating = +st.dataset.s; paint(); });
    paint();
    $('#csend').onclick = () => {
      D.Store.push('proClientReviews', { cname: m.cname, cg: m.cg, cav: m.cav, r: rating, t: $('#ctext').value.trim(), when: "à l'instant" });
      const list = missions(); const it = list.find(x => x.id === m.id); if (it) it.crated = true; D.Store.set('proMissions', list);
      U.closeModal(); U.confetti(); U.toast('Merci, avis client publié ★', 'ok'); go('planning');
    };
  }
  function row(ic, k, v) { return `<div class="between" style="padding:8px 0;border-bottom:1px solid var(--line-2)"><span class="muted flex gap-8" style="align-items:center">${U.icon(ic)} ${k}</span><b style="text-align:right;max-width:62%">${U.esc(v)}</b></div>`; }

  /* ============ REVIEWS (avis / commentaires) ============ */
  function vReviews() {
    const reviews = D.Store.get('proReviews', []);
    const dist = [5, 4, 3, 2, 1].map(n => reviews.filter(r => r.r === n).length);
    const total = reviews.length || 1;
    app.innerHTML = `<section class="view">
      <h1 style="font-size:1.7rem" class="mb-16">Avis clients</h1>
      <div class="card card-pad mb-24">
        <div class="flex gap-24 wrap" style="align-items:center">
          <div class="center"><div class="rev-big">${pro.rating.toFixed(1)}</div>${U.stars(pro.rating)}<div class="tiny muted mt-4">${reviews.length} avis</div></div>
          <div class="bars" style="flex:1;min-width:200px">
            ${[5, 4, 3, 2, 1].map((n, i) => `<div class="bar-row"><span class="tiny b" style="width:12px">${n}</span>${U.icon('star', '', 1.6)}<div class="track"><div class="fill" style="width:${Math.round(dist[i] / total * 100)}%"></div></div><span class="tiny muted" style="width:20px">${dist[i]}</span></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="between mb-8"><h3>Ce que disent vos clients</h3></div>
      <div>${reviews.map(reviewRow).join('') || emptyBox('Pas encore d\'avis', 'Vos premiers avis apparaîtront ici après vos missions.', 'star')}</div>
      ${(() => { const cr = D.Store.get('proClientReviews', []); return cr.length ? `<div class="between mb-8 mt-24"><h3>Avis que vous avez laissés</h3></div><div>${cr.map(r => `<div class="review"><div class="rh">${U.av(r.cg, r.cav, 42)}<div><b>${U.esc(r.cname)}</b><div class="when">${U.esc(r.when)}</div></div><div style="margin-left:auto">${U.stars(r.r)}</div></div>${r.t ? `<p class="muted">${U.esc(r.t)}</p>` : ''}</div>`).join('')}</div>` : ''; })()}
    </section>`;
    $$('[data-reply]').forEach(b => b.onclick = () => replyReview(b.dataset.reply));
  }
  function reviewRow(r, i) {
    return `<div class="review"><div class="rh">${U.av(r.g, r.av, 42)}<div><b>${U.esc(r.name)}</b><div class="when">${r.when}</div></div><div style="margin-left:auto">${U.stars(r.r)}</div></div>
      <p class="muted">${U.esc(r.t)}</p>
      ${r.reply ? `<div class="card" style="background:var(--teal-50);border:none;padding:10px 13px;margin-top:8px"><b class="tiny" style="color:var(--teal-700)">Votre réponse</b><div class="small">${U.esc(r.reply)}</div></div>`
        : `<button class="btn btn-ghost btn-sm" data-reply="${i}" style="margin-top:6px">${U.icon('chat')} Répondre</button>`}</div>`;
  }
  function replyReview(i) {
    const reviews = D.Store.get('proReviews', []); const r = reviews[i]; if (!r) return;
    U.modal(`<div class="sheet-head"><b>Répondre à ${U.esc(r.name)}</b><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body"><div class="review" style="border:none">${U.stars(r.r)}<p class="muted mt-4">${U.esc(r.t)}</p></div>
      <label class="field"><span>Votre réponse publique</span><textarea class="input" id="repTxt" placeholder="Merci beaucoup pour votre retour…"></textarea></label></div>
      <div class="sheet-foot"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="repSend">Publier</button></div>`);
    $('#repSend').onclick = () => { const v = $('#repTxt').value.trim() || 'Merci beaucoup pour votre retour, à très vite !'; reviews[i].reply = v; D.Store.set('proReviews', reviews); U.closeModal(); U.toast('Réponse publiée', 'ok'); vReviews(); };
  }

  /* ============ PROFILE (intervenant) ============ */
  function vProfile() {
    const done = missions().filter(m => m.status === 'done').length + pro.done;
    app.innerHTML = `<section class="view" style="max-width:780px;margin-inline:auto">
      <div class="between mb-16"><h1 style="font-size:1.7rem">Mon profil</h1><button class="btn btn-outline btn-sm" data-go="preview">${U.icon('user')} Voir en public</button></div>

      <div class="card card-pad mb-16">
        <div class="flex gap-16" style="align-items:center">
          <div style="position:relative">${U.av(pro.g, pro.av, 76, true)}<button class="btn-icon btn-primary" style="position:absolute;bottom:-4px;right:-4px;width:30px;height:30px" id="edPhoto" title="Changer la photo">${U.icon('camera')}</button></div>
          <div style="flex:1">
            <div class="between"><b style="font-size:1.15rem">${pro.first} ${pro.last} ${pro.verified ? U.icon('badge', 'v') : ''}</b></div>
            <div class="tiny muted">${U.icon('pin')} ${pro.hood}, ${pro.city} · ${pro.age} ans</div>
            <div class="flex gap-12 mt-8 wrap">${U.ratingInline(pro.rating, pro.reviews)}<span class="badge badge-ok">${done} missions</span></div>
          </div>
        </div>
        <div class="flex gap-8 wrap mt-16">
          <span class="badge badge-verified">${U.icon('shield')} Identité vérifiée</span>
          ${pro.tags.map(t => `<span class="badge">${U.esc(t)}</span>`).join('')}
        </div>
      </div>

      <div class="card card-pad mb-16">
        <div class="between mb-8"><h3>Description</h3><button class="btn btn-ghost btn-sm" id="edBio">${U.icon('edit')} Modifier</button></div>
        <p class="muted">${U.esc(pro.bio)}</p>
      </div>

      <div class="card card-pad mb-16">
        <div class="between mb-8"><h3>Services & tarifs</h3><button class="btn btn-ghost btn-sm" id="edSvc">${U.icon('edit')} Gérer</button></div>
        ${pro.services.map(k => { const s = D.svc(k); return `<div class="svc-edit"><span style="width:38px;height:38px;border-radius:10px;background:var(--teal-50);color:var(--teal-700);display:flex;align-items:center;justify-content:center">${U.svcIcon(k)}</span><div style="flex:1"><b>${s.label}</b>${s.credit ? '<div class="tiny" style="color:var(--coral-600);font-weight:700">éligible crédit d\'impôt 50 %</div>' : ''}</div><b>${pro.rate} €/h</b></div>`; }).join('')}
      </div>

      <div class="card card-pad mb-16">
        <h3 class="mb-8">Zone d'intervention</h3>
        <div class="between"><span class="muted">${U.icon('pin')} Autour de ${pro.hood}</span><b>${pro.radius} km</b></div>
        <input type="range" min="2" max="30" value="${pro.radius}" id="radius" style="width:100%;margin-top:10px;accent-color:var(--teal-600)">
      </div>

      <div class="card card-pad mb-16">
        <div class="between mb-8"><h3>Mes disponibilités</h3><span class="tiny muted">${U.icon('info')} vues par les clients</span></div>
        <p class="muted small mb-16">Quand un client cherche une date et un moment, il tombe sur vous uniquement si vous êtes libre. Touchez pour activer.</p>
        <div id="availEditor">
          ${[1, 2, 3, 4, 5, 6, 0].map(di => `<div class="between" style="padding:9px 0;border-bottom:1px solid var(--line-2);gap:10px;flex-wrap:wrap">
            <b style="width:42px">${D.DAYS[di]}</b>
            <div class="flex gap-6 wrap" style="flex:1;justify-content:flex-end">
              ${D.PERIODS.map(pr => `<button class="chip ${(pro.av7[di] || '').indexOf(pr.letter) > -1 ? 'active' : ''}" data-day="${di}" data-p="${pr.letter}">${pr.label}</button>`).join('')}
            </div></div>`).join('')}
        </div>
        <div class="tiny muted mt-8" id="availSummary"></div>
      </div>

      <div class="card card-pad mb-16">
        <div class="between mb-16"><h3>Galerie photo</h3><button class="btn btn-ghost btn-sm" id="addPhoto">${U.icon('plus')} Ajouter</button></div>
        <div class="gallery-edit">${pro.gallery.map(g => `<img src="${D.IMG.u(g, 240, 240)}" alt="">`).join('')}</div>
      </div>

      <div class="card card-pad mb-16" style="background:var(--teal-50);border-color:var(--teal-100)">
        <div class="flex gap-12"><span style="color:var(--teal-700)">${U.icon('shield')}</span><div class="small"><b>Déclaration gérée pour vous.</b> Vos missions sont déclarées via le CESU : pas d'entreprise à créer, paiement garanti sous 48 h après la prestation.</div></div>
      </div>

      <button class="btn btn-outline btn-block mb-16" id="btnOnb">${U.icon('user')} Relancer l'assistant d'inscription</button>
      <button class="btn btn-ghost btn-block" id="resetDemo" style="color:var(--danger)">${U.icon('logout')} Réinitialiser la démo</button>
    </section>`;
    wireGo();
    $('#btnOnb').onclick = startOnboarding;
    $('#edBio').onclick = editBio;
    $('#edSvc').onclick = editServices;
    $('#edPhoto').onclick = () => U.toast('Changer la photo — prototype');
    if ($('#addPhoto')) $('#addPhoto').onclick = () => U.toast('Import photo — prototype');
    $('#radius').oninput = e => { pro.radius = +e.target.value; D.Store.set('proProfile', pro); e.target.previousElementSibling && (e.target.previousElementSibling.querySelector('b').textContent = pro.radius + ' km'); };
    const paintAvailSummary = () => {
      const nSlots = pro.av7.reduce((s, c) => s + (c || '').length, 0);
      const nDays = pro.av7.filter(c => c && c.length).length;
      $('#availSummary').innerHTML = nSlots ? `${U.icon('checkC')} ${nDays} jour${nDays > 1 ? 's' : ''} · ${nSlots} créneau${nSlots > 1 ? 'x' : ''} ouverts par semaine` : '⚠️ Aucune disponibilité — vous n\'apparaîtrez pas dans les recherches.';
    };
    paintAvailSummary();
    $$('#availEditor .chip').forEach(ch => ch.onclick = () => {
      const di = +ch.dataset.day, L = ch.dataset.p; let c = pro.av7[di] || '';
      c = c.indexOf(L) > -1 ? c.replace(L, '') : c + L;
      pro.av7[di] = ['M', 'A', 'S'].filter(x => c.indexOf(x) > -1).join(''); // garder l'ordre M,A,S
      D.Store.set('proProfile', pro); ch.classList.toggle('active'); paintAvailSummary();
    });
    $('#resetDemo').onclick = () => { if (confirm('Réinitialiser toutes les données de démonstration ?')) { D.Store.reset(); D.seed(); location.reload(); } };
  }
  function editBio() {
    U.modal(`<div class="sheet-head"><b>Modifier ma description</b><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body"><label class="field"><span>Présentez-vous aux clients</span><textarea class="input" id="bioTxt" style="min-height:160px">${U.esc(pro.bio)}</textarea></label>
      <p class="tiny muted">Une bonne description augmente vos réservations : parlez de votre expérience, votre sérieux, vos disponibilités.</p></div>
      <div class="sheet-foot"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="bioSave">Enregistrer</button></div>`);
    $('#bioSave').onclick = () => { pro.bio = $('#bioTxt').value; D.Store.set('proProfile', pro); U.closeModal(); U.toast('Description mise à jour', 'ok'); vProfile(); };
  }
  function editServices() {
    U.modal(`<div class="sheet-head"><b>Mes services & tarif</b><button class="x-btn" data-close>${U.icon('x')}</button></div>
      <div class="sheet-body">
        <label class="field"><span>Tarif horaire (€ / h)</span><input class="input" type="number" id="svRate" value="${pro.rate}" min="12" max="60"></label>
        <span class="field"><span>Services proposés</span></span>
        ${D.SERVICES.filter(s => s.key !== 'animaux' || true).map(s => `<label class="between" style="padding:10px 0;border-bottom:1px solid var(--line-2);cursor:pointer"><span class="flex gap-8" style="align-items:center"><span style="width:20px">${U.svcIcon(s.key)}</span>${s.label}</span><input type="checkbox" class="svChk" value="${s.key}" ${pro.services.includes(s.key) ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--teal-600)"></label>`).join('')}
      </div>
      <div class="sheet-foot"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="svSave">Enregistrer</button></div>`);
    $('#svSave').onclick = () => {
      pro.rate = +$('#svRate').value || pro.rate;
      const sel = $$('.svChk').filter(c => c.checked).map(c => c.value);
      if (sel.length) pro.services = sel;
      D.Store.set('proProfile', pro); U.closeModal(); U.toast('Services mis à jour', 'ok'); vProfile();
    };
  }

  /* ============ PUBLIC PREVIEW ============ */
  function vPreview() {
    const p = pro; const g = p.gallery;
    app.innerHTML = `<section class="view">
      <button class="btn btn-ghost btn-sm mb-16" data-go="profile">${U.icon('chevL')} Retour à l'édition</button>
      <div class="card card-pad mb-16" style="background:var(--amber-50);border-color:var(--amber-500)"><div class="flex gap-8 small"><span style="color:var(--warn)">${U.icon('info')}</span> Aperçu de votre profil tel que les clients le voient.</div></div>
      <div class="gal mb-24">${[0, 1, 2, 3, 1].map(i => `<img src="${D.IMG.u(g[i] || g[0], 700, 600)}" alt="">`).join('')}</div>
      <div class="pv-head mb-16">${U.av(p.g, p.av, 76, true)}<div style="flex:1"><h1 style="font-size:1.5rem">${p.first} ${p.last} ${U.icon('badge', 'v')}</h1>
        <div class="meta muted">${U.icon('pin')} ${p.hood}, ${p.city} · ${p.age} ans</div>
        <div class="flex gap-12 mt-8 wrap">${U.ratingInline(p.rating, p.reviews)}<span class="badge badge-ok">${p.done} missions</span></div></div></div>
      <div class="flex gap-8 wrap mb-16">${p.tags.map(t => `<span class="badge">${U.esc(t)}</span>`).join('')}${p.langs.map(l => `<span class="badge">${U.icon('lang')} ${l}</span>`).join('')}</div>
      <h3 class="mb-8">À propos</h3><p class="muted mb-24">${U.esc(p.bio)}</p>
      <h3 class="mb-16">Prestations</h3>
      <div class="grid mb-24" style="gap:10px">${p.services.map(k => { const s = D.svc(k); return `<div class="card card-pad between"><b>${s.label}</b>${U.priceBlock(p.rate, s.credit, '/h')}</div>`; }).join('')}</div>
      <h3 class="mb-16">Disponibilités</h3>
      <div class="weekstrip">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = D.addDays(new Date(), i); const a = D.availDay(p, d.getDay()); const none = !a.matin && !a.aprem && !a.soir; return `<div class="daybtn" style="width:66px;padding:9px 4px;cursor:default;${none ? 'opacity:.5' : ''}"><span>${D.DAYS[d.getDay()]}</span><b>${d.getDate()}</b>${D.PERIODS.map(pr => `<span style="display:block;font-size:.62rem;font-weight:800;padding:2px 0;margin-top:3px;border-radius:5px;${a[pr.key] ? 'background:var(--teal-50);color:var(--teal-700)' : 'color:var(--faint);opacity:.45'}">${pr.abbr}</span>`).join('')}</div>`; }).join('')}</div>
    </section>`;
    wireGo();
  }

  /* ============ REVENUS ============ */
  function vRevenus() {
    const ms = missions();
    const done = ms.filter(m => m.status === 'done');
    const total = done.reduce((s, m) => s + m.gross, 0);
    const commission = total * 0.15;
    const byS = {};
    done.forEach(m => byS[m.service] = (byS[m.service] || 0) + m.gross);
    const max = Math.max(1, ...Object.values(byS));
    app.innerHTML = `<section class="view" style="max-width:760px;margin-inline:auto">
      <button class="btn btn-ghost btn-sm mb-16" data-go="dashboard">${U.icon('chevL')} Retour</button>
      <h1 style="font-size:1.7rem" class="mb-16">Mes revenus</h1>
      <div class="dash-hero mb-24" style="background:linear-gradient(135deg,#0b8073,#12b39b)">
        <div style="opacity:.9;position:relative;z-index:1">Ce mois-ci (net encaissé)</div>
        <div style="font-size:2.4rem;font-weight:800;position:relative;z-index:1">${money(monthEarnings())}</div>
        <div style="opacity:.9;position:relative;z-index:1" class="small">${done.length} missions réalisées · versé sous 48 h</div>
      </div>
      <div class="card card-pad mb-16">
        <h3 class="mb-16">Répartition par service</h3>
        <div class="bars">${Object.keys(byS).map(k => `<div class="bar-row"><span class="tiny b" style="width:90px">${D.svc(k).short}</span><div class="track"><div class="fill" style="width:${Math.round(byS[k] / max * 100)}%;background:var(--teal-500)"></div></div><span class="tiny muted" style="width:56px;text-align:right">${money(byS[k])}</span></div>`).join('') || '<div class="muted small">Aucune mission terminée pour l\'instant.</div>'}</div>
      </div>
      <div class="card card-pad mb-16">
        <div class="between"><span class="muted">Total des prestations</span><b>${money(total)}</b></div>
        <div class="between mt-8"><span class="muted">Commission illiko (15 %)</span><b>− ${money(commission)}</b></div>
        <hr class="hr" style="margin:10px 0">
        <div class="between"><b>Vous percevez</b><b style="color:var(--teal-700);font-size:1.2rem">${money(total - commission)}</b></div>
      </div>
      <div class="card card-pad" style="background:var(--teal-50);border-color:var(--teal-100)">
        <div class="flex gap-12"><span style="color:var(--teal-700)">${U.icon('shield')}</span><div class="small"><b>Tout est déclaré.</b> Vos revenus sont déclarés automatiquement via le CESU. Vous recevez un récapitulatif chaque mois — aucune démarche de votre côté.</div></div>
      </div>
    </section>`;
    wireGo();
  }

  /* ============ MESSAGES (pro) ============ */
  function vMessages(openId) {
    const threads = D.Store.get('proThreads', []);
    if (!threads.length) { app.innerHTML = `<section class="view"><button class="btn btn-ghost btn-sm mb-16" data-go="dashboard">${U.icon('chevL')} Retour</button><h1 style="font-size:1.7rem">Messages</h1>${emptyBox('Aucune conversation', 'Vos échanges avec les clients apparaîtront ici.', 'chat')}</section>`; wireGo(); return; }
    const active = threads.find(t => t.id === openId) || threads[0];
    active.unread = 0; D.Store.set('proThreads', threads);
    app.innerHTML = `<section class="view">
      <button class="btn btn-ghost btn-sm mb-16" data-go="dashboard">${U.icon('chevL')} Retour</button>
      <h1 style="font-size:1.7rem" class="mb-16">Messages</h1>
      <div class="scroll-x mb-16">${threads.map(t => `<div class="thread ${t.id === active.id ? 'active' : ''}" data-thread="${t.id}" style="flex:0 0 220px;border:1px solid var(--line);border-radius:var(--r-md)">${U.av(t.cg, t.cav, 44)}<div style="min-width:0"><b>${U.esc(t.cname)}</b><div class="tiny muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px">${t.msgs.length ? U.esc(t.msgs[t.msgs.length - 1].t) : ''}</div></div></div>`).join('')}</div>
      <div class="card card-pad">
        <div class="flex gap-12 mb-16" style="align-items:center">${U.av(active.cg, active.cav, 46)}<b>${U.esc(active.cname)}</b></div>
        <div style="display:flex;flex-direction:column;height:52vh">
          <div class="chatlog" id="plog" style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px">${active.msgs.map(m => `<div class="bubble ${m.me ? 'me' : 'them'}">${U.esc(m.t)}<div class="tiny" style="opacity:.6;margin-top:2px">${m.at || ''}</div></div>`).join('')}</div>
          <div class="flex gap-8" style="padding-top:10px;border-top:1px solid var(--line)"><input class="input" id="pin" placeholder="Répondre au client…"><button class="btn btn-primary" id="psend">${U.icon('send')}</button></div>
        </div>
      </div>
    </section>`;
    wireGo();
    $$('[data-thread]').forEach(c => c.onclick = () => vMessages(c.dataset.thread));
    const send = () => {
      const v = $('#pin').value.trim(); if (!v) return;
      active.msgs.push({ me: true, t: v, at: nowTime() }); D.Store.set('proThreads', threads);
      setTimeout(() => { const th = D.Store.get('proThreads', []); const a = th.find(x => x.id === active.id); a.msgs.push({ me: false, t: 'Merci Léa, c\'est parfait 🙂', at: nowTime() }); D.Store.set('proThreads', th); if (state.view === 'pmessages') vMessages(active.id); }, 1000);
      vMessages(active.id);
    };
    $('#psend').onclick = send; $('#pin').onkeydown = e => { if (e.key === 'Enter') send(); };
    const log = $('#plog'); if (log) log.scrollTop = log.scrollHeight;
  }

  /* ============ ONBOARDING (inscription guidée) ============ */
  let onb = null;
  function startOnboarding() {
    onb = { first: '', last: '', age: '', hood: 'Chartrons', services: [], rate: 22, av7: ['', '', '', '', '', '', ''], bio: '', idOk: false };
    renderOnb(1);
  }
  const ONB_STEPS = 5;
  function renderOnb(step) {
    const o = onb;
    const bar = `<div class="steps">${Array.from({ length: ONB_STEPS }, (_, i) => `<div class="s ${step >= i + 1 ? 'done' : ''}"></div>`).join('')}</div>`;
    const head = `<div class="sheet-head"><div class="flex gap-12" style="align-items:center">${U.logoMark(30)}<div><b>Devenir intervenant</b><div class="tiny muted">Étape ${step} sur ${ONB_STEPS}</div></div></div><button class="x-btn" data-close>${U.icon('x')}</button></div>`;
    let body = '', foot = '';
    const back = step > 1 ? `<button class="btn btn-ghost" id="oBack">${U.icon('chevL')} Retour</button>` : '<span></span>';

    if (step === 1) {
      body = `<div class="sheet-body">${bar}
        <h3 class="mb-8">Bienvenue 👋</h3><p class="muted mb-16">Quelques minutes pour créer votre profil et recevoir vos premières missions près de chez vous — déclaré, sans paperasse.</p>
        <div class="flex gap-12" style="flex-wrap:wrap">
          <label class="field" style="flex:1;min-width:130px"><span>Prénom</span><input class="input" id="oF" value="${U.esc(o.first)}" placeholder="Camille"></label>
          <label class="field" style="flex:1;min-width:130px"><span>Nom</span><input class="input" id="oL" value="${U.esc(o.last)}" placeholder="D."></label>
        </div>
        <div class="flex gap-12" style="flex-wrap:wrap">
          <label class="field" style="flex:1;min-width:130px"><span>Âge</span><input class="input" type="number" id="oA" value="${U.esc(o.age)}" min="16" max="80" placeholder="22"></label>
          <label class="field" style="flex:1;min-width:130px"><span>Quartier</span><select class="input" id="oH">${D.HOODS.map(h => `<option ${o.hood === h ? 'selected' : ''}>${h}</option>`).join('')}</select></label>
        </div></div>`;
      foot = `<div class="sheet-foot">${back}<button class="btn btn-primary" id="oNext">Continuer ${U.icon('arrowR')}</button></div>`;
    } else if (step === 2) {
      body = `<div class="sheet-body">${bar}
        <h3 class="mb-8">Vos services</h3><p class="muted mb-16">Que proposez-vous ? (plusieurs choix possibles)</p>
        <div class="flex gap-8 wrap mb-16" id="oSvc">${D.SERVICES.map(s => `<button class="chip ${o.services.includes(s.key) ? 'active' : ''}" data-k="${s.key}"><span style="width:16px;display:inline-flex">${U.svcIcon(s.key)}</span>${s.short}</button>`).join('')}</div>
        <label class="field"><span>Votre tarif horaire</span>
          <div class="between"><input type="range" id="oRate" min="14" max="45" value="${o.rate}" style="flex:1;accent-color:var(--teal-600)"><b id="oRateV" style="width:120px;text-align:right">${o.rate} €/h · ${D.eur(o.rate / 2)} net</b></div>
          <span class="tiny muted">Le client ne paie que la moitié grâce au crédit d'impôt.</span></label></div>`;
      foot = `<div class="sheet-foot">${back}<button class="btn btn-primary" id="oNext">Continuer ${U.icon('arrowR')}</button></div>`;
    } else if (step === 3) {
      body = `<div class="sheet-body">${bar}
        <h3 class="mb-8">Vos disponibilités</h3><p class="muted mb-16">Cochez vos créneaux : les clients ne vous verront que quand vous êtes libre.</p>
        <div id="oAvail">${[1, 2, 3, 4, 5, 6, 0].map(di => `<div class="between" style="padding:8px 0;border-bottom:1px solid var(--line-2);gap:10px;flex-wrap:wrap"><b style="width:42px">${D.DAYS[di]}</b><div class="flex gap-6 wrap" style="flex:1;justify-content:flex-end">${D.PERIODS.map(pr => `<button class="chip ${(o.av7[di] || '').includes(pr.letter) ? 'active' : ''}" data-day="${di}" data-p="${pr.letter}">${pr.label}</button>`).join('')}</div></div>`).join('')}</div></div>`;
      foot = `<div class="sheet-foot">${back}<button class="btn btn-primary" id="oNext">Continuer ${U.icon('arrowR')}</button></div>`;
    } else if (step === 4) {
      body = `<div class="sheet-body">${bar}
        <h3 class="mb-8">Photo & présentation</h3><p class="muted mb-16">Un profil complet inspire confiance et rapporte plus de missions.</p>
        <div class="flex gap-16 mb-16" style="align-items:center">
          <div style="width:72px;height:72px;border-radius:50%;background:var(--bg-2);display:flex;align-items:center;justify-content:center;color:var(--muted)">${U.icon('camera')}</div>
          <button class="btn btn-outline btn-sm" id="oPhoto">${U.icon('camera')} Ajouter une photo</button>
        </div>
        <label class="field"><span>Présentez-vous</span><textarea class="input" id="oBio" style="min-height:120px" placeholder="Étudiant(e), sérieux(se), disponible en soirée et le week-end…">${U.esc(o.bio)}</textarea></label></div>`;
      foot = `<div class="sheet-foot">${back}<button class="btn btn-primary" id="oNext">Continuer ${U.icon('arrowR')}</button></div>`;
    } else {
      const nSlots = o.av7.reduce((s, c) => s + (c || '').length, 0);
      body = `<div class="sheet-body">${bar}
        <h3 class="mb-8">Vérification & c'est parti</h3>
        <div class="card card-pad mb-16">
          ${sumRow('user', 'Profil', (o.first || '—') + ' ' + o.last + (o.age ? ' · ' + o.age + ' ans' : ''))}
          ${sumRow('grid', 'Services', o.services.length ? o.services.map(k => D.svc(k).short).join(', ') : '—')}
          ${sumRow('euro', 'Tarif', o.rate + ' €/h')}
          ${sumRow('calendar', 'Disponibilités', nSlots + ' créneaux / semaine')}
        </div>
        <label class="between card card-pad" style="cursor:pointer"><span class="flex gap-12" style="align-items:center">${U.icon('shield')}<span><b>Vérification d'identité</b><div class="tiny muted">Pièce d'identité (simulée pour la démo)</div></span></span><input type="checkbox" id="oId" ${o.idOk ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--teal-600)"></label>
        <p class="tiny muted mt-8">En validant, vos missions seront déclarées via le CESU. Aucune entreprise à créer.</p></div>`;
      foot = `<div class="sheet-foot">${back}<button class="btn btn-primary btn-lg" id="oFinish">${U.icon('check')} Créer mon profil</button></div>`;
    }
    U.modal(head + body + foot);
    if ($('#oBack')) $('#oBack').onclick = () => renderOnb(step - 1);
    if (step === 1) $('#oNext').onclick = () => { onb.first = $('#oF').value; onb.last = $('#oL').value; onb.age = $('#oA').value; onb.hood = $('#oH').value; renderOnb(2); };
    if (step === 2) { $$('#oSvc [data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; onb.services.includes(k) ? onb.services = onb.services.filter(x => x !== k) : onb.services.push(k); b.classList.toggle('active'); }); $('#oRate').oninput = e => { onb.rate = +e.target.value; $('#oRateV').textContent = onb.rate + ' €/h · ' + D.eur(onb.rate / 2) + ' net'; }; $('#oNext').onclick = () => { if (!onb.services.length) { U.toast('Choisissez au moins un service'); return; } renderOnb(3); }; }
    if (step === 3) { $$('#oAvail .chip').forEach(ch => ch.onclick = () => { const di = +ch.dataset.day, L = ch.dataset.p; let c = onb.av7[di] || ''; c = c.includes(L) ? c.replace(L, '') : c + L; onb.av7[di] = ['M', 'A', 'S'].filter(x => c.includes(x)).join(''); ch.classList.toggle('active'); }); $('#oNext').onclick = () => renderOnb(4); }
    if (step === 4) { $('#oPhoto') && ($('#oPhoto').onclick = () => U.toast('Import photo — prototype')); $('#oNext').onclick = () => { onb.bio = $('#oBio').value; renderOnb(5); }; }
    if (step === 5) { $('#oId').onchange = e => onb.idOk = e.target.checked; $('#oFinish').onclick = finishOnboarding; }
  }
  function sumRow(ic, k, v) { return `<div class="between" style="padding:7px 0;border-bottom:1px solid var(--line-2)"><span class="muted flex gap-8" style="align-items:center">${U.icon(ic)} ${k}</span><b style="text-align:right;max-width:62%">${U.esc(v)}</b></div>`; }
  function finishOnboarding() {
    const o = onb;
    if (!o.idOk) { U.toast('Cochez la vérification d\'identité pour continuer'); return; }
    pro = Object.assign(pro, {
      first: o.first || pro.first, last: o.last || pro.last, age: +o.age || pro.age, hood: o.hood,
      services: o.services.length ? o.services : pro.services, rate: o.rate,
      av7: o.av7.some(c => c) ? o.av7 : pro.av7, bio: o.bio || pro.bio, verified: true, idChecked: true, online: true
    });
    D.Store.set('proProfile', pro);
    U.closeModal(); U.confetti(); U.toast('Bienvenue chez illiko ! Votre profil est en ligne 🎉', 'ok');
    paintProfileBtn(); go('dashboard');
  }

  /* ---------- utils ---------- */
  function wireGo() { $$('[data-go]').forEach(a => { if (!a.closest('#tabbar') && !a.closest('#topnav')) a.onclick = () => go(a.dataset.go); }); }
  function emptyBox(t, s, ic) { return `<div class="empty">${U.icon(ic || 'search')}<h3>${t}</h3><p>${s}</p></div>`; }
  function reviewRowClient() {}
  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function nowTime() { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

  const st = document.createElement('style'); st.textContent = '.ic.v{color:var(--teal-600);width:1.05em;height:1.05em;vertical-align:-2px}'; document.head.appendChild(st);
  go('dashboard');
  if (new URLSearchParams(location.search).get('onboarding')) setTimeout(startOnboarding, 250);
  window.__proOnboarding = startOnboarding;
})();
