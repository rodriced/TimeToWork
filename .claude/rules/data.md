---
paths:
  - 'src/data/**'
  - 'test/data/**'
---

# Couche données

- Seule couche qui parle à la base (IndexedDB via Dexie). Elle gère aussi les autres sources externes : API des jours fériés, géolocalisation.
- Implémente les ports de `services/ports`. Elle n'importe de `services/` que des types (`import type`).
- Aucune règle métier : elle lit, écrit et convertit les données.
- Ne jamais modifier une `version(n)` Dexie existante. Ajouter `version(n + 1)`, avec `upgrade()` si besoin.

## Comment vérifier

- `pnpm test test/data` : tous les tests passent (IndexedDB simulée par fake-indexeddb).
- `grep -rlnE "from ['\"]dexie['\"]" src --exclude-dir=data` : aucun résultat.
- `pnpm test test/architecture.test.ts` : seulement des `import type` vers `services/`.
