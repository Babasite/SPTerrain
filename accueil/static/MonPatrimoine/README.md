# MonPatrimoine — base 1.0

Réorganisation conservatrice de l'archive originale. Ouvrir index.html après extraction complète. Avant remplacement, exporter les données depuis l'ancien site et conserver l'archive originale. Le stockage navigateur dépend de l'origine et parfois du chemin du fichier : restaurer la sauvegarde si nécessaire.

## Architecture
- js/core/application.js : état, stockage, tableau de bord et fonctions communes.
- js/finance/ : capital, performance, rente, alertes financières.
- js/storage/backup.js : validation et chiffrement des sauvegardes.
- js/features/ : portefeuille, planification, analyse, documents, transactions, historique, rapports et démonstration.
- js/ui/ : navigation, sections et adaptation mobile.
- css/ : styles existants.

Les noms internes historiques et l'ordre des 17 scripts sont conservés intentionnellement. Les surcharges de save/render et les dépendances globales existent toujours : ne pas changer l'ordre de chargement sans tests. Aucune formule financière ni clé de stockage n'a été modifiée. Le jeu de démonstration original est conservé ; vérifier qu'il ne contient pas de données personnelles avant publication.

## Contrôles
Syntaxe JavaScript vérifiée avec Node.js. Les tentatives de test Chromium ont été bloquées par la configuration de l'environnement (ERR_BLOCKED_BY_ADMINISTRATOR), y compris via serveur local. Aucun test fonctionnel navigateur ni validation exhaustive des calculs n'est donc revendiqué.

## Suite recommandée
Créer des tests de référence des calculs et des parcours avant de supprimer les surcharges historiques. Modifier une fonctionnalité à la fois et conserver les formats de sauvegarde. Cette livraison est une réorganisation structurelle, pas une réécriture complète.
