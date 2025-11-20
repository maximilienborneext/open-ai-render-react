# Application React avec OpenAI API + ChatGPT Widget

Application React moderne **hybride** qui fonctionne en deux modes :
- 🌐 **Mode Standalone** : Application web classique avec API OpenAI directe
- 🤖 **Mode ChatGPT Widget** : Widget intégré dans ChatGPT via MCP (Model Context Protocol)

Construite avec Vite, TypeScript, et une suite de tests complète.

## 🚀 Démarrage rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer votre clé API OpenAI
cp .env.example .env
# Éditer .env et ajouter votre clé API

# 3. Lancer l'application
npm run dev
```

Ouvrez [http://localhost:5173](http://localhost:5173) dans votre navigateur.

### 🤖 Mode ChatGPT Widget (avec MCP)

Pour utiliser l'app comme widget intégré dans ChatGPT :

```bash
# 1. Builder le widget
npm run build

# 2. Installer et démarrer le serveur MCP
npm run mcp:install
npm run mcp:start

# 3. Exposer sur internet (ngrok pour dev)
ngrok http 8787

# 4. Configurer dans ChatGPT
# Settings → Connectors → Create → URL: https://your-ngrok-url.app/mcp
```

📖 **Guide complet** : Voir [MCP_GUIDE.md](MCP_GUIDE.md)

## ✨ Fonctionnalités

- **Mode hybride** : Standalone OU ChatGPT Widget
- Interface de chat moderne et responsive
- Intégration complète avec l'API OpenAI
- **Serveur MCP** avec 3 outils pour ChatGPT
- Support des conversations contextuelles
- **Hooks window.openai** pour intégration ChatGPT
- Gestion d'erreurs robuste
- Tests unitaires complets (18 tests)
- Configuration TypeScript stricte
- Design moderne avec animations CSS

## 📋 Prérequis

- Node.js (version 16 ou supérieure)
- npm ou yarn
- Clé API OpenAI ([obtenir une clé](https://platform.openai.com/api-keys))

## 🔧 Installation

### 1. Installer les dépendances

```bash
npm install
```

### 2. Configuration

Créez un fichier `.env` à partir du template :

```bash
cp .env.example .env
```

Éditez `.env` et ajoutez votre clé API OpenAI :

```env
VITE_OPENAI_API_KEY=votre_cle_api_openai
VITE_OPENAI_MODEL=gpt-4o-mini
```

⚠️ **Important** : Ne committez jamais le fichier `.env` dans Git !

### 3. Lancer l'application

```bash
npm run dev
```

## 📜 Scripts disponibles

### Application Web

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lance le serveur de développement |
| `npm run build` | Compile l'application pour la production + widget |
| `npm run preview` | Prévisualise le build de production |
| `npm test` | Lance les tests en mode watch |
| `npm run test:ui` | Lance les tests avec interface UI |
| `npm run test:coverage` | Génère le rapport de couverture |
| `npm run lint` | Vérifie le code avec ESLint |

### Serveur MCP (ChatGPT Widget)

| Commande | Description |
|----------|-------------|
| `npm run mcp:install` | Installe les dépendances du serveur MCP |
| `npm run mcp:start` | Démarre le serveur MCP |
| `npm run mcp:dev` | Serveur MCP en mode développement (auto-reload) |
| `npm run mcp:inspector` | Ouvre l'inspecteur MCP pour tester les outils |

## 🏗️ Structure du projet

```
openai-sdkrender/
├── src/                        # Application React (Widget)
│   ├── components/             # Composants React
│   │   ├── ChatContainer.tsx   # Container principal (mode hybride)
│   │   ├── ChatMessage.tsx     # Affichage d'un message
│   │   ├── ChatInput.tsx       # Input pour envoyer des messages
│   │   └── __tests__/          # Tests des composants
│   ├── hooks/                  # Hooks React personnalisés
│   │   ├── useOpenAI.ts        # Hook original (standalone)
│   │   ├── useOpenAIWidget.ts  # Hook hybride (standalone + widget) ⭐
│   │   ├── useOpenAiGlobal.ts  # Hook window.openai ⭐
│   │   ├── useOpenAiTools.ts   # Hook outils MCP ⭐
│   │   └── __tests__/          # Tests des hooks
│   ├── services/               # Services et logique métier
│   │   ├── openai.service.ts   # Service OpenAI
│   │   └── __tests__/          # Tests des services
│   ├── types/                  # Types TypeScript ⭐
│   │   └── openai-globals.d.ts # Types window.openai ⭐
│   ├── test/                   # Configuration des tests
│   ├── App.tsx                 # Composant principal
│   └── main.tsx                # Point d'entrée
├── server/                     # Serveur MCP ⭐
│   ├── server.js               # Serveur HTTP + MCP ⭐
│   └── package.json            # Dépendances serveur ⭐
├── public/                     # Fichiers publics ⭐
│   └── widget.html             # Widget compilé (généré par build) ⭐
├── README.md                   # Documentation principale
├── MCP_GUIDE.md                # Guide complet MCP ⭐
└── MCP_INTEGRATION_SUMMARY.md  # Résumé intégration MCP ⭐

⭐ = Nouveaux fichiers pour l'intégration MCP
```

## 🧪 Tests

L'application inclut 20 tests unitaires couvrant tous les composants et services.

```bash
# Lancer les tests
npm test

# Tests avec interface UI
npm run test:ui

# Générer le rapport de couverture
npm run test:coverage
```

## 🎨 Utilisation

### Interface de chat

1. **Envoyer un message** : Tapez votre message et appuyez sur Entrée ou cliquez sur "Envoyer"
2. **Nouvelle ligne** : Utilisez Shift + Entrée pour ajouter une ligne sans envoyer
3. **Effacer l'historique** : Cliquez sur le bouton "Effacer" en haut à droite

### Utilisation du service OpenAI

Le service `OpenAIService` peut être utilisé directement dans votre code :

```typescript
import { OpenAIService } from './services/openai.service';

const service = new OpenAIService();

// Envoyer une conversation
const response = await service.sendConversation([
  { role: 'user', content: 'Hello!' }
]);
```

### Hook useOpenAI

Le hook `useOpenAI` simplifie l'intégration dans les composants React :

```typescript
import { useOpenAI } from './hooks/useOpenAI';

function MyComponent() {
  const { messages, isLoading, error, sendMessage, clearMessages } = useOpenAI();

  return (
    // votre JSX
  );
}
```

## 🚢 Déploiement

### Déploiement sur Render

Consultez le guide détaillé : [RENDER_DEPLOY.md](RENDER_DEPLOY.md)

**Étapes rapides :**

1. Créez un nouveau "Static Site" sur [Render.com](https://render.com)
2. Connectez votre dépôt GitHub
3. Configurez :
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
4. Ajoutez les variables d'environnement :
   - `VITE_OPENAI_API_KEY`
   - `VITE_OPENAI_MODEL`

### Autres plateformes

L'application peut également être déployée sur :
- Vercel
- Netlify
- AWS Amplify
- GitHub Pages

## 🔐 Sécurité

⚠️ **Avertissements importants :**

1. **Ne jamais committer le fichier `.env`** dans Git
2. **L'API key est exposée côté client** - Pour une application en production, utilisez un backend proxy pour sécuriser les appels à l'API OpenAI
3. **Limiter l'utilisation** - Mettez en place des limites de taux et une authentification utilisateur en production

### Configuration recommandée pour la production

Pour sécuriser votre application en production, créez un backend :

```
Frontend (React) → Backend API → OpenAI API
```

Le backend permet de :
- Protéger votre clé API
- Gérer l'authentification
- Implémenter du rate limiting
- Valider les entrées utilisateur

## 🛠️ Technologies utilisées

| Technologie | Version | Usage |
|-------------|---------|-------|
| React | 18.3.1 | Framework UI |
| TypeScript | 5.6.3 | Typage statique |
| Vite | 5.4.10 | Build tool et dev server |
| OpenAI SDK | 4.73.0 | Intégration API OpenAI |
| Vitest | 2.1.5 | Framework de tests |
| Testing Library | 16.1.0 | Tests des composants React |
| Happy DOM | 15.11.7 | DOM pour les tests |

## 🐛 Troubleshooting

### Erreur "API key not found"

Vérifiez que :
- Le fichier `.env` existe à la racine du projet
- La variable `VITE_OPENAI_API_KEY` est correctement définie
- Vous avez relancé le serveur de développement après avoir modifié `.env`

### Erreur CORS en production

Si vous rencontrez des erreurs CORS, vous devrez implémenter un backend proxy.

### Tests qui échouent

```bash
# Réinstaller les dépendances
rm -rf node_modules package-lock.json
npm install

# Relancer les tests
npm test
```

## 📝 Modèles OpenAI disponibles

- `gpt-4o-mini` : Rapide et économique (recommandé)
- `gpt-4o` : Plus puissant, contexte étendu
- `gpt-4-turbo` : Équilibre performance/prix
- `gpt-3.5-turbo` : Économique, performances correctes

Pour changer de modèle, éditez la variable `VITE_OPENAI_MODEL` dans `.env`.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/amelioration`)
3. Commit vos changements (`git commit -m 'Ajout d'une fonctionnalité'`)
4. Push vers la branche (`git push origin feature/amelioration`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.

## 🔗 Liens utiles

- [Documentation OpenAI API](https://platform.openai.com/docs)
- [Documentation React](https://react.dev)
- [Documentation Vite](https://vitejs.dev)
- [Documentation Vitest](https://vitest.dev)

## ✅ Checklist de développement

- [x] Configuration initiale du projet
- [x] Intégration de l'API OpenAI
- [x] Interface de chat fonctionnelle
- [x] Tests unitaires (20 tests)
- [x] Documentation complète
- [x] Guide de déploiement
- [ ] Authentification utilisateur (à venir)
- [ ] Sauvegarde des conversations (à venir)
- [ ] Support du streaming (à venir)
- [ ] Backend API sécurisé (à venir)

---

Développé avec ❤️ en utilisant React et OpenAI
