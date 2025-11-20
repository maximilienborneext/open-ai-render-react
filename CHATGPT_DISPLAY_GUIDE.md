# Comment votre application React s'affiche dans ChatGPT

## 🎯 Vue d'ensemble

Votre application React devient un **widget interactif** qui s'affiche **directement dans la conversation ChatGPT**.

---

## 🔄 Le processus complet

```
┌─────────────────────────────────────────────────────────────────┐
│                    VOTRE WORKFLOW                               │
└─────────────────────────────────────────────────────────────────┘

1. BUILD
   npm run build
   ↓
   Crée: public/widget.html
   (Votre application React compilée en un seul fichier HTML)

2. SERVEUR MCP
   npm run mcp:start
   ↓
   Serveur HTTP écoute sur localhost:8787
   Expose les outils MCP à ChatGPT

3. EXPOSITION
   ngrok http 8787
   ↓
   URL publique: https://abc123.ngrok.app

4. CONNEXION CHATGPT
   Settings → Connectors → Create
   URL: https://abc123.ngrok.app/mcp
   ↓
   ChatGPT peut maintenant appeler votre serveur MCP

5. UTILISATION
   Dans ChatGPT: /use OpenAI Chat Widget
   ↓
   Le widget s'affiche dans la conversation !
```

---

## 📺 Ce que l'utilisateur voit dans ChatGPT

### Avant d'activer le widget

```
┌─────────────────────────────────────────┐
│ ChatGPT                            [+]  │
├─────────────────────────────────────────┤
│                                         │
│ 👤 User                                │
│ /use OpenAI Chat Widget                 │
│                                         │
│ 🤖 ChatGPT                             │
│ [Widget s'active...]                    │
│                                         │
└─────────────────────────────────────────┘
```

### Après activation

```
┌─────────────────────────────────────────┐
│ ChatGPT                            [+]  │
├─────────────────────────────────────────┤
│ 🤖 ChatGPT                             │
│ I've activated the OpenAI Chat Widget   │
│                                         │
│ ╔═══════════════════════════════════╗  │
│ ║  💬 Chat avec OpenAI              ║  │
│ ║  [ChatGPT Widget]      [Effacer]  ║  │
│ ║───────────────────────────────────║  │
│ ║                                   ║  │
│ ║  👋 Bonjour ! Posez-moi          ║  │
│ ║  une question pour commencer.     ║  │
│ ║                                   ║  │
│ ║───────────────────────────────────║  │
│ ║  [Tapez votre message...] [📤]   ║  │
│ ╚═══════════════════════════════════╝  │
│                                         │
│ 👤 User                                │
│ [peut taper dans ChatGPT ou le widget] │
└─────────────────────────────────────────┘
```

**Le widget est une iframe** qui affiche votre application React !

---

## 🏗️ Architecture technique

### Côté ChatGPT

```
┌───────────────────────────────────────┐
│         ChatGPT Interface             │
│                                       │
│  ┌─────────────────────────────────┐ │
│  │    Conversation Thread          │ │
│  │                                 │ │
│  │  ┌───────────────────────────┐ │ │
│  │  │   Widget (iframe)         │ │ │
│  │  │                           │ │ │
│  │  │   <html>                  │ │ │
│  │  │     Votre React App       │ │ │
│  │  │     compilée              │ │ │
│  │  │   </html>                 │ │ │
│  │  │                           │ │ │
│  │  │   window.openai API       │ │ │
│  │  │   disponible ici          │ │ │
│  │  └───────────────────────────┘ │ │
│  │                                 │ │
│  └─────────────────────────────────┘ │
│                                       │
└───────────────────────────────────────┘
```

### Communication

```
ChatGPT Interface
       ↕
  window.openai API (Skybridge)
       ↕
  Votre React App (dans iframe)
       ↕
  window.openai.callTool()
       ↕
  Serveur MCP (votre server.js)
       ↕
  Réponse avec nouveau HTML widget
       ↕
  ChatGPT met à jour l'iframe
```

---

## 🎬 Étapes détaillées pour afficher dans ChatGPT

### Étape 1 : Préparer l'application

```bash
# 1. Builder le widget
npm run build
```

**Ce qui se passe** :
- Vite compile votre React app
- Crée `dist/index.html` avec tout le JS/CSS inliné
- Copie vers `public/widget.html`

**Vérifier** :
```bash
ls -lh public/widget.html
# Devrait montrer un fichier de ~250KB
```

### Étape 2 : Démarrer le serveur MCP

```bash
npm run mcp:start
```

**Ce qui se passe** :
- Serveur Node.js démarre sur port 8787
- Lit `public/widget.html`
- Enregistre les outils MCP
- Attend les connexions ChatGPT

**Vérifier** :
```bash
curl http://localhost:8787
# Devrait retourner JSON avec status:"running"
```

### Étape 3 : Exposer sur Internet

**Option A : ngrok (développement)**

```bash
# Installer ngrok
brew install ngrok  # macOS
# ou télécharger sur https://ngrok.com

# Exposer le port
ngrok http 8787
```

**Sortie** :
```
Forwarding  https://abc123.ngrok-free.app -> http://localhost:8787
```

**Option B : Render (production)**

Déployer sur Render (voir RENDER_DEPLOY.md).

### Étape 4 : Configurer dans ChatGPT

**4.1 Activer le mode développeur**

1. Ouvrir ChatGPT (https://chatgpt.com)
2. Profil (en bas à gauche)
3. **Settings**
4. **Apps & Connectors**
5. Cocher **"Enable Developer Mode"**

**4.2 Créer le connecteur**

1. **Settings** → **Connectors**
2. Cliquer **"Create new connector"**

**Formulaire** :
```
Name: OpenAI Chat Widget
Description: Interactive chat widget with OpenAI
Server URL: https://abc123.ngrok-free.app/mcp
           (votre URL + /mcp)
```

3. Cliquer **"Create"**

**Statut attendu** : ✅ Connected (vert)

**Si "Disconnected" (rouge)** :
- Vérifier que le serveur MCP tourne
- Vérifier l'URL (doit être HTTPS et finir par `/mcp`)
- Vérifier les CORS dans server.js

### Étape 5 : Utiliser le widget

**5.1 Démarrer une conversation**

Dans ChatGPT, nouvelle conversation :

```
Vous: /use OpenAI Chat Widget
```

**ChatGPT répond** :
```
I've activated the OpenAI Chat Widget.
[Le widget s'affiche]
```

**5.2 Interagir**

**Option A : Via ChatGPT**
```
Vous: Envoie le message "Hello!" au widget
```

ChatGPT va :
1. Appeler l'outil MCP `send_chat_message`
2. Passer `{"message": "Hello!"}`
3. Le widget se met à jour avec le message

**Option B : Via le widget directement**
- Tapez dans la zone de texte du widget
- Cliquez "Envoyer"
- Le message apparaît dans le widget

---

## 🎨 Personnalisation de l'affichage

### Modifier le widget

**1. Modifier le code React** :
```typescript
// src/components/ChatContainer.tsx
export const ChatContainer = () => {
  // Votre code...
  return (
    <div>
      {/* Votre UI personnalisée */}
    </div>
  );
};
```

**2. Rebuilder** :
```bash
npm run build
```

**3. Redémarrer le serveur** :
```bash
# Ctrl+C pour arrêter
npm run mcp:start
```

**4. Rafraîchir le connecteur dans ChatGPT** :
- Settings → Connectors
- Cliquer sur ↻ (refresh) à côté de votre connecteur

**5. Réutiliser** :
```
/use OpenAI Chat Widget
```

Le widget mis à jour s'affiche !

---

## 🔍 Débogage de l'affichage

### Problème 1 : Widget ne s'affiche pas

**Causes possibles** :

1. **Le serveur MCP n'est pas démarré**
   ```bash
   npm run mcp:start
   ```

2. **Le widget n'est pas construit**
   ```bash
   npm run build
   ls public/widget.html  # Vérifier qu'il existe
   ```

3. **URL incorrecte dans ChatGPT**
   - Doit être HTTPS
   - Doit finir par `/mcp`

4. **Connecteur en statut "Disconnected"**
   - Vérifier les logs du serveur MCP
   - Rafraîchir le connecteur

### Problème 2 : Widget s'affiche mais est vide

**Causes possibles** :

1. **Erreur JavaScript dans le widget**
   - Ouvrir DevTools (F12) dans le navigateur
   - Regarder la console pour les erreurs

2. **Build incomplet**
   ```bash
   rm -rf dist public
   npm run build
   ```

3. **window.openai non disponible**
   - C'est normal en mode standalone
   - Vérifier que vous utilisez bien dans ChatGPT

### Problème 3 : Widget ne répond pas

**Causes possibles** :

1. **Outils MCP ne sont pas appelés**
   - Vérifier les logs du serveur MCP
   - Tester avec l'inspecteur MCP d'abord

2. **CORS bloqué**
   - Vérifier les headers CORS dans server.js
   - Regarder les erreurs réseau dans DevTools

---

## 📊 Flux de données complet

```
Utilisateur dans ChatGPT
         ↓
    /use OpenAI Chat Widget
         ↓
ChatGPT appelle votre serveur MCP
         ↓
GET https://votre-url.com/mcp
         ↓
Serveur MCP retourne le widget HTML
         ↓
ChatGPT affiche le HTML dans une iframe
         ↓
Votre React App s'exécute dans l'iframe
         ↓
window.openai API disponible
         ↓
Utilisateur interagit avec le widget
         ↓
Widget appelle window.openai.callTool()
         ↓
Appel POST https://votre-url.com/mcp
         ↓
Serveur MCP exécute l'outil
         ↓
Retourne nouveau HTML widget
         ↓
ChatGPT met à jour l'iframe
         ↓
Widget se met à jour
```

---

## 🎯 Points clés à retenir

### Ce qui s'affiche :
✅ **Votre application React complète** dans une iframe
✅ **Avec tous vos styles CSS**
✅ **Avec toute votre logique JavaScript**
✅ **Interactivité complète** (clics, formulaires, etc.)

### Ce qui est disponible :
✅ **window.openai API** pour communiquer avec ChatGPT
✅ **Outils MCP** appelables depuis le widget
✅ **État persistant** via widgetState
✅ **Réactivité** via useSyncExternalStore

### Ce qui n'est PAS disponible :
❌ localStorage (iframe sandboxée)
❌ Cookies tiers
❌ Certaines APIs du navigateur (selon sandbox)

---

## 🚀 Checklist pour afficher dans ChatGPT

- [ ] Application React buildée (`npm run build`)
- [ ] `public/widget.html` existe et contient du HTML
- [ ] Serveur MCP démarré (`npm run mcp:start`)
- [ ] Serveur accessible depuis Internet (ngrok/Render)
- [ ] URL est HTTPS (obligatoire pour ChatGPT)
- [ ] Mode développeur activé dans ChatGPT
- [ ] Connecteur créé avec bonne URL (`/mcp`)
- [ ] Connecteur en statut "Connected" ✅
- [ ] Commande `/use OpenAI Chat Widget` dans ChatGPT
- [ ] Widget s'affiche dans la conversation
- [ ] Badge "ChatGPT Widget" visible (si implémenté)

---

## 💡 Astuce : Voir le widget en direct

Pour voir exactement ce que ChatGPT voit :

```bash
# 1. Construire le widget
npm run build

# 2. Ouvrir le widget dans un navigateur
open public/widget.html
# OU
python3 -m http.server 8000
open http://localhost:8000/public/widget.html
```

**Note** : En mode standalone (pas dans ChatGPT), `window.openai` n'existe pas, donc le badge ne s'affichera pas.

---

## 🎓 Résumé

**Comment ça s'affiche** :
1. Vous buildez votre React app → HTML
2. Serveur MCP expose cet HTML
3. ChatGPT charge cet HTML dans une iframe
4. Votre app s'exécute dans l'iframe
5. Communication via window.openai API

**C'est littéralement votre application React qui tourne dans ChatGPT !** 🎉
