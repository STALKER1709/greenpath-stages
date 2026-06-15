# 🌿 GreenPath Stages

**Plateforme e-learning de gestion des stagiaires académiques en informatique — Cameroun**

Programme Structuré d'Accueil de Stagiaires Académiques | Session Juillet – Septembre

---

## Présentation

GreenPath Stages est une plateforme web complète conçue pour gérer le programme d'accueil de **80+ stagiaires académiques** dans les établissements camerounais (IAI, ISSAM, SIANTOU, ISESTMA).

### Fonctionnalités principales

- **Inscription multi-étapes** avec choix de pôle
- **Paiement local** : MTN Mobile Money & Orange Money via CinetPay (50 000 FCFA / 2 tranches)
- **Espace pédagogique** par pôle (cours, ressources, projets d'équipe)
- **Feuilles de présence** numériques avec pointage en lot
- **Évaluations** intermédiaires et finales
- **Attestations PDF** avec QR code de vérification d'authenticité
- **Dashboard financier** avec scénarios (80/90/100 étudiants)
- **Notifications WhatsApp** & SMS
- **Mode hors-ligne** (PWA) pour connexion instable
- **Bilingue** Français / Anglais

---

## Pôles de formation

| Pôle | Encadreur | Contenu |
|------|-----------|---------|
| Génie Logiciel | Encadreur 1 | Dev Web, Mobile, BDD, Architecture |
| Systèmes & Réseaux | Encadreur 2 | Admin système, Réseau, Cybersécurité |
| Software Engineering | Encadreur 3 | DevOps, CI/CD, Méthodes Agiles |

---

## Rôles utilisateurs

| Rôle | Accès |
|------|-------|
| `SUPER_ADMIN` | Administration complète |
| `COORDINATEUR` | Supervision globale, attestations |
| `ENCADREUR` | Cours, présences, évaluations |
| `ASSISTANT_ADMIN` | Inscriptions, paiements |
| `STAGIAIRE` | Cours, projets, paiement, attestation |

---

## Stack Technique

```
Frontend  : Next.js 14 + TypeScript + Tailwind CSS
Backend   : Express.js + Prisma ORM
Database  : PostgreSQL
Auth      : JWT (access + refresh tokens)
Paiements : CinetPay (MTN Money / Orange Money)
PDF       : HTML généré côté serveur
QR Code   : qrcode (Node.js)
Notifs    : WhatsApp Business API + SMS (Africa's Talking)
```

---

## Installation

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- Compte CinetPay (pour les paiements Mobile Money)

### 1. Cloner et installer

```bash
git clone https://github.com/STALKER1709/greenpath-stages.git
cd greenpath-stages
npm install
```

### 2. Configuration

```bash
cp .env.example .env
# Remplir les variables dans .env

cp apps/frontend/.env.local.example apps/frontend/.env.local
```

### 3. Base de données

```bash
npm run db:migrate
npm run db:seed  # Données de démonstration
```

### 4. Démarrer

```bash
npm run dev
# Frontend: http://localhost:3000
# Backend:  http://localhost:3001
```

---

## Comptes de démonstration (après seed)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Super Admin | admin@greenpath-tech.cm | Admin@2025! |
| Coordinateur | coordinateur@greenpath-tech.cm | Admin@2025! |
| Encadreur GL | encadreur.gl@greenpath-tech.cm | Admin@2025! |
| Stagiaire | alice@iai.cm | Test@1234! |

---

## Structure du projet

```
greenpath-stages/
├── apps/
│   ├── frontend/          # Next.js 14 — Interface utilisateur
│   │   └── src/
│   │       ├── app/       # Pages (App Router)
│   │       ├── components/
│   │       ├── context/   # AuthContext
│   │       ├── lib/       # API client, utils
│   │       └── types/     # Types TypeScript
│   └── backend/           # Express.js — API REST
│       └── src/
│           ├── routes/
│           ├── controllers/
│           ├── middleware/
│           └── prisma/    # Schéma + seed
└── packages/
    └── shared/            # Types partagés
```

---

## Analyse financière

| Scénario | Recettes | Dépenses | Bénéfice |
|----------|----------|----------|---------|
| 80 étudiants | 4 000 000 FCFA | ~2 580 000 FCFA | ~1 420 000 FCFA |
| 90 étudiants | 4 500 000 FCFA | ~2 580 000 FCFA | ~1 920 000 FCFA |
| 100 étudiants | 5 000 000 FCFA | ~2 580 000 FCFA | ~2 420 000 FCFA |

---

## Réalités locales prises en compte

- Paiement Mobile Money (MTN + Orange) via CinetPay
- Paiement en 2 tranches (30k + 20k FCFA)
- Mode hors-ligne (PWA) pour zones à faible connectivité
- Pages légères optimisées pour smartphones
- Notifications WhatsApp (canal principal au Cameroun)
- Interface bilingue Français / Anglais
- Attestations imprimables avec QR code de vérification

---

*GreenPath Technology — Yaoundé, Cameroun*
