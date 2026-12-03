# LPELIA AI

LPELIA AI est un serveur MCP en TypeScript qui transforme une demande en langage naturel en brief technique et en squelette de projet multi-cible (web, Android, desktop).

> État : MVP de développement. Le serveur expose des outils MCP et des adaptateurs IA optionnels. Il ne prétend pas générer une application complète prête pour la production, ni exécuter ou déployer du code généré.

## Prérequis
- Windows 10/11
- Node.js 22+
- VS Code

## Installation (Windows CMD)
```cmd
git clone https://github.com/danielservice225-dot/LPELIA-AI.git
cd LPELIA-AI
copy .env.example .env
npm install
npm run check
npm start
```

Pour tester le protocole MCP, laisse le serveur démarré dans ce terminal, ouvre un second CMD dans le dossier du projet et exécute :
```cmd
npm run test:mcp
```
Le test vérifie la découverte des cinq outils et appelle `analyze_request` ainsi que `list_providers`.

Le serveur MCP Streamable HTTP écoute sur `http://localhost:3000/mcp`. Vérification : `http://localhost:3000/health`.

## Configuration IA
Définir au besoin `OPENAI_API_KEY` et/ou `GEMINI_API_KEY` dans `.env`. Ne jamais publier ce fichier. Le mode hybride essaie OpenAI puis Gemini. Sans clé, l'outil d'analyse et la génération de structure locale restent disponibles ; la génération assistée par IA renvoie une erreur explicite.

## Outils MCP
- `analyze_request` : transforme une demande en brief structuré.
- `list_providers` : affiche les fournisseurs configurés.
- `generate_project_scaffold` : crée un squelette minimal dans le répertoire de travail.
- `generate_architecture_with_ai` : demande une proposition d'architecture à un fournisseur configuré.
- `run_project_checks` : contrôle la présence des fichiers essentiels sans exécuter le code généré.

## Sécurité et limites
- Le chemin de génération est limité au dossier `workspace`.
- Les fichiers existants ne sont pas écrasés.
- Le code généré n'est jamais exécuté.
- Aucun secret ne doit être commité.
- Les contrôles actuels sont des vérifications structurelles, pas une certification de qualité ou de sécurité.

## Scripts
- `npm run build` : compilation TypeScript.
- `npm test` : tests unitaires.
- `npm run check` : compilation et tests unitaires.
- `npm run test:mcp` : test de connexion au protocole MCP (serveur déjà démarré dans un autre terminal).
- `npm start` : serveur MCP.

## Développement
Projet conçu pour VS Code sous Windows, sans WSL. Voir `.vscode/tasks.json`.
