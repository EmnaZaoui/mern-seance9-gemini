# MERN Séance 9 — Assistant Gemini & Déploiement

Application MERN de démonstration : authentification JWT, CRUD d’articles, assistant Gemini côté Express (proxy BFF), synthèse JSON, configuration Atlas / Render / Vercel.

## 1. Prérequis
- Node.js 18 ou plus récent
- npm
- (Optionnel) compte Google AI Studio pour une vraie clé Gemini
- (Optionnel) MongoDB Atlas pour conserver les articles en base

## 2. Installation et lancement local
Dans le dossier du projet :

```bash
npm install
```

Copiez `.env.example` vers `.env`, puis démarrez le backend et le frontend dans deux terminaux :

```bash
npm run server
```

```bash
npm run dev
```

Frontend : http://localhost:5173  
API : http://localhost:5000/api  
Vérification : http://localhost:5000/api/health

Compte de démonstration :
- Email : `etudiant@polytecsousse.tn`
- Mot de passe : `mern2026`

## 3. Activer Gemini
1. Créez une clé sur https://aistudio.google.com/apikey.
2. Dans le fichier `.env` à la racine, renseignez `GEMINI_API_KEY=...`.
3. Gardez `GEMINI_MODEL=gemini-3.5-flash-lite` (ou remplacez-le par un modèle disponible dans votre compte Google AI Studio).
4. Redémarrez le serveur.

Sans clé, le mode démo permet de tester les écrans et le flux complet. La clé n'est jamais envoyée au navigateur. Ne mettez jamais la clé dans une variable `VITE_`.

## 4. Fonctionnalités
- Connexion / inscription et token JWT.
- Création et suppression d’articles protégées par JWT.
- Génération d’un brouillon depuis le titre, avec choix du ton.
- Résumé d’un article en 3 points et estimation du temps de lecture.
- `GET /api/health`, CORS configurable et réécriture SPA Vercel.
- Stockage MongoDB si `MONGO_URI` est renseignée ; sinon stockage mémoire (les nouveaux articles sont perdus au redémarrage).

## 5. Déploiement

### GitHub
Vérifiez que `.env` est ignoré avant `git add .`. Ne publiez jamais la clé Gemini, le mot de passe Atlas ou le JWT secret.

```bash
git init
git add .
git status
git commit -m "Projet MERN Seance 9"
git branch -M main
git remote add origin https://github.com/VOTRE_COMPTE/VOTRE_DEPOT.git
git push -u origin main
```

### MongoDB Atlas
Créez un cluster gratuit, un utilisateur de base de données et autorisez l'accès réseau du service hébergé. Copiez l'URI de connexion et remplacez son mot de passe. Cette URI sera la variable `MONGO_URI` dans Render.

### Render — Backend
Créez un Web Service depuis le dépôt GitHub :
- Runtime : Node
- Build command : `npm install`
- Start command : `npm start`

Variables d'environnement :
- `MONGO_URI` : URI Atlas
- `JWT_SECRET` : longue valeur aléatoire privée
- `GEMINI_API_KEY` : clé Google AI Studio
- `GEMINI_MODEL` : `gemini-3.5-flash-lite` (ou modèle actif de votre compte)
- `CORS_ORIGINS` : `http://localhost:5173` au départ

Après déploiement, vérifiez `https://VOTRE-API.onrender.com/api/health`.

### Vercel — Frontend
Importez le même dépôt :
- Framework : Vite
- Build command : `npm run build`
- Output directory : `dist`
- Root directory : le dossier du projet si le dépôt contient un sous-dossier

Ajoutez la variable :
- `VITE_API_URL` = `https://VOTRE-API.onrender.com/api`

Déployez, copiez l'URL Vercel, puis retournez dans Render et mettez à jour :
`CORS_ORIGINS=http://localhost:5173,https://VOTRE-SITE.vercel.app`

Sauvegardez pour déclencher un redéploiement Render. Testez connexion, création d'article, résumé Gemini et rafraîchissement sur `/nouveau` ou `/articles`.

## 6. Vérifications rapides
- `GET /api/health` répond avec `status: OK`.
- `POST /api/ai/draft` sans token doit répondre HTTP 401.
- Connecté, le bouton Gemini remplit le formulaire.
- La synthèse retourne `points` (3 éléments) et `tempsLecture`.
- `.env` ne doit jamais apparaître dans GitHub.
- Les routes React restent accessibles après F5 grâce à `vercel.json`.

## Remarque
Le compte de démonstration et les comptes créés par inscription sont conservés en mémoire dans ce starter. Les articles sont persistés dans MongoDB si Atlas est configuré. Pour un vrai produit multi-utilisateur, il faudra également persister les comptes dans MongoDB.
