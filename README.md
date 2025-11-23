# Kizunapp

Kizunapp est une plateforme communautaire dédiée aux fans du Japon et de la pop culture japonaise. L'application permet de partager des lieux inspirants, échanger dans un forum, consulter des avis et créer une communauté bienveillante autour de la culture japonaise.

## 🎨 Design

L'application utilise un design inspiré du style manga avec les couleurs du drapeau japonais :
- **Rouge** (#BC002D) pour les titres
- **Noir** pour les bordures (style cases de manga)
- **Blanc** pour les fonds

## ✨ Fonctionnalités

### 🔐 Authentification
- Inscription et connexion sécurisées
- Gestion de session avec JWT
- Profils utilisateurs avec rôles (membre, VIP, admin)

### 📝 Forum
Le forum est organisé en 4 catégories :
- **Cuisine** : Partagez vos recettes
- **Restaurant** : Proposez des adresses de restaurants sympathiques et pas très chers
- **Tourisme** : Partagez des lieux à voir
- **Événements** : Partagez des événements locaux à aller voir

Chaque catégorie permet de créer des threads et d'y répondre avec des posts.

### 📍 Lieux
- Découverte de lieux inspirants du Japon
- Références aux animes et mangas
- Section admin pour ajouter de nouveaux lieux

### ⭐ Avis
- Système d'évaluation avec notes de 0 à 5 étoiles
- Consultation des avis de la communauté
- Publication d'avis (réservé aux utilisateurs connectés)

### 👤 Profil
- Affichage des informations personnelles
- Statistiques (nombre de threads et posts créés)
- Historique des sujets créés
- Section modération pour les administrateurs

### 🛡️ Administration
- Gestion des utilisateurs (bannir/débannir)
- Modification des rôles utilisateurs
- Modération du contenu

## 🛠️ Technologies

- **Framework** : Next.js 16.0.3
- **React** : 19.2.0
- **Base de données** : Supabase (PostgreSQL)
- **Authentification** : JWT (jsonwebtoken)
- **Hachage de mots de passe** : bcryptjs
- **Styling** : Tailwind CSS 4
- **Linting** : ESLint

## 📦 Installation

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn
- Compte Supabase

### Étapes d'installation

1. **Cloner le repository**
```bash
git clone <url-du-repo>
cd kizunapp
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer les variables d'environnement**

Créer un fichier `.env.local` à la racine du projet :
```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon_supabase
JWT_SECRET=votre_secret_jwt
```

4. **Configurer la base de données**

Exécuter les scripts SQL dans Supabase (dans l'ordre) :
- Créer les tables nécessaires (voir le dossier `database/`)
- Configurer les politiques RLS (Row Level Security)
- Initialiser les catégories du forum

5. **Lancer le serveur de développement**
```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

## 📁 Structure du projet

```
kizunapp/
├── components/          # Composants React
│   ├── about/          # Page À propos
│   ├── auth/           # Authentification (login/register)
│   ├── forum/          # Forum communautaire
│   ├── places/         # Lieux à visiter
│   ├── profile/        # Profil utilisateur
│   ├── review/         # Système d'avis
│   ├── header/         # En-tête de navigation
│   └── footer/         # Pied de page
├── src/
│   ├── app/            # Pages Next.js (App Router)
│   │   ├── api/        # Routes API
│   │   │   ├── auth/   # Authentification
│   │   │   ├── forum/  # Forum (threads, posts, categories)
│   │   │   ├── profile/# Profil utilisateur
│   │   │   └── admin/  # Administration
│   │   └── ...         # Pages publiques
│   └── globals.css     # Styles globaux
├── lib/
│   └── supabase/       # Configuration Supabase
├── database/           # Scripts SQL
├── public/             # Assets statiques
└── hook/               # Hooks React personnalisés
```

## 🗄️ Base de données

### Tables principales

- **users** : Utilisateurs de l'application
- **categories** : Catégories du forum
- **threads** : Sujets du forum
- **posts** : Messages dans les threads
- **reviews** : Avis des utilisateurs
- **places** : Lieux à visiter

### Scripts SQL disponibles

- `database/create_forum_tables.sql` : Création des tables forum
- `database/init_categories_table.sql` : Initialisation des catégories
- `database/update_forum_tables.sql` : Mise à jour des tables existantes

## 🚀 Scripts disponibles

```bash
# Développement
npm run dev

# Build de production
npm run build

# Démarrer en production
npm start

# Linter
npm run lint
```

## 🔒 Sécurité

- Mots de passe hashés avec bcryptjs
- Authentification JWT
- Row Level Security (RLS) activé sur Supabase
- Validation des données côté serveur
- Protection CSRF via Next.js

## 📝 Rôles utilisateurs

- **Membre** : Utilisateur standard (badge 3)
- **VIP** : Membre privilégié (badge 2)
- **Admin** : Administrateur avec droits de modération (badge 1)

## 🎯 Fonctionnalités à venir

- [ ] Système de notifications
- [ ] Recherche avancée dans le forum
- [ ] Filtres pour les lieux
- [ ] Galerie d'images pour les lieux
- [ ] Système de favoris

## 📄 Licence

Ce projet est un projet personnel de formation (non professionnel).

## 👤 Auteur

**Julien Leguen**
- Email : leguenjulien93@gmail.com

## 🙏 Remerciements

Kizunapp a été créé pour rassembler une communauté bienveillante autour de la culture japonaise, dans un esprit de partage et sans jugement.

---

**Note** : Ce projet est en développement actif. N'hésitez pas à signaler les bugs ou proposer des améliorations !
