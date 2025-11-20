# Guide MCP - OpenAI Chat Widget pour ChatGPT

Ce guide explique comment utiliser l'application comme un **widget intégré dans ChatGPT** en utilisant le **Model Context Protocol (MCP)**.

## 🎯 Qu'est-ce que c'est ?

Cette application fonctionne en **deux modes** :

1. **Mode Standalone** : Application web classique utilisant directement l'API OpenAI
2. **Mode Widget ChatGPT** : Widget intégré dans ChatGPT via le protocole MCP

## 📦 Architecture

```
openai-sdkrender/
├── src/                    # Application React (Widget)
│   ├── components/         # UI Components
│   ├── hooks/             # React hooks
│   │   ├── useOpenAIWidget.ts      # Hook hybride (standalone + widget)
│   │   ├── useOpenAiGlobal.ts      # Hook pour window.openai
│   │   └── useOpenAiTools.ts       # Hook pour les outils MCP
│   ├── services/          # Services OpenAI
│   └── types/             # Types TypeScript (window.openai)
├── server/                # Serveur MCP
│   ├── server.js          # Serveur HTTP + MCP
│   └── package.json       # Dépendances serveur
└── public/                # Widget compilé
    └── widget.html        # HTML du widget pour ChatGPT
```

## 🚀 Démarrage rapide

### 1. Build du widget

```bash
# Installer les dépendances
npm install

# Builder l'application (crée public/widget.html)
npm run build
```

### 2. Installer le serveur MCP

```bash
# Installer les dépendances du serveur MCP
npm run mcp:install
```

### 3. Démarrer le serveur MCP

```bash
# Démarrer le serveur
npm run mcp:start

# OU en mode développement avec rechargement automatique
npm run mcp:dev
```

Le serveur démarre sur `http://localhost:8787/mcp`

### 4. Tester localement avec MCP Inspector

```bash
# Dans un autre terminal
npm run mcp:inspector
```

Cela ouvre l'inspecteur MCP dans votre navigateur pour tester les outils.

## 🌐 Exposition sur Internet

Pour que ChatGPT puisse accéder au serveur MCP, vous devez l'exposer sur Internet.

### Option 1 : Ngrok (développement)

```bash
# Installer ngrok si nécessaire
brew install ngrok  # macOS
# ou télécharger sur https://ngrok.com/

# Exposer le port 8787
ngrok http 8787
```

Ngrok vous donnera une URL publique comme : `https://abc123.ngrok.app`

### Option 2 : Déploiement Render (production)

1. Créez un nouveau **Web Service** sur [Render.com](https://render.com)
2. Connectez votre dépôt GitHub
3. Configurez :
   - **Build Command** : `npm run build && npm run mcp:install`
   - **Start Command** : `npm run mcp:start`
   - **Environment** : Node.js
4. Ajoutez les variables d'environnement :
   - `PORT` : 8787 (ou laissez Render le définir)

Render vous donnera une URL comme : `https://votre-app.onrender.com`

## 🔧 Configuration dans ChatGPT

### 1. Activer le mode développeur

1. Ouvrez ChatGPT
2. Allez dans **Settings** → **Apps & Connectors**
3. Activez **Developer mode**

### 2. Créer un connecteur MCP

1. Allez dans **Settings** → **Connectors**
2. Cliquez sur **Create new connector**
3. Remplissez :
   - **Name** : `OpenAI Chat Widget`
   - **Description** : `Chat widget with OpenAI integration`
   - **Server URL** : Votre URL publique + `/mcp`
     - Ngrok : `https://abc123.ngrok.app/mcp`
     - Render : `https://votre-app.onrender.com/mcp`
4. Cliquez sur **Create**

### 3. Tester le widget

1. Dans ChatGPT, tapez : `/use OpenAI Chat Widget`
2. Le widget devrait apparaître dans la conversation
3. Essayez d'envoyer un message via le widget

## 🛠️ Outils MCP disponibles

Le serveur MCP expose 3 outils :

### 1. `send_chat_message`

Envoie un message et met à jour l'historique de conversation.

**Paramètres** :
- `message` (string) : Le message à envoyer
- `conversationHistory` (array, optionnel) : Historique précédent

**Sortie** : Affiche le widget avec le message ajouté

### 2. `clear_conversation`

Efface tout l'historique de la conversation.

**Paramètres** : Aucun

**Sortie** : Widget avec historique vide

### 3. `get_conversation_status`

Obtient le statut actuel de la conversation.

**Paramètres** :
- `conversationHistory` (array, optionnel)

**Sortie** : Nombre de messages et historique

## 🎨 API window.openai

Le widget utilise l'API `window.openai` fournie par ChatGPT.

### Hooks disponibles

#### `useOpenAiGlobal<K>(key: K)`

Subscribe à une valeur globale spécifique :

```typescript
import { useOpenAiGlobal } from './hooks/useOpenAiGlobal';

function MyComponent() {
  const theme = useOpenAiGlobal('theme');
  const toolOutput = useOpenAiGlobal('toolOutput');

  return <div className={theme}>{/* ... */}</div>;
}
```

#### `useOpenAiTools()`

Accède aux outils MCP :

```typescript
import { useOpenAiTools } from './hooks/useOpenAiTools';

function MyComponent() {
  const { callTool, sendFollowUpMessage, requestDisplayMode } = useOpenAiTools();

  const handleClick = async () => {
    await callTool('send_chat_message', { message: 'Hello!' });
  };

  return <button onClick={handleClick}>Send</button>;
}
```

#### `useOpenAIWidget()`

Hook hybride qui fonctionne dans les deux modes :

```typescript
import { useOpenAIWidget } from './hooks/useOpenAIWidget';

function ChatContainer() {
  const { messages, isLoading, sendMessage, isWidget } = useOpenAIWidget();

  return (
    <div>
      {isWidget && <span>Mode: ChatGPT Widget</span>}
      {/* ... */}
    </div>
  );
}
```

## 🔍 Débogage

### Vérifier que le serveur fonctionne

```bash
curl http://localhost:8787
```

Devrait retourner :
```json
{
  "status": "running",
  "server": "openai-chat-widget-mcp",
  "version": "1.0.0",
  "endpoint": "/mcp"
}
```

### Inspecter les outils MCP

```bash
npm run mcp:inspector
```

### Logs du serveur

Le serveur affiche des logs pour chaque requête MCP. Vérifiez la console.

### Widget ne s'affiche pas

1. Vérifiez que le build est à jour : `npm run build`
2. Vérifiez que `public/widget.html` existe
3. Vérifiez l'URL du connecteur dans ChatGPT (doit finir par `/mcp`)
4. Rafraîchissez le connecteur dans ChatGPT après modifications

## 📝 Développement

### Workflow de développement

1. **Modifier le code React** dans `src/`
2. **Rebuilder** : `npm run build`
3. Le widget est automatiquement copié dans `public/widget.html`
4. **Redémarrer le serveur MCP** (ou utiliser `npm run mcp:dev` pour auto-reload)
5. **Rafraîchir le connecteur** dans ChatGPT

### Structure des hooks

```typescript
// Hook qui détecte si on est dans ChatGPT
const isWidget = useIsWidget();

// Hook qui lit les données de ChatGPT
const toolOutput = useOpenAiGlobal('toolOutput');

// Hook pour appeler les outils MCP
const { callTool } = useOpenAiTools();

// Hook hybride qui gère les deux modes
const { messages, sendMessage } = useOpenAIWidget();
```

### Ajouter un nouvel outil MCP

1. Dans `server/server.js`, ajoutez :

```javascript
mcpServer.registerTool(
  "mon_outil",
  {
    title: "Mon Outil",
    description: "Description de l'outil",
    inputSchema: {
      type: "object",
      properties: {
        param: { type: "string" }
      },
      required: ["param"]
    },
    _meta: {
      "openai/outputTemplate": "ui://widget/chat.html",
    },
  },
  async (args) => {
    // Logique de l'outil
    return {
      content: [{ type: "text", text: "Résultat" }],
      _meta: { /* données pour le widget */ }
    };
  }
);
```

2. Rebuilder et redémarrer le serveur

## 🚢 Déploiement en production

### Checklist

- [ ] Builder l'application : `npm run build`
- [ ] Configurer les variables d'environnement
- [ ] Déployer sur un service avec HTTPS (obligatoire pour ChatGPT)
- [ ] Tester avec l'inspecteur MCP
- [ ] Créer le connecteur dans ChatGPT
- [ ] Tester dans une conversation ChatGPT

### Recommandations

- **HTTPS obligatoire** : ChatGPT nécessite HTTPS pour les connecteurs
- **Monitoring** : Ajoutez des logs pour suivre l'utilisation
- **Rate limiting** : Limitez les requêtes pour éviter les abus
- **Authentification** : Considérez ajouter une authentification pour les outils sensibles

## 📚 Ressources

- [OpenAI Apps SDK Documentation](https://developers.openai.com/apps-sdk/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Render Blog: Building with OpenAI Apps SDK](https://render.com/blog/building-with-the-openai-apps-sdk-a-field-guide)

## 🤝 Support

- Pour les problèmes de build : Vérifiez `npm run build`
- Pour les problèmes MCP : Vérifiez les logs du serveur
- Pour les problèmes ChatGPT : Vérifiez la configuration du connecteur

---

**Mode Hybride** : Cette application fonctionne à la fois comme une application standalone et comme un widget ChatGPT grâce au hook `useOpenAIWidget` ! 🎉
