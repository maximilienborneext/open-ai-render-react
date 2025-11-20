# 🧪 Guide de test ULTRA SIMPLE

## ✅ Votre serveur MCP est démarré !

```
URL: http://localhost:8787/mcp
Status: ✅ Running
```

---

## 🎯 Option 1 : Test avec l'inspecteur MCP (RECOMMANDÉ)

### Étape 1 : Ouvrir un nouveau terminal

Ouvrez un **nouveau terminal** (gardez l'actuel ouvert avec le serveur).

### Étape 2 : Lancer l'inspecteur

Dans le nouveau terminal, tapez :

```bash
npx @modelcontextprotocol/inspector@latest
```

**SANS** mettre l'URL ! Juste cette commande.

### Étape 3 : Interface qui s'ouvre

Une page web va s'ouvrir automatiquement à : `http://localhost:6274`

Vous verrez cette interface :

```
┌─────────────────────────────────────────────┐
│  MCP Inspector                         [x]  │
├─────────────────────────────────────────────┤
│                                             │
│  Transport Type:  [STDIO ▼]                 │
│                                             │
│  Command:  [___________________]            │
│                                             │
│  Args:     [___________________]            │
│                                             │
│            [ Connect ]                      │
└─────────────────────────────────────────────┘
```

### Étape 4 : Configuration de la connexion

**Changez le Transport Type** :
1. Cliquez sur le menu déroulant "STDIO"
2. Sélectionnez **"SSE"** (Server-Sent Events)

Maintenant vous verrez :

```
┌─────────────────────────────────────────────┐
│  Transport Type:  [SSE ▼]                   │
│                                             │
│  URL:  [_________________________]          │
│                                             │
│            [ Connect ]                      │
└─────────────────────────────────────────────┘
```

**Entrez l'URL** :
```
http://localhost:8787/mcp
```

**Cliquez sur "Connect"**

### Étape 5 : Vous devriez voir vos outils !

Après connexion, le panneau de gauche affichera :

```
┌─────────────────────────┐
│  📦 Resources           │
│  (vide)                 │
│                         │
│  🔧 Tools               │
│  ├─ send_chat_message   │
│  ├─ clear_conversation  │
│  └─ get_conversation_   │
│     status              │
│                         │
│  💬 Prompts             │
│  (vide)                 │
└─────────────────────────┘
```

### Étape 6 : Tester un outil

1. **Cliquez sur "send_chat_message"**

2. **Vous verrez au centre** :
```
┌──────────────────────────────────────┐
│  Tool: send_chat_message             │
│  ────────────────────────────────    │
│                                      │
│  Arguments (JSON):                   │
│  {                                   │
│    "message": "Hello!",              │
│    "conversationHistory": []         │
│  }                                   │
│                                      │
│  [ Invoke Tool ]                     │
└──────────────────────────────────────┘
```

3. **Modifiez le message si vous voulez** :
```json
{
  "message": "Bonjour, je teste le widget !",
  "conversationHistory": []
}
```

4. **Cliquez sur "Invoke Tool"**

5. **À droite, vous verrez le résultat** :
```
┌─────────────────────────────────────┐
│  📤 Response                        │
│  ─────────────────────────────      │
│                                     │
│  {                                  │
│    "content": [                     │
│      {                              │
│        "type": "text",              │
│        "text": "Message received:   │
│                 Bonjour..."         │
│      }                              │
│    ],                               │
│    "_meta": {                       │
│      "conversationHistory": [...]   │
│    }                                │
│  }                                  │
└─────────────────────────────────────┘
```

✅ **C'est bon, votre outil fonctionne !**

---

## 🎯 Option 2 : Test simple en ligne de commande

Si l'inspecteur ne marche pas, testez directement avec curl :

### Test 1 : Vérifier le serveur
```bash
curl http://localhost:8787
```

**Résultat attendu** :
```json
{"status":"running","server":"openai-chat-widget-mcp","version":"1.0.0","endpoint":"/mcp"}
```

### Test 2 : Tester un outil (avancé)

Ce test est plus technique, mais prouve que les outils fonctionnent :

```bash
# Initialiser une session
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: test-123" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2024-11-05",
      "capabilities": {},
      "clientInfo": {"name": "curl-test", "version": "1.0"}
    }
  }'
```

Si vous voyez du JSON en retour → ✅ Ça marche !

---

## 🎯 Option 3 : Passez directement à ChatGPT !

Si les tests locaux sont trop compliqués, on peut **directement déployer et tester dans ChatGPT** !

**Avantage** : Vous verrez le widget fonctionner pour de vrai.

**Étapes rapides** :

1. **Installer ngrok** :
```bash
brew install ngrok
```

2. **Exposer le serveur** :
```bash
ngrok http 8787
```

3. **Noter l'URL** : `https://abc123.ngrok.app`

4. **Configurer dans ChatGPT** :
   - Settings → Connectors → Create
   - URL : `https://abc123.ngrok.app/mcp`

5. **Utiliser** :
```
/use OpenAI Chat Widget
```

---

## ❓ Quelle option choisissez-vous ?

1. **Option 1** : MCP Inspector (interface visuelle) - RECOMMANDÉ
2. **Option 2** : Tests curl (ligne de commande)
3. **Option 3** : Passer directement à ChatGPT

**Dites-moi quelle option vous voulez essayer !** 😊
