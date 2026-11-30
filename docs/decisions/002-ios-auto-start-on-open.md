# ADR 004 — Démarrage auto sur iOS par vérification à l'ouverture

- Status: accepted
- Date: 2026-11-28
- Scope: story lot-8

## Context

Le démarrage auto repose sur une automatisation de l'OS qui ouvre l'app avec `/?action=start` en arrivant au travail. Sur iOS, une web app installée ne peut pas être ouverte depuis une URL : le lien s'ouvre dans Safari, dont le stockage est séparé de celui de la PWA. L'action ne voit donc pas les données de l'utilisateur.

## Decision

Ajouter le réglage `autoStartOnOpen` (« Vérifier la position à l'ouverture »). Quand il est actif, `autoStartOnOpen()` fait la même vérification de position que `/?action=start`, au lancement et au retour au premier plan :

- seulement les jours travaillés ;
- tant qu'aucune période n'est saisie ce jour-là ;
- en silence, sauf si une période démarre.

Le mécanisme par URL reste utilisé sur les autres plateformes.

## Considered options

- Garder seulement l'URL `/?action=start` — rejected because sur iOS elle s'exécute dans Safari, sans accès aux données de la PWA.
- Géolocalisation en arrière-plan ou geofencing — rejected because une PWA n'a pas accès à la position en arrière-plan.
- App native ou wrapper (Capacitor) — rejected because il faudrait sortir du modèle PWA 100 % web et publier sur l'App Store.

## Consequences

- Sur iOS, il faut ouvrir l'app pour que la période démarre : le démarrage n'est plus vraiment automatique.
- La vérification est idempotente, donc ouvrir l'app plusieurs fois ne crée pas de doublon.
- Deux chemins d'entrée (URL et ouverture) partagent la même logique dans `autoStartService`.
