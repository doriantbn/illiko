/* ILLIKO — landing.js */
(function () {
  'use strict';
  const D = window.ILLIKO, U = window.UI, $ = U.qs, $$ = U.qsa;

  /* Logos & petites icônes */
  $('#navlogo').innerHTML = U.logo();
  $('#ftlogo').outerHTML = U.logo();
  ['ar1', 'ar2', 'ar3'].forEach(id => { const e = $('#' + id); if (e) e.innerHTML = U.icon('arrowR'); });
  $('#fa').innerHTML = U.icon('sparkles'); $('#fb').innerHTML = U.icon('euro'); $('#fc').innerHTML = U.icon('shield');
  ['ci1', 'ci2', 'ci3'].forEach(id => $('#' + id).innerHTML = U.icon('checkC'));

  /* Hero avatars + rating */
  const heroAv = [D.provider('p1'), D.provider('p7'), D.provider('p3'), D.provider('p12'), D.provider('p2')];
  $('#heroAvatars').innerHTML = heroAv.map(p => U.av(p.g, p.av, 38)).join('');
  $('#heroRating').innerHTML = `<b style="color:var(--ink)">4,9/5</b> · plus de 2 300 avis vérifiés`;

  /* Services grid */
  $('#svcGrid').innerHTML = D.SERVICES.map(s => `
    <a class="cat-tile" href="client.html?service=${s.key}" aria-label="${s.label}">
      <img src="${D.IMG.u(s.img[0], 520, 520)}" alt="${s.label}" loading="lazy">
      <div class="ov"></div>
      <span class="credit-pill">${s.credit ? "−50 % crédit d'impôt" : 'Sans agrément'}</span>
      <div class="lab"><b>${s.short}</b><span>dès ${D.eur(D.net(s.rate, s.credit))}/h${s.credit ? '' : ''}</span></div>
    </a>`).join('');

  /* Comment ça marche */
  const HIW = {
    client: [
      ['search', 'Dites votre besoin', 'Choisissez un service, une date et une adresse. Même pour ce soir.'],
      ['users', 'Choisissez la bonne personne', 'Comparez les profils vérifiés, les avis et les tarifs. Réservez en un clic.'],
      ['checkC', 'Détendez-vous', 'Paiement sécurisé, crédit d\'impôt déduit, prestation suivie dans l\'app.']
    ],
    pro: [
      ['user', 'Créez votre profil', 'Services, tarifs, zone et disponibilités. C\'est prêt en quelques minutes.'],
      ['bell', 'Recevez des demandes', 'Acceptez les missions près de chez vous et gérez votre planning.'],
      ['wallet', 'Soyez payé, sans paperasse', 'Paiement garanti et déclaration CESU gérée pour vous.']
    ]
  };
  function renderHiw(which) {
    $('#hiwSteps').innerHTML = HIW[which].map((s, i) => `
      <div class="step">
        <div class="n">${U.icon(s[0])}</div>
        <h3>${i + 1}. ${s[1]}</h3>
        <p class="muted">${s[2]}</p>
      </div>`).join('');
    $('#hiwTitle').textContent = which === 'client' ? 'Réservé en 3 étapes' : 'Lancez-vous en 3 étapes';
  }
  $$('#hiwSeg button').forEach(b => b.addEventListener('click', () => {
    $$('#hiwSeg button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); renderHiw(b.dataset.hiw);
  }));
  renderHiw('client');

  /* Bullets interfaces */
  const cliB = ['Recherche & filtres par service', 'Profils vérifiés, photos & avis', 'Réservation + planning récurrent', 'Crédit d\'impôt déduit au paiement', 'Messagerie avec l\'intervenant', 'Profil personnel façon Airbnb'];
  const proB = ['Prise de commande en temps réel', 'Planning & agenda de la semaine', 'Profil, description & galerie photo', 'Avis clients & réputation', 'Suivi des revenus', 'Disponibilités en un geste'];
  $('#ifaceClient').innerHTML = cliB.map(t => `<li><span class="ic">${U.icon('check')}</span>${t}</li>`).join('');
  $('#ifacePro').innerHTML = proB.map(t => `<li><span class="ic">${U.icon('check')}</span>${t}</li>`).join('');

  /* Confiance */
  const TRUST = [
    ['shield', 'Identité vérifiée', 'Pièce d\'identité et références contrôlées avant la première mission.'],
    ['star', 'Avis authentiques', 'Notés après chaque prestation, par le client comme par l\'intervenant.'],
    ['lock', 'Paiement sécurisé', 'Votre paiement est bloqué et libéré une fois la prestation réalisée.'],
    ['badge', 'Assurance incluse', 'Responsabilité civile professionnelle sur chacune des missions.']
  ];
  $('#trustGrid').innerHTML = TRUST.map(t => `
    <div class="tcard"><div class="ic">${U.icon(t[0])}</div><h3 style="font-size:1.05rem">${t[1]}</h3><p class="muted small mt-4">${t[2]}</p></div>`).join('');

  /* Témoignages */
  const TESTIS = [
    ['Marie L.', 'f', 41, 'Chartrons', 'Ménage hebdo', 'Camille est adorable et méticuleuse. Le crédit d\'impôt déduit direct, c\'est bluffant. Je ne reviendrai jamais en arrière.'],
    ['Antoine R.', 'm', 60, 'Caudéran', 'Aide aux aînés', 'Inès accompagne ma mère chaque semaine. Douceur, sérieux, ponctualité. Un vrai soulagement pour toute la famille.'],
    ['Sophie B.', 'f', 25, 'Nansouty', 'Garde d\'enfants', 'Réservé Léa la veille pour le lendemain soir. Mes enfants l\'adorent déjà. Simple et rassurant.'],
    ['Karim T.', 'm', 33, 'Talence', 'Jardinage', 'Lucas a redonné vie à mon jardin en 3 h. Bon conseil et matériel pro. Je le reprends tous les mois.'],
    ['Élodie M.', 'f', 30, 'Le Bouscat', 'Repassage', 'Le panier de linge qui me hantait… réglé ! Chloé repasse mieux qu\'un pressing. Merci illiko.']
  ];
  $('#testis').innerHTML = TESTIS.map(t => `
    <div class="tmcard">
      <div class="q">${U.icon('quote')}</div>
      <p style="margin:10px 0 16px;font-weight:600">${t[5]}</p>
      <div class="flex gap-12" style="align-items:center">
        ${U.av(t[1], t[2], 44)}
        <div><b>${t[0]}</b><div class="muted small">${t[4]} · ${t[3]}</div></div>
      </div>
    </div>`).join('');

  /* FAQ */
  const FAQ = [
    ['Comment fonctionne le crédit d\'impôt de 50 % ?', 'Les services à la personne (ménage, garde d\'enfants de +3 ans, jardinage, aide aux aînés…) ouvrent droit à un crédit d\'impôt de 50 % des sommes versées, jusqu\'à 6 000 € par an (article 199 sexdecies du CGI). illiko intègre l\'avance immédiate de l\'URSSAF pour vous.'],
    ['Est-ce vraiment déduit tout de suite ?', 'Oui. Grâce à l\'avance immédiate, les 50 % sont retirés au moment du paiement : vous ne réglez que la moitié, sans attendre votre déclaration d\'impôts l\'année suivante.'],
    ['Les intervenants sont-ils vérifiés ?', 'Chaque intervenant passe une vérification d\'identité. Les avis croisés, le paiement sécurisé et l\'assurance responsabilité civile complètent le dispositif de confiance.'],
    ['Puis-je réserver en dernière minute ?', 'C\'est même notre spécialité. La géolocalisation et les disponibilités en temps réel permettent de trouver quelqu\'un pour aujourd\'hui ou demain.'],
    ['Comment devenir intervenant ?', 'Ouvrez l\'espace intervenant, créez votre profil (services, tarifs, zone, disponibilités) et recevez vos premières demandes. La déclaration est simplifiée via le CESU : pas besoin de créer d\'entreprise.'],
    ['Quelles villes sont couvertes ?', 'Nous démarrons à Bordeaux et en Nouvelle-Aquitaine, avec une extension progressive. Ce prototype présente la ville de Bordeaux.']
  ];
  $('#faq').innerHTML = FAQ.map(f => `
    <details><summary>${f[0]}<span class="pm">${U.icon('plus')}</span></summary><p>${f[1]}</p></details>`).join('');

  /* ---------- QR codes ---------- */
  const base = location.href.replace(/[^/]*$/, '');
  const clientURL = base + 'client.html';
  const proURL = base + 'pro.html';
  U.qr($('#qrClient'), clientURL, 168, '#0b8073');
  U.qr($('#qrPro'), proURL, 168, '#f2554a');
  $('#qrUrl').innerHTML = `Adresse détectée : <b>${U.esc(base)}</b> — une fois en ligne sur Render, ces QR codes mèneront à votre application.`;

  $$('[data-dl]').forEach(btn => btn.addEventListener('click', () => {
    const box = $('#' + btn.dataset.dl);
    const url = U.qrDataURL(box) || (box.querySelector('img') && box.querySelector('img').src);
    if (!url) { U.toast('QR non prêt, réessayez'); return; }
    const a = document.createElement('a');
    a.href = url; a.download = btn.dataset.name + '-qr.png'; a.click();
    U.toast('QR code téléchargé', 'ok');
  }));

  /* Smooth nav + close mobile menu */
  $$('.nav-links a, .ft a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id && id.charAt(0) === '#') { e.preventDefault(); const t = $(id); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
  }));
})();
