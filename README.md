# Pokédex React Native

Base Expo Router prête pour les trois premiers TP: recherche, favoris et mode sombre.

## Lancer l’app

1. Démarrer l’API locale depuis `api/`.

   ```bash
   npm run dev
   ```

2. Démarrer l’app Android depuis `Pokedex/` avec l’émulateur ouvert sur la même machine.

   ```bash
   npm run android
   ```

L’app utilise par défaut `http://10.0.2.2:3000` sur Android Emulator pour joindre l’API du PC hôte. Si besoin, vous pouvez forcer l’URL avec `EXPO_PUBLIC_API_URL`.

## Ce qui est déjà en place

- Navigation Expo Router par onglets
- Recherche et filtres de base
- Favoris persistants avec AsyncStorage
- Thème clair/sombre centralisé
- Détail Pokémon avec statistiques et évolution

## Structure utile pour les TP

- `src/services/` pour l’accès API et la logique métier
- `src/contexts/` pour les états globaux comme le thème et les favoris
- `src/components/` pour les blocs UI réutilisables
- `src/app/` pour les routes Expo Router

## Ajouter une fonctionnalité

1. Ouvrez le guide correspondant dans `guides-tp/`.
2. Branchez la logique dans `src/services/` ou `src/contexts/` si l’état est partagé.
3. Créez ou ajustez l’écran dans `src/app/`.
4. Réutilisez les composants communs avant d’en créer de nouveaux.
