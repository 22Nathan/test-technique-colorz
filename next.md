# Gestion des fichiers volumineux

Afin d'assurer une bonne compatibilité avec des fichiers volumineux, il est recommandé d'utiliser une approche basée sur des **streams**.

La lecture complète d'un fichier en mémoire (`readFile`) peut entraîner une consommation importante de ressources lorsque la taille des fichiers augmente. L'utilisation de streams permet de traiter les données progressivement sans charger l'intégralité du contenu en mémoire.

Cette approche améliore :

* la gestion de la mémoire ;
* la scalabilité lors du traitement de gros volumes de données ;
* la robustesse de l'application face à des fichiers de taille importante.

Pour les fichiers CSV ou JSON volumineux, il est donc préférable d'utiliser des lecteurs en streaming afin de traiter les données au fil de leur lecture.
