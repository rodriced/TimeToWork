# ADR 003 — Données 100 % locales dans IndexedDB via Dexie

- Status: accepted
- Date: 2026-11-28
- Scope: framing

## Context

L'app est une PWA utilisée sur téléphone, souvent au moment d'arriver au travail ou d'en partir : elle doit fonctionner hors ligne. Les données (horaires, absences, position du lieu de travail) sont personnelles. Le projet n'a pas de budget ni d'envie d'exploiter un serveur.

## Decision

Aucun backend. Toutes les données sont stockées dans IndexedDB, via Dexie (`src/data/db.ts`).

- Le schéma est versionné : une `version(n)` existante n'est jamais modifiée ; tout changement passe par `version(n + 1)`, avec `upgrade()` si les données migrent.
- Les seuls appels réseau sont des lectures de données publiques (jours fériés, géocodage), mises en cache quand c'est possible.

## Considered options

- Backend avec base de données — rejected because il faudrait l'héberger, gérer des comptes et sécuriser des données personnelles, pour un usage mono-utilisateur.
- `localStorage` — rejected because API synchrone, quota faible, pas d'index ni de requêtes par plage de dates.
- API IndexedDB brute — rejected because verbeuse et sans gestion des migrations de schéma.

## Consequences

- L'app fonctionne hors ligne et les données ne quittent pas l'appareil.
- Pas de synchronisation entre appareils ni de sauvegarde : vider les données du navigateur efface tout.
- Les migrations Dexie doivent être écrites avec soin : une erreur touche directement les données des utilisateurs.
