---
paths:
  - 'src/presentation/**'
---

# Couche présentation

- N'appelle que la couche service, via `@/services` (composition root). Jamais `@/data`.
- N'utilise que les composants du design system (`@/presentation/components/ui`). S'il en manque un : `pnpm dlx shadcn@latest add <nom>`.
- Aucune couleur en dur (hex, rgb, `bg-blue-500`…). Uniquement les tokens sémantiques : `bg-primary`, `text-muted-foreground`, `text-success`, `bg-day-onsite`…
- Pas de règle métier : les calculs et les décisions vont dans `services/`.

## Comment vérifier

- `pnpm test test/architecture.test.ts` : aucun import de `data/`.
- `grep -rnE '#[0-9a-fA-F]{3,8}\b|rgb\(|(bg|text|border)-(red|blue|green|slate|gray|zinc|neutral)-[0-9]' src/presentation --exclude-dir=ui --exclude=theme.ts` : aucun résultat. `theme.ts` est exclu : il contient les couleurs de `<meta name="theme-color">`, qui ne peuvent pas venir d'une variable CSS.
- Rendu correct en clair et en sombre.
