# GLORY SHOP — Élégance au quotidien

Site vitrine et boutique en ligne **GLORY SHOP** (Habillement, Maroquinerie, Accessoires, Beauté & Parfums), propulsé par **Vercel** et **Supabase (PostgreSQL)**.

## Architecture
- index.html : Interface complète (design exact issu de Glory Shop Essai21.html) connectée à l'API /api/*
- logo.jpg & anner.jpg : Identité visuelle GLORY SHOP
- pi/ : Vercel Serverless Functions (Node.js) connectées à Supabase :
  - GET/POST/DELETE /api/products — Catalogue & gestion admin
  - GET/POST /api/reviews — Avis clients persistés en base
  - GET/POST /api/orders — Enregistrement des commandes avant redirection WhatsApp
  - GET/POST /api/partnerships — Enregistrement des demandes de partenariat B2B
  - POST /api/admin-login — Authentification de l'espace administrateur
  - GET /api/health — Vérification de la connexion Supabase
- supabase/schema.sql : Schéma PostgreSQL complet (tables, politiques RLS et données initiales)