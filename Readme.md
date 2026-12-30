# Student Hub — Plateforme Étudiante & Administration (HEL)

Plateforme web centralisée permettant aux étudiants de gérer leur parcours académique (PAE, organisation Q1/Q2, notes d'examen, demandes de documents au secrétariat) et aux administrateurs de piloter les contenus, guides, publications, tickets, documents et utilisateurs.

## Architecture technique

- **Frontend** : React + TypeScript + Vite + Tailwind CSS (`StudentPortal`, `AdminApp`, vues publiques)
- **Backend** : NestJS (API REST, gardes d'authentification / `AdminGuard`)
- **Base de données & Auth** : Supabase local (PostgreSQL, GoTrue Auth, RLS)
- **Conteneurisation** : Docker & Docker Compose
- **Intégration CMS** : WordPress (URL de connexion sécurisée via `/login`)

## Fonctionnalités principales

### Espace Étudiant (`/student`)
- **Composition du PAE** : sélection d'unités d'enseignement (Bloc 1 / 2 / 3) définie dans `src/types/helStudent.ts`, avec contrôle du plafond de **60 ECTS** et validation du PAE.
- **Organisation Q1 / Q2** : répartition des UE par quadrimestre et suivi des volumes horaires (théorie / laboratoire).
- **Notes d'examen** : consultation en lecture seule des notes et moyenne pondérée.
- **Secrétariat HEL** : création de demandes de documents (état initial forcé à `En attente`) et suivi de leur statut.

### Espace Administration (`/admin`)
- Accès protégé par `ProtectedRoute` basé sur `app_metadata.role === 'admin'` (non modifiable côté client).
- **Tableau de bord** : indicateurs en temps réel et accès rapides.
- **Gestion** : Signalements & Tickets, Contenus, Guides & QR Codes, Documents, Publications.
- **Utilisateurs** : composant `AdminUsers` affichant uniquement `Nom`, `Matricule` et `Email` depuis `student_profiles`.

## Installation et lancement en local

### Prérequis
- Node.js (v18+)
- Docker Desktop
- Supabase CLI (`npx supabase`)

### Démarrage
```bash
# 1. Démarrer Supabase local
npx supabase start

# 2. Lancer la stack applicative (Frontend, Backend, services)
docker compose up -d --build

Accès locaux principaux :

Frontend : http://localhost:5173

Connexion Admin : http://localhost:5173/login

Connexion Étudiant : http://localhost:5173/StudentAuth

Supabase Studio : http://127.0.0.1:54323

API Supabase : http://127.0.0.1:54321

---

## 2. Structure et contenu du rapport de projet

Vous pouvez reprendre cette trame directement dans Word / Google Docs / LaTeX :

### 1. Introduction & Contexte
- **Objectif** : centraliser les outils étudiants de la HEL (informations, guides, signalements, PAE, notes, secrétariat) et offrir une interface d'administration dédiée.
- **Public cible** : étudiants (Bloc 1, 2, 3) et gestionnaires/administrateurs.

### 2. Architecture & Choix techniques
- **Frontend (React / TypeScript / Vite)** : séparation claire entre les vues publiques, l'espace étudiant (`StudentPortal`) et l'espace admin (`AdminApp`).
- **Backend & Authentification (NestJS / Supabase)** : gestion des sessions JWT via Supabase Auth, contrôle d'accès basé sur les rôles (RBAC) via `app_metadata.role`.
- **Base de données (PostgreSQL)** : tables `student_profiles`, `student_courses`, `student_grades`, `student_document_requests`, `contents`, `hel_documents`.
- **Déploiement local (Docker)** : isolation des services et reproductibilité de l'environnement.

### 3. Fonctionnalités réalisées
- **Portail Étudiant** : composition interactive du PAE (limite 60 ECTS, filtres par bloc), visualisation Q1/Q2, relevé de notes, demandes de documents.
- **Interface Admin** : barre latérale épurée (retrait du module IA), tableau de bord, gestion des utilisateurs (`AdminUsers` : nom, matricule, email), gestion des contenus/guides/documents/tickets.
- **Sécurisation WordPress** : masquage de `/wp-admin` derrière une route dédiée `/login`.

### 4. Problèmes rencontrés & Solutions apportées (Section très appréciée en soutenance)
- **Boucle de redirection `/admin` → `/student`** : `ProtectedRoute` vérifiait `app_metadata.role === 'admin'`, absent dans `raw_app_meta_data`. *Solution* : mise à jour de `raw_app_meta_data` dans `auth.users` et reconnexion pour régénérer le JWT.
- **Erreurs `42P01` et `406` sur la table profils** : absence de `public.profiles` en base. *Solution* : alignement sur le schéma réel (`student_profiles`, `student_courses`, `auth.users`).
- **Sécurité RLS (`FOR ALL`)** : risque qu'un étudiant modifie ses propres notes ou valide ses demandes depuis le navigateur. *Solution* : refonte via `sql/securite_rls.sql` (lecture seule sur les notes, `INSERT` forcé à `En attente` sur les demandes, droits complets réservés à `app_metadata.role = 'admin'`).
- **Accès WordPress** : blocage de `/wp-admin` par l'extension de sécurité. *Solution* : identification et utilisation de l'URL personnalisée `/login`.

### 5. Conclusion & Perspectives
- **Bilan** : plateforme opérationnelle en local, séparation stricte des rôles, interface admin nettoyée et sécurité base de données renforcée.
- **Améliorations futures** : persistance complète de la validation du PAE côté base de données, migration du catalogue d'UE (`helStudent.ts`) vers PostgreSQL, déploiement en production (HTTPS, CI/CD, sauvegardes).

<FollowUp label="Veux-tu que je rédige une section précise (ex. sécurité RLS ou conclusion) plus en détail ?" query="Rédige en détail la section sécurité RLS et la conclusion pour mon rapport de projet Student Hub."/>