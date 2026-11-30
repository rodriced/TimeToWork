# Lots · TimeToWork

Chaque lot est un parcours utilisateur de bout en bout : écran → règles métier → base. Les lots se font dans l'ordre ; chacun ne dépend que des précédents.

## Lot 1 · Démarrer et arrêter une période de travail

J'ouvre l'app et j'appuie sur « Démarrer ». Un compteur tourne. J'appuie sur « Arrêter » et la période est enregistrée ; je vois le total travaillé aujourd'hui.

- [x] Étant donné aucune période en cours, quand j'appuie sur « Démarrer », alors une période démarre à l'heure actuelle et le compteur tourne.
- [x] Étant donné une période en cours, quand j'appuie sur « Arrêter », alors la période est close et sa durée s'ajoute au total du jour.
- [x] Étant donné une période en cours, quand je ferme puis rouvre l'app, alors la période est toujours en cours avec la bonne durée écoulée.
- [x] Étant donné deux périodes terminées aujourd'hui (2 h et 1 h 30), quand j'ouvre l'app, alors le total du jour affiche 3:30.
- [x] Étant donné une période en cours, quand je regarde l'écran, alors « Démarrer » n'est pas proposé (une seule période en cours à la fois).

## Lot 2 · Régler mon objectif et voir mon solde de la semaine

Dans les réglages, je saisis mon objectif hebdomadaire et mon nombre de jours travaillés. L'écran principal affiche mon solde de la semaine : heures en plus ou en moins.

- [x] Étant donné un objectif de 35 h sur 5 jours, quand je consulte mes réglages, alors l'objectif jour affiché est 7:00 et la demi-journée 3:30.
- [x] Étant donné une semaine terminée avec 36 h travaillées, quand je consulte le solde de la semaine, alors il affiche +1:00.
- [x] Étant donné un objectif modifié de 35 h à 39 h, quand je reviens sur l'écran principal, alors le solde est recalculé avec 7:48 par jour.
- [x] Étant donné des réglages enregistrés, quand je ferme puis rouvre l'app, alors ils sont conservés.

## Lot 3 · Corriger une période oubliée ou erronée

J'ouvre un jour passé, je vois ses périodes et je peux en ajouter, en modifier ou en supprimer. Le total du jour et le solde se mettent à jour.

- [x] Étant donné un jour où j'ai oublié d'arrêter, quand je corrige l'heure de fin, alors la durée, le total du jour et le solde de la semaine sont recalculés.
- [x] Étant donné un jour sans période, quand j'ajoute une période de 9:00 à 12:30, alors elle est enregistrée et le jour affiche 3:30.
- [x] Étant donné une période, quand je la supprime, alors elle disparaît et les totaux sont recalculés.
- [x] Étant donné une saisie avec une fin avant le début, ou qui chevauche une autre période, quand je valide, alors elle est refusée avec un message.

## Lot 4 · Planifier mes demi-journées dans le calendrier

J'ouvre la vue mois et j'attribue un type à une demi-journée, passée ou future : sur place, télétravail, congés, RTT, maladie, autre. Les absences comptent comme du temps dû dans le solde.

- [x] Étant donné la vue mois, quand je l'ouvre, alors chaque demi-journée renseignée affiche la couleur de son type.
- [x] Étant donné une demi-journée future marquée RTT, quand je ferme puis rouvre l'app, alors elle est toujours marquée RTT.
- [x] Étant donné une demi-journée de RTT et 3 h 30 travaillées le même jour (objectif 35 h / 5 j), quand je consulte le solde du jour, alors il est de 0.
- [x] Étant donné une journée entière de congés, quand je consulte le solde de la semaine, alors elle compte pour 7 h.

## Lot 5 · Voir les jours fériés dans mon calendrier

Je choisis ma zone (France métropolitaine ou Alsace-Moselle). Les jours fériés sont récupérés depuis l'API officielle, apparaissent dans le calendrier et comptent comme absences.

- [x] Étant donné la zone métropole, quand j'ouvre le mois de mai, alors le 1er, le 8 et l'Ascension sont marqués fériés.
- [x] Étant donné la zone Alsace-Moselle, quand j'ouvre avril et décembre, alors le Vendredi saint et le 26 décembre sont aussi marqués fériés.
- [x] Étant donné un jour férié en semaine, quand je consulte le solde de la semaine, alors il compte pour 7 h.
- [x] Étant donné des fériés déjà récupérés, quand j'ouvre le calendrier hors connexion, alors ils restent affichés.

## Lot 6 · Suivre mon solde du mois et mon compteur d'heures sup

L'écran solde affiche le solde de chaque semaine, le cumul du mois et le compteur global depuis le début.

- [x] Étant donné une semaine à cheval sur deux mois, quand je consulte le solde de chaque mois, alors chaque jour est compté dans son mois.
- [x] Étant donné +1 h en semaine 1 et −30 min en semaine 2, quand je consulte le compteur global, alors il affiche +0:30.
- [x] Étant donné une correction sur un mois passé, quand je consulte le compteur global, alors il est recalculé.

## Lot 7 · Définir mon lieu de travail

Dans les réglages, je définis mon lieu de travail par une adresse, ma position actuelle ou des coordonnées GPS, et un rayon. Il est enregistré pour le démarrage auto.

- [x] Étant donné ma position actuelle, quand je choisis « Utiliser ma position », alors ses coordonnées sont enregistrées comme lieu de travail.
- [x] Étant donné une adresse saisie, quand je valide, alors elle est convertie en coordonnées et enregistrée.
- [x] Étant donné un rayon négatif ou nul, quand je valide, alors la saisie est refusée.
- [x] Étant donné un lieu enregistré, quand je ferme puis rouvre l'app, alors il est toujours là.

## Lot 8 · Démarrer automatiquement en arrivant au travail

Une automatisation du téléphone (Raccourcis iOS, MacroDroid/Tasker Android) ouvre l'app avec l'action « démarrer ». L'app vérifie ma position et démarre la période. Un écran explique comment créer l'automatisation.

- [x] Étant donné que je suis dans le rayon du lieu de travail, quand l'app est ouverte avec l'action « démarrer », alors une période démarre.
- [x] Étant donné une période déjà en cours, quand l'app est ouverte avec l'action « démarrer », alors rien ne change (pas de doublon).
- [x] Étant donné que je suis hors du rayon, quand l'app est ouverte avec l'action « démarrer », alors aucune période ne démarre et l'app l'indique.
- [x] Étant donné un jour marqué télétravail ou absence, quand l'app est ouverte avec l'action « démarrer », alors aucune période ne démarre et l'app l'indique.

## Lot 9 · Refonte du design « Sobre pro évolué »

J'ouvre l'app et je vois d'un coup d'œil où j'en suis : le temps qu'il me reste à faire aujourd'hui, mon solde de la semaine et celui du mois. Tous les écrans adoptent le design de la direction A de `design/app-mockup.html` (tokens actuels, hiérarchie plus forte), en clair comme en sombre.

- [x] Étant donné un objectif jour de 7:00 et 5:30 travaillées, quand j'ouvre « Aujourd'hui », alors le temps restant affiché est 1:30 et un anneau montre la progression.
- [x] Étant donné une période en cours, quand je regarde « Aujourd'hui », alors l'heure de fin estimée (maintenant + temps restant) est affichée et le temps restant diminue avec le compteur.
- [x] Étant donné 7:30 travaillées pour un objectif de 7:00, quand j'ouvre « Aujourd'hui », alors l'écran indique « Objectif atteint » et +0:30.
- [x] Étant donné une demi-journée de RTT le matin, quand j'ouvre « Aujourd'hui », alors l'objectif de travail est 3:30 et le crédit RTT 3:30 est indiqué.
- [x] Étant donné des jours terminés cette semaine et ce mois, quand j'ouvre « Aujourd'hui », alors les tuiles Semaine et Mois affichent leur solde signé (jours terminés, jusqu'à hier), coloré en vert ou rouge, et le compteur d'heures sup est rappelé.
- [x] Étant donné les tuiles Semaine, Mois et compteur, quand je touche l'une d'elles, alors l'onglet Solde s'ouvre.
- [x] Étant donné le calendrier, quand je touche un jour, alors une feuille s'ouvre depuis le bas avec le type du matin, de l'après-midi et les périodes du jour.
- [x] Étant donné l'onglet Solde, quand je l'ouvre, alors le compteur d'heures sup est mis en avant, suivi du solde du mois et d'une ligne par semaine avec une barre positive ou négative.
- [x] Étant donné les réglages, quand je les ouvre, alors ils sont groupés en sections (Temps de travail, Lieu de travail, Démarrage automatique, Jours fériés, Apparence), avec les jours travaillés en boutons ronds et le thème en contrôle segmenté.
- [x] Étant donné le thème sombre, quand je parcours les 4 onglets, alors aucune couleur n'est en dur (vérification `grep` de `.claude/rules/presentation.md`) et le rendu est lisible.

## Décisions

- **Dates** (lot 1) : instants en epoch ms, jour local `[minuit, minuit)`, période à cheval sur minuit répartie (détail dans CLAUDE.md).
- **Jours travaillés** (lot 2) : choisis par cases à cocher dans les réglages, lundi → vendredi par défaut. Le nombre de jours = jours cochés.
- **Journée en cours** (lots 2, 6) : les soldes couvrent les jours terminés (jusqu'à hier) ; aujourd'hui est affiché à part (travaillé / objectif du jour).
- **Chevauchement** (lot 3) : une période qui chevauche une autre est refusée.
- **Types de demi-journée** (lot 4) : seules les absences (congés, RTT, maladie, autre) créditent l'objectif d'une demi-journée ; sur place et télétravail ne créditent rien.
- **Fériés** (lot 5) : un férié sur un jour non travaillé ne compte pas.
- **Compteur global** (lot 6) : démarre au premier jour saisi (période ou demi-journée).
- **Adresse** (lot 7) : conversion via l'API Adresse officielle, en plus de « Utiliser ma position » et des coordonnées GPS.
- **Démarrage auto** (lot 8) : URL `/?action=start` ; matin avant 13:00, après-midi ensuite.
- **Démarrage auto sur iOS** : iOS n'ouvre pas une web app installée depuis une URL (Safari, stockage séparé). Réglage « Vérifier la position à l'ouverture » : même vérification au lancement et au retour au premier plan, seulement les jours travaillés et tant qu'aucune période n'est saisie ce jour-là ; silencieux sauf si une période démarre.
- **Navigation** : onglets en bas (Aujourd'hui, Calendrier, Solde, Réglages).
- **Thème** : choix Clair / Sombre / Système dans les réglages (lot 2).
