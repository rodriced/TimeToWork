# Intention · TimeToWork

## Produit

- Une application pour saisir son temps travaillé par jour.
- Interface simple pour démarrer et arrêter rapidement une période de travail. Plusieurs périodes possibles par jour.
- Objectif hebdomadaire réglable (35h, 39h…) sur un nombre de jours réglable (5 par défaut).
  Objectif jour = objectif hebdo / nombre de jours ; demi-journée = moitié de l'objectif jour.
- Je vois mon solde (heures en trop ou manquantes) par semaine, cumulé sur le mois, et cumulé depuis le début (compteur d'heures sup).
- J'enregistre mes demi-journées : sur place, télétravail, congés, RTT, maladie, autre. À l'avance si besoin. Vue calendrier.
- Absences et travail sont comptés de la même façon (une demi-journée d'absence vaut l'objectif d'une demi-journée).
- Les jours fériés sont récupérés depuis l'API officielle (France, avec le cas Alsace-Moselle) et comptés comme absences.
- Je peux corriger une période ou un jour passé (oubli ou erreur).
- Le lieu de travail est défini par une adresse ou des coordonnées GPS et un rayon.
- La période de travail démarre automatiquement quand j'arrive sur mon lieu de travail, via une automatisation du téléphone (Raccourcis iOS, MacroDroid/Tasker Android) qui ouvre l'app. En télétravail, démarrage manuel.

## Architecture

- PWA (Vite + React + TypeScript) installable sur iOS et Android.
- Une architecture en 3 couches : présentation, service, données.
- Seule la couche données échange avec le stockage.
- Données stockées en local (IndexedDB). Sauvegarde locale uniquement pour l'instant.
- Les règles métier ont des tests unitaires.

## Contraintes

- Pas d'abonnement développeur sur les stores.
- Un seul utilisateur.

## Hors périmètre

- Pas d'authentification, pas de gestion de droits, pas de multi-utilisateur.
- Pas de synchronisation cloud.
- Jours fériés hors France.

## Critères d'acceptation

### Compteur

- Commencer ou arrêter le travail contrôle le compteur de temps de travail.
- Quand j'enregistre mes jours, ils sont toujours là quand je reviens dans l'app.

### Démarrage auto

- Ouvrir l'app via l'action « démarrer » en étant dans le rayon du lieu de travail démarre une période.
- Si une période est déjà en cours, rien ne change (pas de doublon).
- Hors du rayon, ou si le jour est marqué télétravail/absence, aucune période ne démarre et l'app l'indique.

### Solde

- Objectif 35h sur 5 jours : objectif jour = 7h, demi-journée = 3h30.
- Une semaine avec 36h travaillées donne un solde de +1h.
- Une demi-journée de RTT + 3h30 travaillées donne un solde de 0 pour ce jour.
- Un jour férié en semaine compte pour 7h.
- Le solde du mois est la somme des soldes de ses jours (une semaine à cheval sur deux mois est répartie).
- Le compteur global est la somme de tous les soldes.
- Corriger une période recalcule les soldes concernés.

### Calendrier

- La vue mois affiche le type de chaque demi-journée.
- Une demi-journée future saisie est toujours là après fermeture de l'app.
- Les jours fériés français apparaissent. En zone Alsace-Moselle, le Vendredi saint et le 26 décembre en plus.
- Hors connexion, les jours fériés déjà récupérés restent affichés.
