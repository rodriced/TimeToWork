# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## TimeToWork

Une app de suivi de temps de travail, construite lot par lot. Dépôt **public** : github.com/rodriced/TimeToWork.

## Avant tout travail

- Lis INTENT.md (produit, règles de calcul du solde, critères d'acceptation).
- Lis les règles du projet dans `.claude/rules/` s'il y en a.
- Les décisions d'architecture (ADR) sont dans `docs/decisions/` : consulte-les avant de proposer un choix d'architecture, de librairie ou de structure.

## Commandes

- `pnpm dev` : lancer l'app (sans service worker).
- `pnpm build && pnpm preview` : build PWA dans `dist/` et test avec le service worker actif.
- `pnpm typecheck` : `tsc -b` (app, config Vite, tests).
- `pnpm lint` : oxlint.
- `pnpm format` / `pnpm format:check` : Prettier (sans point-virgule, guillemets simples, 100 colonnes).
- `pnpm test` : tests unitaires (Vitest, IndexedDB simulée par fake-indexeddb). `pnpm test:watch` en mode watch.
- Un seul test : `pnpm test test/services/<fichier>.test.ts` ou `pnpm test -t "nom du test"`.
- `pnpm generate-pwa-assets` : régénère les icônes PWA depuis `public/logo.svg`.

## Arborescence

- `src/presentation/` : React.
  - `components/ui/` : composants shadcn.
  - `lib/utils.ts` : cible de l'alias `utils` de shadcn ; les composants importent `cn` directement depuis le paquet `cn`.
  - `AppShell.tsx` : onglets (Aujourd'hui, Calendrier, Solde, Réglages) ; reçoit les services en prop (`AppServices`) et les passe aux écrans. `App.tsx` branche les vrais services et lit `?action=start`.
  - `format.ts`, `dayTypes.ts` : formats de dates FR, libellés et classes de couleur des types de demi-journée.
  - `theme.ts` : gestion clair/sombre.
- `src/services/` : règles métier et cas d'usage, en TS pur.
  - `models/` : types métier.
  - `ports/` : interfaces des repositories, implémentées par `data/`.
  - Calculs purs : `calendar.ts` (jours, semaines, mois), `workTime.ts` (durées, formats), `balance.ts` (objectifs, crédits d'absence et de férié, soldes), `geo.ts` (distance).
  - Services : `workTimerService` (démarrer/arrêter), `periodService` (corrections), `settingsService`, `balanceService` (semaine, mois, compteur), `halfDayService` (calendrier), `holidayService`, `workplaceService`, `autoStartService`.
  - `index.ts` : composition root qui branche les implémentations `data/` dans les services. C'est le seul point d'entrée de la présentation.
- `src/data/` : implémentations des ports.
  - `db.ts` : schéma Dexie.
  - Repositories IndexedDB (`dexie*Repository.ts`), horloge système.
  - `apiHolidayRepository.ts` : `calendrier.api.gouv.fr`, une année récupérée une fois puis servie depuis IndexedDB (hors ligne).
  - `geoplateformeGeocoder.ts` : adresse → coordonnées via `data.geopf.fr/geocodage` (successeur de l'API Adresse).
  - `browserLocation.ts` : API Geolocation du navigateur.
- `test/` : tests `*.test.ts(x)`, même structure par couche que `src/`. `test/architecture.test.ts` vérifie le sens des dépendances entre couches. `test/helpers/fakes.ts` : faux repositories en mémoire, fausse horloge, faux géocodeur et fausse position ; `test/helpers/holidays.ts` : réponses de l'API des fériés 2026 ; `test/helpers/services.ts` : `createTestServices()` branche les vrais services sur ces faux pour les tests d'écrans. Les tests de composants (`test/presentation/`) commencent par `// @vitest-environment happy-dom` et utilisent Testing Library ; le service est passé en prop à l'écran.
- `public/` : `logo.svg` (source des icônes) et icônes générées.
- `design/design-options.html` : référence statique des 3 propositions de design. Non buildée et plus mise à jour ; `src/index.css` fait foi.

## Architecture

- PWA Vite + React + TypeScript (strict), 100 % locale : pas de backend, pas de SSR.
- Trois couches, dépendances à sens unique : présentation → services → données.
  - **Exception (inversion de dépendance)** : `data/` peut faire `import type` depuis `services/models` et `services/ports`. Les services définissent les ports, `data/` les implémente : le métier ne dépend pas du stockage.
  - Ce sens est vérifié par `test/architecture.test.ts`.
- Seule la couche données accède à IndexedDB, au réseau (API des jours fériés) et à la géolocalisation.
  - **Exception** : la préférence de thème (préférence d'UI, pas une donnée métier) est en `localStorage` dans `presentation/theme.ts`.
- Les règles métier (solde, objectifs jour/demi-journée, fériés, démarrage auto) vivent dans `services/`, sans dépendance à React ni au stockage. Les services reçoivent leurs ports en paramètre (`createXService(repo)`) et se testent avec des faux.
- Démarrage auto :
  - l'app est ouverte par une automatisation de l'OS avec une action « démarrer » dans l'URL, lue par la présentation ;
  - le service vérifie la position par rapport au lieu de travail, puis démarre la période (idempotent) ;
  - iOS ne peut pas ouvrir l'app depuis une URL : réglage `autoStartOnOpen`, vérification à l'ouverture (`autoStartOnOpen()`).
- **Soldes** : règles de calcul dans `lots.md` (section Décisions) : jours terminés seulement (jusqu'à hier), à partir du premier jour saisi ; absences et fériés créditent l'objectif sur les jours travaillés.
- **Persistance** : ne jamais modifier une `version(n)` Dexie existante. Ajouter `version(n + 1)`, avec `upgrade()` si les données doivent migrer. Les données des utilisateurs doivent survivre aux mises à jour.

## Conventions de code

- Code, noms et commentaires en anglais. Textes de l'UI en français.
- Imports via l'alias `@/` (→ `src/`), tests compris. Pas d'extension `.ts` dans les imports.
- Exports nommés, pas d'`export default`.
- Dates :
  - instants en timestamp epoch ms (`number`), durées en ms ;
  - un jour est l'intervalle local `[minuit, minuit suivant)` (`localDayBounds`) ;
  - une période qui passe minuit compte pour chaque jour au prorata ;
  - affichage : total en `H:MM` (`formatDuration`), compteur en `H:MM:SS` (`formatClock`) ;
  - l'heure courante vient du port `Clock` (`data/systemClock.ts` en prod, faux en test). Jamais `Date.now()` dans les services.

## UI : Tailwind v4 + shadcn/ui

- Tailwind v4 via `@tailwindcss/vite`, sans `tailwind.config` : toute la config est dans `src/index.css`.
- shadcn (base Radix, preset Nova). Ajouter un composant : `pnpm dlx shadcn@latest add <nom>`, puis `pnpm format`.
- Les composants shadcn sont du code du repo et ont été modifiés. Ne pas utiliser `--overwrite` sans reporter ces changements :
  - cibles tactiles de 44 px (`h-11` sur button, input, select, tabs) ;
  - `sonner.tsx` branché sur `theme.ts` au lieu de `next-themes`.
- Design system : option A « Sobre pro ».
  - Les tokens sont des variables CSS dans `src/index.css` (`:root` pour le clair, `.dark` pour le sombre).
  - Utiliser les classes sémantiques (`bg-primary`, `text-muted-foreground`, `text-success`, `bg-day-onsite`…), jamais de couleur en dur.
  - Types de demi-journée : `day-onsite`, `day-remote`, `day-leave`, `day-rtt`, `day-sick`, `day-other`, `day-holiday`.
- Thème clair/sombre (classe `.dark` sur `<html>`) :
  - le choix `light` / `dark` / `system` est mémorisé dans `localStorage` (`ttw-theme`) ;
  - un script inline dans `index.html` l'applique avant le premier rendu ;
  - toute modification se fait dans les deux fichiers (`index.html` et `theme.ts`).
- Mobile : respecter les safe areas (`env(safe-area-inset-*)`, `viewport-fit=cover`).
- Police Inter servie en local (`@fontsource-variable/inter`), pour fonctionner hors ligne.

## Git

- On travaille sur `dev`. Jamais de commit direct sur `main`. Pas de commit ni de push sans demande.
- Un seul commit par lot : `feat(lot-N): <titre du lot>`. Hors lot : `chore: …` / `fix: …`.
- Les PR vont de `dev` vers `main`.
- Avant toute PR : `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` et `pnpm build` passent.

## Secrets

- Le dépôt est public : aucun secret dans un fichier versionné.
- Les valeurs vont dans `.env.local`, ignoré par Git. Le repo ne contient que `.env.example`, sans valeurs.
- Ne lis jamais `.env` ni `.env.local`.
