# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# TimeToWork

Une app de suivi de temps de travail, construit lot par lot.

## Avant tout travail
- Lis INTENT.md (produit, règles de calcul du solde, critères d'acceptation).
- Lis les règles du projet dans .claude/rules/.

## Commandes
- `pnpm dev` : lancer l'app.
- `pnpm build` : typecheck (`tsc -b`) + build PWA dans `dist/`.
- `pnpm lint` : oxlint.
- `pnpm test` : tests unitaires (Vitest, IndexedDB simulée par fake-indexeddb). `pnpm test:watch` en mode watch.
- Un seul test : `pnpm test test/services/balance.test.ts` ou `pnpm test -t "nom du test"`.

## Arborescence
- `src/presentation/` : composants React. N'appelle que `services/`.
- `src/services/` : règles métier et cas d'usage, en TS pur.
- `src/data/` : accès IndexedDB (Dexie) et API des jours fériés.
- `test/` : tests `*.test.ts`, même structure par couche que `src/` (`test/services/`, `test/data/`…).

## Architecture
- PWA Vite + React + TypeScript, 100 % locale : pas de backend, pas de SSR.
- Trois couches : présentation → service → données. Seule la couche données accède au stockage (IndexedDB) et au réseau (API des jours fériés).
- Les règles métier (solde, objectifs jour/demi-journée, fériés, démarrage auto) vivent dans la couche service, sans dépendance à React ni au stockage, pour être testables unitairement.
- Démarrage auto : l'app est ouverte par une automatisation de l'OS avec une action « démarrer ». L'app vérifie la position par rapport au lieu de travail, puis démarre la période (idempotent).

## Git
- On travaille sur dev. Jamais de commit direct sur main.
- Un seul commit par lot : feat(lot-N): <titre du lot>.
- Les PR vont de dev vers main.
- Les tests passent avant toute PR.

## Secrets
- Les valeurs vont dans .env.local, ignoré par Git. Le repo ne contient que .env.example, sans valeurs.
- Ne lis jamais .env ni .env.local.
