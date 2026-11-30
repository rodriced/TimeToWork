# TimeToWork

Suivi du temps de travail sur téléphone : démarrer et arrêter des périodes, corriger un oubli, planifier ses demi-journées (sur place, télétravail, congés, RTT…), voir son solde de la semaine, du mois et son compteur d'heures sup.

C'est une PWA 100 % locale : pas de compte, pas de serveur, les données restent dans le navigateur du téléphone (IndexedDB). Elle fonctionne hors connexion une fois installée.

## Installation

### 1. Héberger l'app

Il n'y a pas d'instance publique : il faut construire l'app et la servir soi-même.

Prérequis : Node.js et pnpm (version fixée dans `package.json`, champ `packageManager`).

```sh
pnpm install
pnpm build        # produit le dossier dist/
pnpm preview      # pour tester le build en local
```

Publiez le contenu de `dist/` sur n'importe quel hébergement de fichiers statiques **en HTTPS**. Le HTTPS est obligatoire : sans lui, le navigateur refuse l'installation de la PWA et l'accès à la position.

L'app est prévue pour être servie à la racine du domaine (`https://exemple.fr/`), pas dans un sous-dossier.

**Version de démo** : construite avec `VITE_DEMO=true` (variable d'environnement du build, par exemple dans les réglages du projet Vercel), l'app affiche dans les Réglages un bouton « Charger les données de démo ». Il remplace toutes les données par huit semaines d'exemple. Le bouton est toujours visible avec `pnpm dev`.

### 2. Installer sur le téléphone

- **iPhone (Safari)** : ouvrez l'adresse, bouton Partager → « Sur l'écran d'accueil ».
- **Android (Chrome)** : ouvrez l'adresse, menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »).

Utilisez ensuite toujours l'icône de l'écran d'accueil. Sur iPhone en particulier, l'app installée et Safari ont **des données séparées** : une période saisie dans Safari n'apparaît pas dans l'app.

### 3. Régler l'app

Dans l'onglet **Réglages** :

1. Objectif hebdomadaire et jours travaillés (35 h, du lundi au vendredi par défaut).
2. Zone des jours fériés : France métropolitaine ou Alsace-Moselle.
3. Lieu de travail : par adresse, par votre position actuelle ou par coordonnées GPS, avec un rayon (100 m par défaut).
4. Démarrage automatique : voir ci-dessous.

## Démarrage automatique selon le lieu

L'app ne surveille pas votre position en arrière-plan : une PWA ne le peut pas. C'est une automatisation du téléphone qui détecte l'arrivée au travail ; l'app vérifie ensuite la position au moment où elle est ouverte.

### Android : automatique

Avec MacroDroid ou Tasker : déclencheur « entrée dans une zone » sur le lieu de travail, action « ouvrir l'URL » `https://<votre-domaine>/?action=start`. L'adresse exacte est affichée et copiable dans Réglages.

L'app s'ouvre, vérifie que vous êtes dans le rayon et démarre la période.

### iPhone : un geste reste nécessaire

iOS ne sait pas ouvrir une app installée depuis l'écran d'accueil à partir d'une URL : l'adresse s'ouvrirait dans Safari, qui n'a pas les mêmes données. Le contournement :

1. Dans Réglages, activez « Vérifier la position à l'ouverture ».
2. Dans l'app Raccourcis : Automatisation → « Arriver » au lieu de travail → « Exécuter immédiatement » → action « Afficher une notification ».
3. À la notification, ouvrez TimeToWork depuis son icône : la période démarre.

Cette vérification à l'ouverture ne se fait que les jours travaillés et tant qu'aucune période n'a été saisie dans la journée, pour ne pas redémarrer après une pause. Elle reste silencieuse si elle ne démarre rien.

### Cas où la période ne démarre pas

Dans tous les cas, l'app ne démarre rien et (sauf en vérification à l'ouverture) l'indique :

- une période est déjà en cours (pas de doublon) ;
- aucun lieu de travail n'est défini ;
- le jour est férié ;
- la demi-journée en cours est marquée télétravail, congés, RTT, maladie ou autre (le matin s'arrête à 13:00) ;
- la position est indisponible : autorisation refusée, GPS désactivé, pas de réponse en 15 secondes ;
- vous êtes hors du rayon.

### Limites à connaître

- **Précision** : la position du navigateur peut être imprécise de plusieurs dizaines de mètres, surtout en intérieur. Un rayon trop petit (moins de 100 m) peut faire échouer le démarrage alors que vous êtes au bureau.
- **Zone de l'automatisation** : la zone d'arrivée réglée dans Raccourcis ou MacroDroid est indépendante du rayon de l'app. Si elle est plus large, l'app peut s'ouvrir avant que vous soyez dans le rayon et refuser de démarrer.
- **Déclenchement par l'OS** : iOS et Android décident du moment où l'arrivée est détectée ; cela peut prendre quelques minutes ou échouer (économie d'énergie, localisation désactivée pour l'app d'automatisation).
- **Autorisation de position** : sur iPhone, l'app installée peut redemander l'autorisation de localisation à certains lancements.
- **Pas d'arrêt automatique** : seul le démarrage est automatique. Pensez à arrêter la période en partant ; un oubli se corrige ensuite dans le détail du jour.
- **Un seul lieu de travail.**
- **Testé uniquement par les tests automatisés** : les automatisations réelles sur iPhone et Android n'ont pas encore été vérifiées sur appareil.

## Données

Tout est stocké dans le navigateur du téléphone. Supprimer l'app, vider les données du site ou changer de téléphone efface l'historique : il n'y a ni synchronisation ni sauvegarde.

Seuls deux services externes sont appelés : `calendrier.api.gouv.fr` pour les jours fériés (une fois par an et par zone, puis gardé en cache) et `data.geopf.fr` pour convertir une adresse en coordonnées.

## Développement

Voir `CLAUDE.md` pour l'architecture et les conventions. Commandes principales :

```sh
pnpm dev          # serveur de dev (sans service worker)
pnpm test         # tests
pnpm typecheck && pnpm lint && pnpm format:check
```
