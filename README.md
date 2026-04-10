# BanqueAudit

> Application full-stack de gestion de retraits bancaires avec reconstitution des soldes et système d'audit complet pour la traçabilité des opérations.

---

## Table des matières

- [Aperçu](#aperçu)
- [Stack technique](#stack-technique)
- [Prérequis](#prérequis)
- [Installation](#installation)
  - [1. Cloner le dépôt](#1-cloner-le-dépôt)
  - [2. Backend](#2-backend)
  - [3. Frontend](#3-frontend)
- [Variables d'environnement](#variables-denvironnement)
- [Base de données](#base-de-données)
  - [Schéma Prisma](#schéma-prisma)
- [Lancer le projet](#lancer-le-projet)
- [Comptes de démonstration](#comptes-de-démonstration)
- [API — Endpoints](#api--endpoints)
- [Fonctionnalités](#fonctionnalités)
- [Sécurité](#sécurité)

---

## Aperçu

BanqueAudit est une application de gestion bancaire interne permettant de :

- Gérer des **clients** et leurs comptes (solde recalculé automatiquement)
- Enregistrer, modifier et supprimer des **retraits** avec contrôle de solde
- Tracer chaque opération dans un **journal d'audit** complet (qui a fait quoi et quand)
- Administrer les **utilisateurs** avec un système de rôles (`admin` / `user`)

L'authentification repose sur des **JWT stockés en cookie `httpOnly`** — aucun token n'est exposé au JavaScript côté client.

---

## Stack technique

| Couche          | Technologie                                     |
| --------------- | ----------------------------------------------- |
| Frontend        | React · TypeScript · React Router · Axios       |
| Backend         | Node.js · Express · ES Modules (ESM)            |
| ORM             | Prisma 7                                        |
| Base de données | MySQL 8                                         |
| Auth            | JWT · bcrypt · Cookie `httpOnly`                |
| Validation      | express-validator                               |

## Prérequis

Assurez-vous d'avoir installé sur votre machine :

- **Node.js** `>= 20.x` — [nodejs.org](https://nodejs.org)
- **npm** `>= 10.x` (inclus avec Node.js)
- **MySQL** `>= 8.0`

---

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/andry-brondone/banque-audit.git
cd banque-audit
```

### 2. Backend

#### a. Installer les dépendances

```bash
cd back
pnpm install
```

#### b. Configurer les variables d'environnement

```bash
cp .env.example .env
```

Éditez `.env` avec vos informations MySQL (voir section [Variables d'environnement](#variables-denvironnement)).

#### d. Générer le client Prisma

```bash
pnpm dlx prisma generate
```

> Cette commande crée le dossier `generated/prisma/`. Elle doit être relancée après tout changement de `schema.prisma`.

#### e. Appliquer le schéma

```bash
pnpm prisma db push
```

> Cette commande crée toutes les tables dans la base de données.

#### g. Seed — créer les utilisateurs initiaux

```bash
pnpm db:seed
```

Cela crée deux comptes avec des mots de passe hashés (bcrypt) :

| Identifiant | Mot de passe | Rôle  |
| ----------- | ------------ | ----- |
| `admin`     | `Admin@2026` | admin |
| `user1`     | `User@2026`  | user  |

---

### 3. Frontend

```bash
cd ../front
pnpm install
```

Le frontend pointe par défaut vers `http://localhost:5001`. Si vous changez le port backend, mettez à jour `src/services/api.ts`.

## Lancer le projet

### Backend (terminal 1)

```bash
cd back
pnpm dev
```

Le serveur démarre sur `http://localhost:5001` avec hot-reload natif (`node --watch`).

### Frontend (terminal 2)

```bash
cd front
pnpm dev
```

L'application est accessible sur `http://localhost:5173`.

---

## Comptes de démonstration

| Rôle      | Identifiant | Mot de passe | Accès                                        |
| --------- | ----------- | ------------ | -------------------------------------------- |
| **Admin** | `admin`     | `Admin@2026` | Dashboard · Audit · Gestion des utilisateurs |
| **User**  | `user1`     | `User@2026`  | Dashboard · Clients · Retraits               |

---

## API — Endpoints

Tous les endpoints (sauf `POST /auth/login`) requièrent un cookie de session valide.

### Auth

| Méthode | Route          | Description                           | Accès       |
| ------- | -------------- | ------------------------------------- | ----------- |
| `POST`  | `/auth/login`  | Connexion — pose le cookie `httpOnly` | Public      |
| `POST`  | `/auth/logout` | Déconnexion — supprime le cookie      | Authentifié |
| `GET`   | `/auth/me`     | Retourne l'utilisateur courant        | Authentifié |

### Utilisateurs

| Méthode  | Route        | Description                 | Accès |
| -------- | ------------ | --------------------------- | ----- |
| `GET`    | `/users`     | Liste tous les utilisateurs | Admin |
| `POST`   | `/users`     | Créer un utilisateur        | Admin |
| `PUT`    | `/users/:id` | Modifier un utilisateur     | Admin |
| `DELETE` | `/users/:id` | Supprimer un utilisateur    | Admin |

### Clients

| Méthode  | Route                 | Description            | Accès       |
| -------- | --------------------- | ---------------------- | ----------- |
| `GET`    | `/clients`            | Liste tous les clients | Authentifié |
| `POST`   | `/clients`            | Créer un client        | Authentifié |
| `PUT`    | `/clients/:numCompte` | Modifier un client     | Authentifié |
| `DELETE` | `/clients/:numCompte` | Supprimer un client    | Authentifié |

### Retraits

| Méthode  | Route           | Description                    | Accès       |
| -------- | --------------- | ------------------------------ | ----------- |
| `GET`    | `/retraits`     | Liste avec soldes reconstitués | Authentifié |
| `POST`   | `/retraits`     | Nouveau retrait                | Authentifié |
| `PUT`    | `/retraits/:id` | Modifier le montant            | Authentifié |
| `DELETE` | `/retraits/:id` | Supprimer un retrait           | Authentifié |

### Audit & Stats

| Méthode | Route    | Description                               | Accès       |
| ------- | -------- | ----------------------------------------- | ----------- |
| `GET`   | `/audit` | Journal d'audit complet avec utilisateurs | Admin       |
| `GET`   | `/stats` | Compteurs INSERT / UPDATE / DELETE        | Authentifié |

### Format de réponse standard

```json
{
  "success": true,
  "message": "Opération réussie.",
  "data": {}
}
```

En cas d'erreur :

```json
{
  "success": false,
  "message": "Message d'erreur lisible.",
  "errors": [
    { "field": "montant", "message": "Le montant doit être un nombre positif." }
  ]
}
```

---

## Fonctionnalités

### Gestion des retraits

- Contrôle de solde avant chaque retrait (insertion et modification)
- Reconstitution des soldes initial et final par calcul cumulatif
- Toutes les opérations sont enveloppées dans une **transaction Prisma** pour garantir la cohérence

### Système d'audit

- Chaque INSERT / UPDATE / DELETE sur `retrait` est automatiquement tracé par des triggers MySQL
- L'utilisateur connecté est **rattaché à chaque ligne d'audit** via `utilisateur_id`
- L'admin voit le **nom complet** et l'**identifiant** de l'opérateur pour chaque entrée

### Gestion des utilisateurs (admin)

- CRUD complet avec hachage bcrypt (12 rounds)
- Activation / désactivation de compte
- Protection : impossible de supprimer ou désactiver son propre compte

---

## Sécurité

| Mesure                           | Détail                                                                   |
| -------------------------------- | ------------------------------------------------------------------------ |
| **Cookie `httpOnly`**            | Le JWT n'est jamais accessible depuis JavaScript                         |
| **`sameSite: strict`**           | Protection CSRF native                                                   |
| **`secure: true`** en production | Cookie uniquement sur HTTPS                                              |
| **bcrypt** (12 rounds)           | Mots de passe hachés en base                                             |
| **Enumeration prevention**       | Message d'erreur identique pour "user inconnu" et "mauvais mot de passe" |
| **Expiration JWT**               | Token invalide au bout de 8h                                             |
| **Validation des entrées**       | `express-validator` sur tous les endpoints                               |
| **Séparation des rôles**         | Routes admin protégées par `requireAdmin` middleware                     |
