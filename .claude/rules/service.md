---
paths:
  - 'src/services/**'
  - 'test/services/**'
---

# Couche service

- Porte toutes les règles métier : solde, objectifs, demi-journées, fériés, démarrage auto.
- TS pur : aucune dépendance à React, Dexie, `window` ou au réseau.
- Définit les types métier (`models/`) et les interfaces dont elle a besoin (`ports/`). Les services reçoivent leurs ports en paramètre.
- Tests écrits avant le code : on écrit d'abord le test qui échoue (à partir des critères d'INTENT.md), puis le code qui le fait passer.

## Comment vérifier

- `pnpm test test/services` : tous les tests passent.
- Chaque règle métier a son test dans `test/services/`.
- `pnpm test test/architecture.test.ts` : aucun import de `presentation/`.
