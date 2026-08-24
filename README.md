# illiko — Services à la personne 🧡

**La mise en relation instantanée pour les services à la personne, avec le crédit d'impôt de 50 % intégré.**
Prototype d'application web complet et fonctionnel, prêt à héberger sur [Render](https://render.com).

Deux applications, un écosystème (inspiré d'Airbnb) :

| 🟢 Espace **client** (`client.html`) | 🟠 Espace **intervenant** (`pro.html`) |
|---|---|
| Recherche par **service, date & disponibilité réelle** | Prise de commande (demandes en temps réel) |
| **Filtres avancés** (prix, note, quartier, options) | Planning / agenda de la semaine |
| Profils vérifiés, photos & avis | **Disponibilités à remplir** (7 j × matin/aprem/soir) |
| Réservation (créneaux dispo uniquement) + récurrence | **Inscription guidée** (assistant en 5 étapes) |
| **Reçu + attestation crédit d'impôt** | **Avis croisés** (l'intervenant note aussi le client) |
| **Parrainage** (code, 20 €) · **Notifications** | Suivi des revenus · **Notifications** |
| Messagerie intégrée · Profil (façon Airbnb) | Profil, description & galerie photo |

> 🔎 **Matching par disponibilité** : l'intervenant remplit son planning (matin / après-midi / soir,
> jour par jour) ; côté client, on ne propose que les personnes réellement libres à la date et au
> moment choisis (badge « Disponible », tri des disponibles en premier, créneaux occupés grisés).

> Services couverts : ménage & repassage, garde d'enfants (+3 ans), jardinage, courses,
> aide aux personnes âgées, soutien scolaire, aide aux repas, garde d'animaux.
> Ville de démonstration : **Bordeaux**.

---

## 🚀 Voir le site en local (sur votre ordinateur)

Aucune installation nécessaire — Node.js suffit (déjà présent si vous avez `node`) :

```bash
node server.js
```

Puis ouvrez **http://localhost:4321** dans votre navigateur.
(Vous pouvez aussi simplement ouvrir `index.html`, mais un serveur est recommandé.)

Pages disponibles :
- `/` — page d'accueil (présentation + QR codes)
- `/client.html` — application client (demandeur)
- `/pro.html` — application intervenant

---

## 🌐 Héberger gratuitement sur Render

### Méthode A — Blueprint (le plus simple, 1 clic)

1. Mettez ce dossier sur **GitHub** (créez un dépôt et poussez les fichiers).
2. Sur [render.com](https://render.com) : **New +** → **Blueprint**.
3. Connectez votre dépôt → Render détecte le fichier **`render.yaml`** et crée un
   **site statique** automatiquement.
4. Cliquez **Apply**. En ~1 minute, votre app est en ligne sur une adresse du type
   `https://illiko.onrender.com`.

### Méthode B — Site statique manuel (sans render.yaml)

1. Poussez le dossier sur GitHub.
2. Sur Render : **New +** → **Static Site** → sélectionnez le dépôt.
3. Réglages :
   - **Build Command** : *(laisser vide)*
   - **Publish Directory** : `.`
4. **Create Static Site**. C'est en ligne.

### Méthode C — Service web Node (optionnel)

Si vous préférez un service web plutôt qu'un site statique :
**New +** → **Web Service** → **Build Command** : `npm install` → **Start Command** : `node server.js`.
Le serveur écoute automatiquement le port fourni par Render (`process.env.PORT`).

---

## 📱 Les QR codes

Deux QR codes mènent directement à chaque application depuis un téléphone.

**Ils sont déjà dans l'app**, sur la page d'accueil (section « Scannez, c'est parti ») :
ils se génèrent tout seuls et pointent vers l'adresse réelle où le site est hébergé.
**Une fois en ligne sur Render, ils fonctionneront immédiatement** — rien à refaire.
Un bouton « Télécharger le QR » permet de les enregistrer en image.

### QR codes imprimables (fichiers PNG)

Des versions haute résolution sont dans **`assets/qr/`** :
`qr-accueil.png`, `qr-client.png`, `qr-intervenant.png`.

Pour les régénérer avec **votre vraie adresse Render** :

```bash
cd tools
npm install
node generate-qr.mjs "https://VOTRE-APP.onrender.com"
```

---

## 🗂️ Structure du projet

```
.
├── index.html            Page d'accueil (marketing + choix d'espace + QR codes)
├── client.html           Application client (demandeur)
├── pro.html              Application intervenant
├── 404.html              Page d'erreur
├── server.js             Petit serveur statique (dev local / option Render Web Service)
├── render.yaml           Blueprint de déploiement Render (site statique)
├── package.json          Métadonnées + scripts (start, qr)
├── assets/
│   ├── css/styles.css    Design system (couleurs, composants, responsive)
│   ├── js/
│   │   ├── data.js       Données & état (services, intervenants, avis, localStorage)
│   │   ├── ui.js         Composants partagés (logo, icônes, modales, QR, toasts)
│   │   ├── landing.js    Logique de la page d'accueil
│   │   ├── client.js     Logique de l'app client
│   │   ├── pro.js        Logique de l'app intervenant
│   │   └── vendor/qrcode.min.js   Génération de QR codes côté navigateur
│   └── qr/               QR codes PNG imprimables
└── tools/                Générateur de QR codes (dev uniquement)
```

Les données (réservations, favoris, messages, profils…) sont **enregistrées dans le
navigateur** (localStorage) : l'app est donc interactive et « vivante » sans base de
données. « Réinitialiser la démo » (dans les profils) remet tout à zéro.

---

## 🎨 Personnalisation

- **Nom / marque** : remplacez « illiko » — voir `assets/js/ui.js` (fonction `logo`) et les
  balises `<title>`. Le logo est un SVG modifiable dans `logoMark`.
- **Couleurs** : tout est en variables CSS en haut de `assets/css/styles.css`
  (`--teal-600`, `--coral-500`…).
- **Services / intervenants / avis** : éditez les tableaux `SERVICES` et `PROVIDERS`
  dans `assets/js/data.js`.
- **Photos** : elles proviennent d'[Unsplash](https://unsplash.com) (via leur CDN).
  Remplacez les identifiants d'image dans `data.js` (objet `IMG`) ou pointez vers vos
  propres photos.

---

## ⚠️ Notes importantes

- **Prototype de démonstration** : aucun paiement réel, pas de vérification d'identité
  réelle, pas de connexion réelle à l'URSSAF. C'est une maquette fonctionnelle destinée
  à présenter le produit et l'expérience utilisateur.
- **Crédit d'impôt & CESU** : l'intégration réelle de l'avance immédiate (URSSAF/CESU)
  est un chantier technique et réglementaire à part entière (voir le business plan,
  partie E). Ici, elle est **simulée** dans l'affichage des prix.
- **Agrément** : la garde d'enfants de moins de 3 ans et l'aide aux publics fragiles
  nécessitent un agrément spécifique. Le prototype se concentre sur les services sans
  agrément (ménage, garde +3 ans, jardinage, courses).
- **Images** : fournies par Unsplash sous licence gratuite. Non affilié à l'URSSAF ni à
  aucune marque citée.

---

Fait avec 🧡 à Bordeaux — 2026.
