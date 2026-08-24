/* =========================================================================
   ILLIKO — Données & état partagés (data.js)
   Chargé par index.html, client.html et pro.html
   ========================================================================= */
(function (global) {
  'use strict';

  /* ---------- Images (Unsplash CDN, hotlink) ------------------------------ */
  const UNS = 'https://images.unsplash.com/photo-';
  function u(id, w, h, focus) {
    let s = UNS + id + '?q=72&auto=format&fit=crop&w=' + (w || 800);
    if (h) s += '&h=' + h;
    if (focus) s += '&crop=' + focus;
    return s;
  }

  const IMG = {
    u,
    hero: '1606788075819-9574a6edfab3',
    heroAlt: '1601758003122-53c40e686a19',
    family: ['1556909115-3f381036bcb3', '1576097449798-7c7f90e1248a'],
    menage: ['1581578731548-c64695cc6952', '1563453392212-326f5e854473', '1628177142898-93e36e4e3a50', '1580256081112-e49377338b7f'],
    garde: ['1490150028299-bf57d78394e0', '1602845731528-9049a0f4898f', '1625472035795-24cc5bb87444', '1606621865521-ee38863a285d'],
    jardinage: ['1585320806297-9794b3e4eeae', '1523348837708-15d4a09cfac2', '1534710961216-75c88202f43e', '1611843467160-25afb8df1074', '1621460248083-6271cc4437a8'],
    courses: ['1604719312566-8912e9227c6a', '1542838132-92c53300491e', '1601598851547-4302969d0614', '1578916171728-46686eac8d58'],
    senior: ['1587556930720-58ec521056a5', '1603129473525-4cd6f36fe057', '1592834448691-79fed8f0aae5'],
    soutien: ['1522881193457-37ae97c905bf', '1613186420419-868111e7ac07', '1629360057380-18b15b42e650', '1555436169-20e93ea9a7ff'],
    repassage: ['1635274605638-d44babc08a4f', '1489274495757-95c7c837b101', '1540544093-b0880061e1a5'],
    cuisine: ['1636647511729-6703539ba71f', '1628261889012-6badc7527714', '1609248419815-e9ba18851962'],
    animaux: ['1534361960057-19889db9621e', '1477884213360-7e9d7dcc1e48', '1530700131180-d43d9b8cc41f', '1560743641-3914f2c45636'],
    bordeaux: ['1493564738392-d148cfbd6eda', '1586987177718-54e088c798b6', '1602574923828-853dbbc27277', '1509636902752-929c7497f3d4', '1615147990135-2c4ccb0876e6'],
    interior: ['1618220179428-22790b461013', '1586023492125-27b2c045efd7', '1583847268964-b28dc8f51f92', '1631679706909-1844bbd07221'],
    young: ['1600603406200-5b2a104684ac', '1517462964-21fdcec3f25b', '1558499932-9609acb6f443', '1593757107729-eae8bcc74f8e']
  };
  function avatar(gender, n, size) { return 'https://randomuser.me/api/portraits/' + (gender === 'f' ? 'women' : 'men') + '/' + n + '.jpg'; }

  /* ---------- Catalogue de services --------------------------------------- */
  // credit: éligible au crédit d'impôt 50% ? · agrement: nécessite un agrément
  const SERVICES = [
    { key: 'menage', label: 'Ménage & repassage', short: 'Ménage', tagline: 'Un intérieur impeccable, chaque semaine', rate: 24, img: IMG.menage, credit: true, icon: 'sparkles', color: 'menage' },
    { key: 'garde', label: "Garde d'enfants +3 ans", short: 'Garde d’enfants', tagline: 'Baby-sitting de confiance, même en dernière minute', rate: 22, img: IMG.garde, credit: true, icon: 'child', color: 'garde' },
    { key: 'jardinage', label: 'Jardinage', short: 'Jardinage', tagline: 'Tonte, taille, entretien : un extérieur soigné', rate: 23, img: IMG.jardinage, credit: true, icon: 'leaf', color: 'jardin' },
    { key: 'courses', label: 'Courses & aide au quotidien', short: 'Courses', tagline: 'Les courses faites et livrées, pour vous ou un proche', rate: 21, img: IMG.courses, credit: true, icon: 'cart', color: 'courses' },
    { key: 'senior', label: 'Aide aux personnes âgées', short: 'Aide aux aînés', tagline: 'Présence, compagnie et soutien à domicile', rate: 26, img: IMG.senior, credit: true, agrement: true, icon: 'heart', color: 'senior' },
    { key: 'soutien', label: 'Soutien scolaire', short: 'Soutien scolaire', tagline: 'Aide aux devoirs et remise à niveau', rate: 20, img: IMG.soutien, credit: true, icon: 'book', color: 'soutien' },
    { key: 'cuisine', label: 'Aide aux repas', short: 'Aide-repas', tagline: 'Préparation de repas équilibrés à domicile', rate: 22, img: IMG.cuisine, credit: true, icon: 'chef', color: 'courses' },
    { key: 'animaux', label: 'Garde d’animaux', short: 'Garde d’animaux', tagline: 'Promenade et pension pour vos compagnons', rate: 18, img: IMG.animaux, credit: false, icon: 'paw', color: 'animaux' }
  ];
  const svc = (k) => SERVICES.find(s => s.key === k) || SERVICES[0];

  /* ---------- Intervenants (providers) ------------------------------------ */
  const HOODS = ['Chartrons', 'Saint-Michel', 'Caudéran', 'Nansouty', 'La Bastide', 'Bacalan', 'Le Bouscat', 'Talence', 'Pessac', 'Mérignac', 'Gradignan', 'Bègles'];
  const LANGS = ['Français', 'Anglais', 'Espagnol'];

  const PROVIDERS = [
    { id: 'p1', first: 'Camille', last: 'D.', g: 'f', av: 44, age: 24, services: ['menage', 'courses'], rate: 24, rating: 4.9, reviews: 127, hood: 'Chartrons', dist: 1.2, verified: true, cover: IMG.menage[1], gallery: [IMG.menage[1], IMG.menage[2], IMG.repassage[0], IMG.interior[0]], tags: ['Non-fumeuse', 'Véhiculée', 'Produits fournis'], langs: ['Français', 'Anglais'], resp: '15 min', done: 340, since: '2024', star: true, bio: "Étudiante en 3e année à Bordeaux, je fais du ménage soigné et du repassage depuis 3 ans. Méthodique et discrète, je m'adapte à votre intérieur. Disponible en soirée et le week-end." },
    { id: 'p2', first: 'Lucas', last: 'M.', g: 'm', av: 32, age: 21, services: ['jardinage', 'animaux'], rate: 22, rating: 4.8, reviews: 86, hood: 'Caudéran', dist: 2.4, verified: true, cover: IMG.jardinage[0], gallery: [IMG.jardinage[0], IMG.jardinage[2], IMG.jardinage[4], IMG.animaux[0]], tags: ['Véhiculé', 'Matériel fourni', 'Costaud'], langs: ['Français'], resp: '30 min', done: 210, since: '2024', bio: "Passionné de jardinage, je m'occupe de la tonte, la taille des haies et l'entretien de vos espaces verts. J'ai mon propre matériel thermique. Sérieux et ponctuel." },
    { id: 'p3', first: 'Léa', last: 'B.', g: 'f', av: 68, age: 22, services: ['garde', 'soutien'], rate: 20, rating: 5.0, reviews: 63, hood: 'Nansouty', dist: 1.8, verified: true, cover: IMG.garde[0], gallery: [IMG.garde[0], IMG.garde[2], IMG.soutien[0], IMG.soutien[3]], tags: ['Non-fumeuse', 'PSC1', 'Parle anglais'], langs: ['Français', 'Anglais'], resp: '10 min', done: 156, since: '2025', star: true, bio: "En licence de sciences de l'éducation, j'adore m'occuper des enfants. Jeux, sorties au parc, aide aux devoirs : je m'assure qu'ils passent un bon moment en toute sécurité. Diplômée du PSC1." },
    { id: 'p4', first: 'Thomas', last: 'R.', g: 'm', av: 75, age: 27, services: ['menage', 'courses', 'cuisine'], rate: 25, rating: 4.7, reviews: 204, hood: 'Saint-Michel', dist: 0.9, verified: true, cover: IMG.menage[2], gallery: [IMG.menage[2], IMG.courses[0], IMG.cuisine[0], IMG.menage[3]], tags: ['Véhiculé', 'Expérimenté', 'Flexible'], langs: ['Français', 'Espagnol'], resp: '20 min', done: 520, since: '2023', bio: "Aide à domicile depuis 4 ans, je gère le ménage, les courses et la préparation de repas. Efficace et de confiance, j'interviens aussi en dernière minute quand vous êtes débordé." },
    { id: 'p5', first: 'Sofia', last: 'L.', g: 'f', av: 65, age: 25, services: ['garde', 'menage'], rate: 23, rating: 4.9, reviews: 98, hood: 'La Bastide', dist: 3.1, verified: true, cover: IMG.garde[1], gallery: [IMG.garde[1], IMG.garde[3], IMG.menage[0], IMG.interior[1]], tags: ['Non-fumeuse', 'Véhiculée', 'PSC1'], langs: ['Français', 'Anglais', 'Espagnol'], resp: '25 min', done: 260, since: '2024', bio: "Douce et organisée, je garde vos enfants et donne un coup de main à la maison. Trilingue, je peux aussi initier vos enfants à l'anglais ou l'espagnol de façon ludique." },
    { id: 'p6', first: 'Nathan', last: 'P.', g: 'm', av: 22, age: 23, services: ['jardinage', 'courses'], rate: 21, rating: 4.6, reviews: 52, hood: 'Talence', dist: 4.2, verified: true, cover: IMG.jardinage[2], gallery: [IMG.jardinage[2], IMG.jardinage[1], IMG.courses[1], IMG.jardinage[3]], tags: ['Véhiculé', 'Étudiant', 'Dispo week-end'], langs: ['Français'], resp: '40 min', done: 120, since: '2025', bio: "Étudiant en agronomie, je propose entretien de jardin et courses. Je connais bien les plantes et vous conseille pour votre extérieur. Petit prix, grande motivation !" },
    { id: 'p7', first: 'Inès', last: 'K.', g: 'f', av: 29, age: 29, services: ['senior', 'courses', 'menage', 'cuisine'], rate: 26, rating: 5.0, reviews: 141, hood: 'Caudéran', dist: 2.0, verified: true, agree: true, cover: IMG.senior[0], gallery: [IMG.senior[0], IMG.senior[2], IMG.cuisine[1], IMG.courses[2]], tags: ['Agréée SAP', 'Diplômée', 'Véhiculée'], langs: ['Français', 'Anglais'], resp: '15 min', done: 480, since: '2023', star: true, bio: "Auxiliaire de vie diplômée et agréée, j'accompagne les personnes âgées au quotidien : présence, courses, repas, sorties. Bienveillante et patiente, je crée une vraie relation de confiance." },
    { id: 'p8', first: 'Yanis', last: 'T.', g: 'm', av: 40, age: 20, services: ['soutien', 'garde'], rate: 19, rating: 4.8, reviews: 37, hood: 'Pessac', dist: 5.0, verified: true, cover: IMG.soutien[1], gallery: [IMG.soutien[1], IMG.soutien[2], IMG.garde[2], IMG.soutien[0]], tags: ['Étudiant', 'Maths & Sciences', 'Patient'], langs: ['Français', 'Anglais'], resp: '20 min', done: 90, since: '2025', bio: "En 2e année d'école d'ingénieur, je donne des cours de maths, physique et méthodo du collège au lycée. J'explique simplement et je redonne confiance aux élèves." },
    { id: 'p9', first: 'Chloé', last: 'V.', g: 'f', av: 12, age: 26, services: ['menage', 'courses'], rate: 24, rating: 4.9, reviews: 176, hood: 'Mérignac', dist: 4.8, verified: true, cover: IMG.repassage[0], gallery: [IMG.repassage[0], IMG.repassage[2], IMG.menage[1], IMG.interior[2]], tags: ['Non-fumeuse', 'Minutieuse', 'Produits bio'], langs: ['Français'], resp: '15 min', done: 410, since: '2023', bio: "Le repassage, c'est mon dada ! Chemises impeccables, linge plié avec soin. Je propose aussi ménage et courses. J'utilise des produits écologiques que je fournis." },
    { id: 'p10', first: 'Manon', last: 'G.', g: 'f', av: 90, age: 23, services: ['garde', 'soutien', 'animaux'], rate: 20, rating: 4.7, reviews: 74, hood: 'Bacalan', dist: 3.6, verified: true, cover: IMG.garde[3], gallery: [IMG.garde[3], IMG.animaux[1], IMG.soutien[3], IMG.garde[0]], tags: ['Créative', 'Dispo soirée', 'Aime les animaux'], langs: ['Français', 'Espagnol'], resp: '30 min', done: 140, since: '2024', bio: "Pétillante et créative, je garde vos enfants avec plein d'activités (dessin, cuisine, jeux). Je peux aussi promener votre chien. Les familles apprécient mon énergie positive !" },
    { id: 'p11', first: 'Hugo', last: 'F.', g: 'm', av: 55, age: 28, services: ['jardinage', 'menage'], rate: 23, rating: 4.8, reviews: 112, hood: 'Le Bouscat', dist: 3.0, verified: true, cover: IMG.jardinage[4], gallery: [IMG.jardinage[4], IMG.jardinage[0], IMG.menage[3], IMG.jardinage[1]], tags: ['Véhiculé', 'Polyvalent', 'Costaud'], langs: ['Français'], resp: '35 min', done: 300, since: '2023', bio: "Homme à tout faire côté extérieur et intérieur : jardin, débarras, grand ménage de printemps. Robuste et efficace, je viens avec tout le matériel nécessaire." },
    { id: 'p12', first: 'Amélie', last: 'R.', g: 'f', av: 50, age: 31, services: ['senior', 'cuisine', 'courses'], rate: 27, rating: 5.0, reviews: 188, hood: 'Gradignan', dist: 5.5, verified: true, agree: true, cover: IMG.senior[2], gallery: [IMG.senior[2], IMG.cuisine[2], IMG.courses[3], IMG.senior[1]], tags: ['Agréée SAP', 'Cuisine maison', 'Bienveillante'], langs: ['Français', 'Anglais'], resp: '20 min', done: 560, since: '2022', star: true, bio: "Aide à domicile agréée avec 8 ans d'expérience auprès des aînés. Repas maison, accompagnement aux rendez-vous, courses et surtout de la présence chaleureuse. Vos proches sont entre de bonnes mains." }
  ];
  const provider = (id) => PROVIDERS.find(p => p.id === id);

  /* ---------- Disponibilités hebdo (M=matin, A=après-midi, S=soir) ---------
     Un code par jour, index 0=Dim … 6=Sam. Ex: 'MA' = matin + après-midi.   */
  const AVAIL = {
    p1: ['', 'MA', 'MA', 'MA', 'MA', 'MA', 'M'],       // Camille — semaine + sam. matin
    p2: ['MA', 'S', 'AS', 'S', 'AS', 'AS', 'MA'],      // Lucas (étudiant) — soirs + week-ends
    p3: ['MAS', 'S', 'AS', 'S', 'AS', 'MAS', 'MAS'],   // Léa (étudiante) — soirs + week-ends
    p4: ['', 'MA', 'MA', 'MAS', 'MA', 'MA', 'M'],      // Thomas — semaine complète
    p5: ['MA', 'MA', 'A', 'MA', 'AS', 'AS', 'MA'],     // Sofia
    p6: ['MA', '', 'A', 'A', '', 'AS', 'MA'],          // Nathan (étudiant)
    p7: ['', 'MA', 'MA', 'MA', 'MA', 'MA', ''],        // Inès (agréée) — semaine
    p8: ['AS', 'S', 'S', 'AS', 'S', 'AS', 'MA'],       // Yanis (étudiant) — soirs
    p9: ['', 'MA', 'MA', 'MA', 'MA', 'A', 'M'],        // Chloé
    p10: ['MAS', 'AS', 'S', 'AS', 'S', 'MAS', 'MAS'],  // Manon (étudiante)
    p11: ['', 'MA', 'MA', 'MA', 'MA', 'MA', 'MA'],     // Hugo
    p12: ['', 'MA', 'MAS', 'MA', 'MAS', 'MA', 'M']     // Amélie (agréée)
  };
  PROVIDERS.forEach(p => { p.av7 = AVAIL[p.id] || ['', 'MA', 'MA', 'MA', 'MA', 'MA', 'M']; });

  const PERIODS = [
    { key: 'matin', label: 'Matin', abbr: 'Mat.', letter: 'M', hours: [8, 9, 10, 11] },
    { key: 'aprem', label: 'Après-midi', abbr: 'Aprem', letter: 'A', hours: [12, 13, 14, 15, 16, 17] },
    { key: 'soir', label: 'Soir', abbr: 'Soir', letter: 'S', hours: [18, 19, 20, 21] }
  ];
  const period = (k) => PERIODS.find(p => p.key === k);
  function periodOf(h) { return h < 12 ? 'matin' : h < 18 ? 'aprem' : 'soir'; }
  function availDay(p, weekday) { const c = (p.av7 && p.av7[weekday]) || ''; return { matin: c.indexOf('M') > -1, aprem: c.indexOf('A') > -1, soir: c.indexOf('S') > -1 }; }
  // date : Date|string · periodKey : 'matin'|'aprem'|'soir'|'' (vide = dispo un moment ce jour)
  function isAvail(p, date, periodKey) {
    const c = (p.av7 && p.av7[new Date(date).getDay()]) || '';
    if (!periodKey) return c.length > 0;
    return c.indexOf(period(periodKey).letter) > -1;
  }

  /* ---------- Avis (pool) -------------------------------------------------- */
  const REVIEW_TEXT = [
    { r: 5, t: "Ponctuel(le), efficace et très souriant(e). La maison était impeccable. Je recommande à 100 % !" },
    { r: 5, t: "Enfin quelqu'un de confiance. Mes enfants l'adorent et je pars travailler l'esprit tranquille." },
    { r: 5, t: "Réservé la veille pour le lendemain, c'était parfait. Le crédit d'impôt appliqué direct, top !" },
    { r: 4, t: "Très bon travail dans l'ensemble, arrivé(e) avec 10 min de retard mais a prévenu. Rien à redire sur la prestation." },
    { r: 5, t: "Un vrai coup de main au quotidien. Sérieux(se) et à l'écoute, exactement ce que je cherchais." },
    { r: 5, t: "Jardin métamorphosé ! Travail soigné et de bons conseils pour l'entretien. Reviendra chaque mois." },
    { r: 5, t: "Ma mère l'attend avec impatience chaque semaine. Douceur et professionnalisme, merci infiniment." },
    { r: 4, t: "Bonne prestation, communication facile via l'app. Je referai appel volontiers." },
    { r: 5, t: "Repassage niveau pressing ! Chemises nickel. Je ne peux plus m'en passer." },
    { r: 5, t: "Aide aux devoirs très pédagogue, ma fille a repris confiance en maths. Résultats visibles en un mois." }
  ];
  const REVIEWERS = [
    ['Marie', 'f', 41], ['Julien', 'm', 33], ['Sophie', 'f', 25], ['Pierre', 'm', 52], ['Émilie', 'f', 15],
    ['Antoine', 'm', 60], ['Nadia', 'f', 9], ['Kevin', 'm', 18], ['Claire', 'f', 20], ['Olivier', 'm', 45],
    ['Sandrine', 'f', 30], ['Franck', 'm', 12]
  ];
  const AGOS = ['il y a 3 jours', 'il y a 1 semaine', 'il y a 2 semaines', 'il y a 3 semaines', 'le mois dernier', 'il y a 2 mois'];
  function reviewsFor(p, n) {
    n = n || 4;
    const out = [];
    for (let i = 0; i < n; i++) {
      const rv = REVIEW_TEXT[(p.reviews + i) % REVIEW_TEXT.length];
      const who = REVIEWERS[(p.av + i * 3) % REVIEWERS.length];
      out.push({ name: who[0] + ' ' + String.fromCharCode(66 + (i * 5) % 24) + '.', g: who[1], av: who[2], r: rv.r, t: rv.t, when: AGOS[(i + p.dist | 0) % AGOS.length] });
    }
    return out;
  }

  /* ---------- Helpers prix / dates ---------------------------------------- */
  function eur(n) { return (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: (n % 1 ? 2 : 0), maximumFractionDigits: 2 }) + ' €'; }
  function net(gross, credit) { return credit === false ? gross : gross / 2; }
  const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function fmtDate(d) { d = new Date(d); return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function addDays(base, n) { const d = new Date(base); d.setDate(d.getDate() + n); return d; }

  /* =======================================================================
     STORE — persistance localStorage + seed
     ======================================================================= */
  const NS = 'illiko:v3:';
  const Store = {
    get(k, def) { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {} document.dispatchEvent(new CustomEvent('store:' + k)); },
    push(k, item) { const a = Store.get(k, []); a.unshift(item); Store.set(k, a); return item; },
    reset() { Object.keys(localStorage).filter(x => x.indexOf(NS) === 0).forEach(x => localStorage.removeItem(x)); }
  };

  function seed() {
    if (Store.get('seeded')) return;
    const now = new Date(); // ancré sur "aujourd'hui" pour que le planning reste cohérent

    // Profil client
    Store.set('clientProfile', {
      first: 'Julie', last: 'Moreau', g: 'f', av: 24, city: 'Bordeaux', hood: 'Chartrons',
      email: 'julie.moreau@email.fr', phone: '06 12 34 56 78', since: '2025',
      bio: "Maman de deux enfants, je jongle entre le travail et la maison. Illiko me sauve la vie pour le ménage et la garde !",
      verified: true, address: '14 rue Notre-Dame, 33000 Bordeaux'
    });

    // Profil intervenant (l'utilisateur pro)
    Store.set('proProfile', {
      first: 'Léa', last: 'B.', g: 'f', av: 68, age: 22, hood: 'Nansouty', city: 'Bordeaux',
      services: ['garde', 'soutien'], rate: 20, radius: 8, since: '2025',
      bio: "En licence de sciences de l'éducation, j'adore m'occuper des enfants. Jeux, sorties au parc, aide aux devoirs : je m'assure qu'ils passent un bon moment en toute sécurité. Diplômée du PSC1.",
      tags: ['Non-fumeuse', 'PSC1', 'Parle anglais'], langs: ['Français', 'Anglais'],
      verified: true, idChecked: true, online: true, gallery: [IMG.garde[0], IMG.garde[2], IMG.soutien[0], IMG.soutien[3]],
      rating: 5.0, reviews: 63, done: 156,
      av7: ['MAS', 'S', 'AS', 'S', 'AS', 'MAS', 'MAS'] // Dim…Sam — soirs + week-ends
    });

    // Réservations côté client
    Store.set('reservations', [
      { id: 'r1', pid: 'p1', service: 'menage', date: addDays(now, 1).toISOString(), time: '14:00', dur: 3, gross: 72, recur: 'weekly', address: '14 rue Notre-Dame, Chartrons', status: 'confirmed', note: 'Sonnette au nom de Moreau, 2e étage.' },
      { id: 'r2', pid: 'p3', service: 'garde', date: addDays(now, 3).toISOString(), time: '18:30', dur: 4, gross: 80, recur: 'once', address: '14 rue Notre-Dame, Chartrons', status: 'confirmed', note: 'Léo (6 ans) et Emma (4 ans). Dîner déjà prêt.' },
      { id: 'r3', pid: 'p7', service: 'senior', date: addDays(now, -6).toISOString(), time: '10:00', dur: 2, gross: 52, recur: 'weekly', address: 'Résidence Les Tilleuls, Caudéran', status: 'done', rated: true, note: '' }
    ]);

    Store.set('favorites', ['p3', 'p7']);

    // Fil de messages côté client
    Store.set('threads', [
      { id: 't1', pid: 'p1', unread: 0, msgs: [
        { me: false, t: "Bonjour Julie ! Bien reçu pour le ménage de demain 14h. J'apporte les produits 🙂", at: '09:12' },
        { me: true, t: "Parfait, merci Camille ! La clé sera chez la gardienne.", at: '09:15' },
        { me: false, t: "Super, à demain alors !", at: '09:16' }
      ]},
      { id: 't2', pid: 'p3', unread: 1, msgs: [
        { me: false, t: "Coucou ! Pour vendredi, je peux arriver un peu avant si besoin.", at: 'Hier' },
        { me: true, t: "Ce serait top, disons 18h15 ?", at: 'Hier' },
        { me: false, t: "Ça marche, noté ! Les enfants ont un goûter préféré ?", at: '07:40' }
      ]}
    ]);

    // ---- Côté intervenant (pro = Léa, p3) ----
    Store.set('proRequests', [
      { id: 'q1', new: true, cname: 'Famille Dubois', cg: 'f', cav: 33, service: 'garde', date: addDays(now, 2).toISOString(), time: '17:00', dur: 3, hood: 'Nansouty', dist: 0.6, gross: 60, msg: "Bonjour, besoin d'une baby-sitter pour nos jumeaux (5 ans) mercredi soir. Vous semblez parfaite !" },
      { id: 'q2', new: true, cname: 'M. Lefèvre', cg: 'm', cav: 45, service: 'soutien', date: addDays(now, 1).toISOString(), time: '18:00', dur: 1.5, hood: 'Talence', dist: 3.4, gross: 30, msg: "Cours de maths pour ma fille en 3e, elle prépare le brevet. Récurrent si ça se passe bien." },
      { id: 'q3', new: false, cname: 'Sarah B.', cg: 'f', cav: 20, service: 'garde', date: addDays(now, 4).toISOString(), time: '09:00', dur: 5, hood: 'Nansouty', dist: 1.1, gross: 100, msg: "Garde ponctuelle samedi, sortie au parc possible ? Merci !" }
    ]);

    Store.set('proMissions', [
      { id: 'm1', cname: 'Famille Moreau', cg: 'f', cav: 24, service: 'garde', date: addDays(now, 0).toISOString(), time: '18:30', dur: 4, hood: 'Chartrons', gross: 80, status: 'upcoming', address: '14 rue Notre-Dame', note: 'Léo (6) et Emma (4). Dîner prêt.' },
      { id: 'm2', cname: 'M. et Mme Petit', cg: 'm', cav: 52, service: 'soutien', date: addDays(now, 0).toISOString(), time: '16:00', dur: 1.5, hood: 'Nansouty', gross: 30, status: 'upcoming', address: '8 rue de Bègles', note: 'Théo, 4e — maths & physique.' },
      { id: 'm3', cname: 'Famille Roux', cg: 'f', cav: 30, service: 'garde', date: addDays(now, 1).toISOString(), time: '08:30', dur: 3, hood: 'Talence', gross: 60, status: 'upcoming', address: '22 av. de la Libération', note: 'Dépose à l’école à 9h.' },
      { id: 'm4', cname: 'Famille Garnier', cg: 'f', cav: 41, service: 'garde', date: addDays(now, -2).toISOString(), time: '17:00', dur: 3, hood: 'Nansouty', gross: 60, status: 'done', address: '3 rue Ausone', note: '' },
      { id: 'm5', cname: 'Mme Simon', cg: 'f', cav: 60, service: 'soutien', date: addDays(now, -4).toISOString(), time: '14:00', dur: 2, hood: 'Pessac', gross: 40, status: 'done', address: '', note: '' }
    ]);

    Store.set('proThreads', [
      { id: 'pt1', cname: 'Famille Moreau', cg: 'f', cav: 24, unread: 1, msgs: [
        { me: false, t: "Bonjour Léa, on confirme pour ce soir 18h30 ? 🙂", at: '08:02' },
        { me: true, t: "Bonjour ! Oui c'est parfait, je serai là à 18h25.", at: '08:20' },
        { me: false, t: "Génial, merci beaucoup !", at: '08:22' }
      ]},
      { id: 'pt2', cname: 'M. Lefèvre', cg: 'm', cav: 45, unread: 0, msgs: [
        { me: false, t: "Votre profil correspond bien, hâte de démarrer les cours.", at: 'Hier' }
      ]}
    ]);

    Store.set('proReviews', reviewsFor(provider('p3'), 6));

    // Notifications
    Store.set('clientNotifs', [
      { icon: 'checkC', title: 'Réservation confirmée', text: 'Camille a confirmé votre ménage de demain à 14h.', when: 'Il y a 2 h', read: false },
      { icon: 'chat', title: 'Nouveau message', text: 'Léa : « Les enfants ont un goûter préféré ? »', when: 'Il y a 5 h', read: false },
      { icon: 'star', title: "Pensez à noter Inès", text: "Votre prestation d'aide à domicile est terminée.", when: 'Hier', read: false },
      { icon: 'euro', title: "Crédit d'impôt appliqué", text: '− 26 € déduits automatiquement sur votre dernière prestation.', when: 'Il y a 3 j', read: true }
    ]);
    Store.set('proNotifs', [
      { icon: 'bell', title: 'Nouvelle demande', text: "Famille Dubois — garde d'enfants mercredi 17h.", when: 'Il y a 1 h', read: false },
      { icon: 'star', title: 'Nouvel avis 5 ★', text: '« Léa est adorable, les enfants l\'adorent. »', when: 'Il y a 6 h', read: false },
      { icon: 'wallet', title: 'Paiement reçu', text: '60 € versés pour votre mission de vendredi.', when: 'Hier', read: true }
    ]);

    // Parrainage & fidélité (client)
    Store.set('referral', { code: 'JULIE-4X2A', credits: 20, filleuls: 1, credited: 20 });
    // Avis laissés par l'intervenant sur ses clients
    Store.set('proClientReviews', []);

    Store.set('seeded', true);
  }

  /* ---------- Icônes SVG (inline) ----------------------------------------- */
  const ICON = {
    sparkles: '<path d="M12 3l1.9 4.6L18.5 9.5 13.9 11.4 12 16l-1.9-4.6L5.5 9.5l4.6-1.9zM19 14l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    child: '<circle cx="12" cy="5" r="2.4"/><path d="M9 21v-6H7l2.2-5.4A2 2 0 0 1 11 8h2a2 2 0 0 1 1.8 1.6L17 15h-2v6"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-6 8-10 16-10 0 8-4 16-9 16-2 0-3-1-3-2 0-4 4-7 7-8"/>',
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h2l2.5 12.5A2 2 0 0 0 8.5 17H18l2-9H5.2"/>',
    heart: '<path d="M12 20s-7-4.6-9.3-9C1 7.8 3 5 6 5c2 0 3.2 1.2 4 2.3C10.8 6.2 12 5 14 5c3 0 5 2.8 3.3 6C19 15.4 12 20 12 20z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M18 3v16"/>',
    chef: '<path d="M7 21h10M8 21v-5h8v5M6 11a4 4 0 1 1 2-7 3.5 3.5 0 0 1 8 0 4 4 0 1 1 2 7z"/>',
    paw: '<circle cx="5.5" cy="12.5" r="1.8"/><circle cx="9.5" cy="8" r="1.8"/><circle cx="14.5" cy="8" r="1.8"/><circle cx="18.5" cy="12.5" r="1.8"/><path d="M8.5 15.5c1-2 5-2 6 0 1.5 3-1 5-3 5s-4.5-2-3-5z"/>'
  };

  global.ILLIKO = { IMG, avatar, SERVICES, svc, PROVIDERS, provider, reviewsFor, eur, net, fmtDate, addDays, DAYS, MONTHS, HOODS, LANGS, Store, seed, ICON, PERIODS, period, periodOf, availDay, isAvail };
  seed();
})(window);
