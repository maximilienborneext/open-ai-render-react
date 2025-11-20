# Guide de test - Widget ChatGPT avec MCP

Ce guide vous montre comment tester votre widget ChatGPT localement et dans ChatGPT.

---

## 🎯 Options de test

1. **Test Local avec MCP Inspector** ⭐ Recommandé pour débuter
2. **Test dans ChatGPT** (nécessite exposition Internet)

---

## Option 1 : Test Local avec MCP Inspector

### Étape 1 : Builder le widget

```bash
npm run build
```

**Vérification** :
- ✅ Le fichier `public/widget.html` doit être créé
- ✅ Le dossier `dist/` contient le build

```bash
ls -lh public/widget.html
ls -lh dist/
```

### Étape 2 : Démarrer le serveur MCP

```bash
npm run mcp:start
```

**Sortie attendue** :
```
╔════════════════════════════════════════════════════════╗
║  🚀 MCP Server Started                                 ║
╠════════════════════════════════════════════════════════╣
║  URL: http://localhost:8787/mcp                        ║
║  Health Check: http://localhost:8787                   ║
╚════════════════════════════════════════════════════════╝
```

**Vérification** :
```bash
curl http://localhost:8787
```

**Réponse attendue** :
```json
{
  "status": "running",
  "server": "openai-chat-widget-mcp",
  "version": "1.0.0",
  "endpoint": "/mcp"
}
```

### Étape 3 : Ouvrir l'inspecteur MCP

Dans un **nouveau terminal** :

```bash
npm run mcp:inspector
```

**OU directement** :
```bash
npx @modelcontextprotocol/inspector@latest http://localhost:8787/mcp
```

Cela ouvre votre navigateur sur l'inspecteur MCP.

### Étape 4 : Tester les outils dans l'inspecteur

Dans l'inspecteur MCP, vous verrez **3 outils disponibles** :

#### 1. Test de `send_chat_message`

**Outil** : `send_chat_message`

**Paramètres à envoyer** :
```json
{
  "message": "Hello from MCP Inspector!",
  "conversationHistory": []
}
```

**Cliquez sur "Invoke"**

**Résultat attendu** :
- Widget HTML s'affiche
- Message ajouté à l'historique
- Statut : Success

#### 2. Test de `get_conversation_status`

**Outil** : `get_conversation_status`

**Paramètres** :
```json
{
  "conversationHistory": [
    {"role": "user", "content": "Hello"},
    {"role": "assistant", "content": "Hi there!"}
  ]
}
```

**Résultat attendu** :
```json
{
  "content": [
    {
      "type": "text",
      "text": "Conversation has 2 messages"
    }
  ],
  "_meta": {
    "messageCount": 2,
    "conversationHistory": [...]
  }
}
```

#### 3. Test de `clear_conversation`

**Outil** : `clear_conversation`

**Paramètres** : `{}` (vide)

**Résultat attendu** :
- Historique effacé
- Widget HTML vide

### Étape 5 : Vérifier le widget HTML

Dans l'inspecteur, après avoir invoqué `send_chat_message`, vous devriez voir :

1. **Dans l'onglet "Output"** :
   - Le widget HTML affiché
   - L'iframe avec votre application React

2. **Dans l'onglet "Meta"** :
   - `conversationHistory` mis à jour
   - Autres métadonnées

---

## Option 2 : Test dans ChatGPT

### Prérequis

- Compte ChatGPT Plus/Pro
- Mode développeur activé dans ChatGPT
- Serveur MCP exposé sur Internet (ngrok ou Render)

### Étape 1 : Préparer l'application

```bash
# 1. Builder
npm run build

# 2. Démarrer le serveur
npm run mcp:start
```

### Étape 2 : Exposer le serveur sur Internet

#### Option A : Ngrok (Développement)

**Installer ngrok** :
```bash
# macOS
brew install ngrok

# Ou télécharger sur https://ngrok.com
```

**Exposer le port 8787** :
```bash
ngrok http 8787
```

**Sortie attendue** :
```
Forwarding   https://abc123.ngrok.app -> http://localhost:8787
```

**Note l'URL** : `https://abc123.ngrok.app`

#### Option B : Render (Production)

Voir le guide [RENDER_DEPLOY.md](RENDER_DEPLOY.md) pour déployer sur Render.

### Étape 3 : Configurer dans ChatGPT

**3.1 Activer le mode développeur**

1. Ouvrez ChatGPT
2. Cliquez sur votre profil (en bas à gauche)
3. **Settings** → **Apps & Connectors**
4. Activez **Developer mode**

**3.2 Créer un connecteur**

1. Dans **Settings** → **Connectors**
2. Cliquez sur **Create new connector**
3. Remplissez le formulaire :

```
Name: OpenAI Chat Widget
Description: Chat widget with OpenAI integration
Server URL: https://abc123.ngrok.app/mcp
(Remplacez par votre URL ngrok ou Render)
```

4. Cliquez sur **Create**

**Statut attendu** : ✅ Connected

**Si erreur** :
- Vérifiez que le serveur MCP tourne
- Vérifiez l'URL (doit finir par `/mcp`)
- Vérifiez les CORS dans `server/server.js`

### Étape 4 : Utiliser le widget dans ChatGPT

**Dans une nouvelle conversation ChatGPT** :

**Commande 1** : Activer le widget
```
/use OpenAI Chat Widget
```

**Résultat attendu** :
- Le widget s'affiche dans la conversation
- Vous voyez l'interface de chat
- Badge "ChatGPT Widget" visible en haut

**Commande 2** : Envoyer un message via ChatGPT
```
Envoie le message "Hello from ChatGPT!" au widget
```

ChatGPT devrait :
1. Appeler l'outil `send_chat_message`
2. Le widget se met à jour
3. Le message apparaît dans le widget

**Commande 3** : Tester les autres outils
```
Efface la conversation du widget
```

ChatGPT devrait appeler `clear_conversation`.

### Étape 5 : Tester l'interactivité

**Dans le widget lui-même** :

1. **Tapez un message** dans la zone de texte
2. **Cliquez sur "Envoyer"**
3. **Vérifiez** que le message s'enregistre

**Note** : En mode widget, les messages utilisent les outils MCP au lieu de l'API OpenAI directe.

---

## 🔍 Débogage

### Le serveur MCP ne démarre pas

**Problème** : Erreur au démarrage

**Solutions** :
```bash
# 1. Réinstaller les dépendances
cd server
npm install
cd ..

# 2. Vérifier le port
lsof -i :8787  # Vérifier si le port est occupé

# 3. Redémarrer
npm run mcp:start
```

### Le widget ne se construit pas

**Problème** : `public/widget.html` n'existe pas

**Solutions** :
```bash
# 1. Vérifier le build
npm run build

# 2. Vérifier que dist/index.html existe
ls -la dist/

# 3. Copier manuellement si nécessaire
cp dist/index.html public/widget.html
```

### L'inspecteur MCP ne se connecte pas

**Problème** : Erreur de connexion

**Solutions** :
```bash
# 1. Vérifier que le serveur tourne
curl http://localhost:8787

# 2. Vérifier les logs du serveur
# (dans le terminal où tourne npm run mcp:start)

# 3. Redémarrer l'inspecteur
npm run mcp:inspector
```

### ChatGPT ne voit pas le connecteur

**Problème** : Statut "Disconnected"

**Solutions** :

1. **Vérifier l'URL** :
   - Doit être HTTPS (pas HTTP)
   - Doit finir par `/mcp`
   - Exemple: `https://abc123.ngrok.app/mcp`

2. **Vérifier les CORS** :
   ```bash
   curl -i -X OPTIONS https://votre-url.com/mcp \
     -H "Origin: https://chatgpt.com"
   ```

3. **Vérifier le serveur** :
   ```bash
   curl https://votre-url.com/mcp
   ```

4. **Rafraîchir le connecteur** :
   - Dans ChatGPT Settings → Connectors
   - Cliquez sur le bouton "Refresh" ↻

### Le widget ne s'affiche pas dans ChatGPT

**Problème** : Pas de widget après `/use`

**Solutions** :

1. **Vérifier le build** :
   ```bash
   cat public/widget.html | head -20
   ```

2. **Vérifier les logs du serveur** :
   - Regardez le terminal du serveur MCP
   - Cherchez des erreurs

3. **Réessayer** :
   ```
   /use OpenAI Chat Widget
   ```

---

## 📝 Checklist de test

### Test Local ✓

- [ ] `npm run build` réussit
- [ ] `public/widget.html` existe
- [ ] Serveur MCP démarre sans erreur
- [ ] Health check retourne JSON valide
- [ ] Inspecteur MCP se connecte
- [ ] Outil `send_chat_message` fonctionne
- [ ] Outil `clear_conversation` fonctionne
- [ ] Outil `get_conversation_status` fonctionne
- [ ] Widget HTML s'affiche dans l'inspecteur

### Test ChatGPT ✓

- [ ] Serveur exposé sur Internet (HTTPS)
- [ ] Mode développeur activé dans ChatGPT
- [ ] Connecteur créé avec bonne URL
- [ ] Connecteur en statut "Connected"
- [ ] `/use OpenAI Chat Widget` affiche le widget
- [ ] Messages peuvent être envoyés via ChatGPT
- [ ] Outils MCP sont appelés correctement
- [ ] Badge "ChatGPT Widget" visible
- [ ] Widget répond aux interactions

---

## 🎓 Scénarios de test avancés

### Test 1 : Conversation complète

```
1. /use OpenAI Chat Widget
2. Envoie "Hello" au widget
3. Vérifie le nombre de messages
4. Envoie "How are you?" au widget
5. Vérifie le nombre de messages (devrait être 2)
6. Efface la conversation
7. Vérifie le nombre de messages (devrait être 0)
```

### Test 2 : Gestion d'erreurs

```
1. Arrête le serveur MCP
2. Dans ChatGPT, essaie d'utiliser le widget
3. → Devrait afficher une erreur de connexion
4. Redémarre le serveur
5. Rafraîchis le connecteur
6. Réessaie → Devrait fonctionner
```

### Test 3 : Mode hybride

**Test Standalone** :
```bash
# Terminal 1
npm run dev
# Ouvre http://localhost:5173
# Badge "ChatGPT Widget" ne devrait PAS être visible
# Envoie un message → Utilise OpenAIService directement
```

**Test Widget** :
```bash
# Terminal 1
npm run mcp:start

# Dans ChatGPT
/use OpenAI Chat Widget
# Badge "ChatGPT Widget" devrait être visible
# Envoie un message → Utilise outils MCP
```

---

## 📊 Logs utiles

### Logs du serveur MCP

Le serveur affiche :
```
[TIMESTAMP] Incoming MCP request: send_chat_message
[TIMESTAMP] Tool invoked with args: { message: "..." }
[TIMESTAMP] Returning widget HTML
```

### Logs du navigateur (mode dev)

Ouvrez la console (F12) :
```javascript
// Vérifier si on est en mode widget
console.log('isWidget:', !!window.openai);

// Vérifier les globaux
console.log('toolOutput:', window.openai?.toolOutput);

// Tester un outil
window.openai?.callTool('send_chat_message', { message: 'Test' });
```

---

## ✅ Test réussi si...

### Mode Local (Inspecteur)
✓ Le serveur démarre sans erreur
✓ L'inspecteur se connecte au serveur
✓ Les 3 outils sont visibles et invocables
✓ Le widget HTML s'affiche après invocation

### Mode ChatGPT
✓ Le connecteur est en statut "Connected"
✓ `/use OpenAI Chat Widget` affiche le widget
✓ Le badge "ChatGPT Widget" est visible
✓ Les messages peuvent être envoyés
✓ Les outils MCP sont appelés par ChatGPT
✓ Le widget se met à jour en temps réel

---

## 🚀 Commandes rapides

```bash
# Test complet local
npm run build && npm run mcp:start

# Dans un autre terminal
npm run mcp:inspector

# Arrêter le serveur
# Ctrl+C dans le terminal du serveur

# Nettoyer et recommencer
rm -rf dist public node_modules server/node_modules
npm install && cd server && npm install && cd ..
npm run build
npm run mcp:start
```

---

**Bon test ! 🧪**

Si vous rencontrez des problèmes, consultez la section Débogage ci-dessus.
