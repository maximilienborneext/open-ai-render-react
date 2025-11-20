# MCP Inspector - Explication détaillée

## 🔍 Qu'est-ce que le MCP Inspector ?

Le **MCP Inspector** est un **outil de développement** fourni par ModelContextProtocol pour tester les serveurs MCP localement **AVANT** de les connecter à ChatGPT.

### 🎯 Analogie

```
MCP Inspector : Serveur MCP
            =
    Postman : API REST
            =
   DevTools : Site Web
```

C'est un **simulateur de ChatGPT** qui vous permet de :
- Tester vos outils MCP
- Voir les résultats
- Déboguer sans ChatGPT

---

## 🖥️ Interface de l'inspecteur

Quand vous lancez `npm run mcp:inspector`, vous voyez une interface web avec :

### Section 1 : Liste des outils disponibles

```
┌─────────────────────────────────────────┐
│ 🔧 Available Tools                      │
├─────────────────────────────────────────┤
│ ✓ send_chat_message                     │
│   → Envoyer un message                  │
│                                         │
│ ✓ clear_conversation                    │
│   → Effacer l'historique                │
│                                         │
│ ✓ get_conversation_status               │
│   → Obtenir le statut                   │
└─────────────────────────────────────────┘
```

### Section 2 : Paramètres de l'outil

Quand vous cliquez sur un outil, vous voyez :

```
┌─────────────────────────────────────────┐
│ Tool: send_chat_message                 │
├─────────────────────────────────────────┤
│ Parameters (JSON):                      │
│                                         │
│ {                                       │
│   "message": "Hello!",                  │
│   "conversationHistory": []             │
│ }                                       │
│                                         │
│         [ Invoke Tool ]                 │
└─────────────────────────────────────────┘
```

### Section 3 : Résultats

Après avoir cliqué "Invoke", vous voyez :

```
┌─────────────────────────────────────────┐
│ 📤 Output                               │
├─────────────────────────────────────────┤
│ Type: text/html+skybridge               │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 💬 Chat avec OpenAI                 │ │
│ │ [ChatGPT Widget]         [Effacer] │ │
│ │                                     │ │
│ │ 👤 Vous                            │ │
│ │ Hello!                              │ │
│ │                                     │ │
│ │ [Tapez votre message...]  [Envoyer]│ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 📋 Metadata                             │
│ {                                       │
│   "conversationHistory": [              │
│     {"role": "user", "content": "..."}  │
│   ]                                     │
│ }                                       │
└─────────────────────────────────────────┘
```

---

## 🎬 Workflow avec l'inspecteur

### Étape 1 : Développement

```
Vous codez → Vous testez dans l'inspecteur → Vous corrigez
     ↓              ↓                           ↑
  server.js    npm run mcp:inspector      Itération
```

### Étape 2 : Production

```
Tests OK dans l'inspecteur → Déploiement → ChatGPT
```

---

## 📊 Comparaison : Inspecteur vs ChatGPT

| Aspect | MCP Inspector | ChatGPT |
|--------|--------------|---------|
| **But** | Développement/Test | Production |
| **Setup** | Local, immédiat | Nécessite exposition Internet |
| **Vitesse** | Instantané | Dépend du réseau |
| **Débogage** | Outils dev complets | Limité |
| **Coût** | Gratuit | Nécessite ChatGPT Plus |
| **Itération** | Rapide | Plus lent |

---

## 💡 Pourquoi l'utiliser ?

### ❌ SANS l'inspecteur

```
1. Coder le serveur MCP
2. Déployer sur Internet (ngrok/Render)
3. Configurer dans ChatGPT
4. Tester dans ChatGPT
5. Trouver un bug
6. Modifier le code
7. Redéployer
8. Reconfigurer ChatGPT
9. Retester
→ 😫 C'est long et frustrant !
```

### ✅ AVEC l'inspecteur

```
1. Coder le serveur MCP
2. npm run mcp:inspector
3. Tester immédiatement
4. Trouver un bug
5. Modifier le code
6. Rafraîchir l'inspecteur
7. Retester
→ 😊 Rapide et efficace !

Puis seulement quand tout fonctionne :
8. Déployer sur Internet
9. Configurer dans ChatGPT
```

---

## 🔧 Fonctionnalités de l'inspecteur

### 1. Test des outils

- Invoke n'importe quel outil
- Voir les paramètres requis
- Modifier les paramètres JSON
- Voir les résultats instantanément

### 2. Visualisation du widget

- Le widget HTML s'affiche dans l'inspecteur
- Vous pouvez interagir avec (limité)
- Vous voyez le résultat exact que ChatGPT verrait

### 3. Inspection des métadonnées

- Voir les `_meta` retournés par les outils
- Vérifier la structure des données
- Déboguer les problèmes de format

### 4. Logs en temps réel

- Voir les erreurs
- Voir les requêtes/réponses
- Déboguer facilement

---

## 🎓 Exemple d'utilisation

### Scénario : Tester send_chat_message

**Dans l'inspecteur** :

1. **Cliquez sur** `send_chat_message`

2. **Entrez les paramètres** :
   ```json
   {
     "message": "Test message",
     "conversationHistory": [
       {"role": "user", "content": "Hello"},
       {"role": "assistant", "content": "Hi!"}
     ]
   }
   ```

3. **Cliquez "Invoke"**

4. **Résultat** :
   - Widget s'affiche avec 3 messages
   - Metadata montre l'historique mis à jour
   - Aucune erreur

5. **Si bug** :
   - Modifier `server/server.js`
   - Sauvegarder
   - Réinvoquer l'outil
   - Voir le résultat immédiatement

---

## 🚀 Commandes rapides

```bash
# Démarrer le serveur MCP
npm run mcp:start

# Dans un autre terminal, ouvrir l'inspecteur
npm run mcp:inspector

# OU directement
npx @modelcontextprotocol/inspector@latest http://localhost:8787/mcp
```

---

## ✅ Checklist avant ChatGPT

Avant de connecter à ChatGPT, vérifiez dans l'inspecteur :

- [ ] Tous les outils apparaissent
- [ ] Tous les outils sont invocables sans erreur
- [ ] Le widget HTML s'affiche correctement
- [ ] Les métadonnées sont correctes
- [ ] Les paramètres sont validés
- [ ] Pas d'erreurs dans les logs

**Seulement après** → Déployez et connectez à ChatGPT !

---

## 🎯 En résumé

**MCP Inspector = DevTools pour serveurs MCP**

- 🔧 Testez localement avant de déployer
- ⚡ Itération rapide pendant le développement
- 🐛 Déboguer facilement
- ✅ Valider avant ChatGPT

**C'est votre meilleur ami pour développer des widgets ChatGPT !**
