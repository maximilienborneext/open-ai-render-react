# 🔧 Guide de Débogage Widget ChatGPT

## ⚠️ Problème: Widget ne s'affiche pas dans ChatGPT

### ✅ Checklist Rapide

#### 1. **Plateforme**
- [ ] J'utilise ChatGPT sur **chat.openai.com** (web)
- [ ] PAS sur l'app desktop
- [ ] PAS sur mobile

#### 2. **Navigateur (Chrome uniquement)**
Si vous utilisez Chrome 142+:
1. Allez sur `chrome://flags/`
2. Cherchez `#local-network-access-check`
3. Mettez sur **Disabled**
4. **REDÉMARREZ Chrome complètement** (Cmd+Q puis relancer)

#### 3. **Vérifications Serveur**
```bash
# Le serveur MCP tourne ?
ps aux | grep "node server.js" | grep -v grep

# Le serveur répond ?
curl http://localhost:8787

# ngrok est actif ?
curl $(cat /tmp/ngrok_url.txt)
```

#### 4. **Test du Widget Localement**
Ouvrir le fichier dans votre navigateur :
```bash
open /Users/francetv/Documents/workspace/claude/openai-sdkrender/public/widget-simple.html
```

Vous devriez voir une grosse bannière colorée.

---

## 🔍 Debug Pas à Pas dans ChatGPT

### Étape 1: Vérifier le Connecteur
1. Allez sur ChatGPT
2. Tapez `/use`
3. Vérifiez que "Test 2" apparaît dans la liste

### Étape 2: Activer le Connecteur
```
/use Test 2
```

### Étape 3: Appeler l'outil
```
Envoie-moi un message de test
```

### Étape 4: Observer la Réponse

**Ce que vous devriez voir:**

1. **Texte de réponse:** "Message received: un message de test"
2. **Widget inline:** Une grande bannière violette/orange avec:
   - 🚀 WIDGET CHATGPT ACTIF 🚀
   - Badge vert "✅ MODE WIDGET SKYBRIDGE"
   - Box avec le message reçu

**Si vous ne voyez QUE le texte:**
- Le widget ne se charge pas
- Vérifiez la console du navigateur (F12)

---

## 🐛 Console du Navigateur (F12)

Dans ChatGPT, ouvrez la console développeur (F12) et cherchez:

### Erreurs CORS
```
Access to fetch at 'https://your-ngrok-url...' has been blocked by CORS policy
```
**Solution:** Le serveur MCP a déjà les headers CORS, pas de souci

### Erreurs de chargement
```
Failed to load resource: net::ERR_BLOCKED_BY_CLIENT
```
**Solution:** Désactiver le flag Chrome (voir ci-dessus)

### Erreurs iframe sandbox
```
Blocked script execution in '...' because the document's frame is sandboxed
```
**Solution:** Le HTML ne doit pas contenir de scripts inline dangereux

---

## 📊 Vérifier les Requêtes MCP

Pour voir si ChatGPT communique bien avec votre serveur:

```bash
# Dans un terminal, surveillez les logs du serveur
# (Ajoutez console.log dans server.js si besoin)
```

---

## 🎯 Solutions Communes

### Problème 1: "The tool included embedded UI which has been displayed" mais rien ne s'affiche

**Causes possibles:**
1. Flag Chrome `local-network-access` non désactivé
2. Widget HTML trop lourd (> 1MB)
3. Erreur JavaScript dans le widget
4. CORS bloqué

**Solutions:**
- Désactiver le flag Chrome
- Notre widget fait seulement 4.6KB (✅ OK)
- Vérifier console navigateur
- Headers CORS déjà configurés (✅ OK)

### Problème 2: Connecteur ne se connecte pas

**Vérifier:**
```bash
# ngrok URL est valide ?
curl $(cat /tmp/ngrok_url.txt)/mcp

# Doit retourner une connexion SSE
```

### Problème 3: Outil non appelé

**ChatGPT dit** : "I don't have access to that tool"

**Solution:** Recréer le connecteur dans ChatGPT avec la bonne URL

---

## 📝 Configuration Actuelle

- **MCP Server:** http://localhost:8787/mcp
- **ngrok URL:** Voir `/tmp/ngrok_url.txt`
- **Widget:** `/public/widget-simple.html` (4.6KB)
- **Tool:** `send_chat_message`
- **Resource:** `ui://widget/chat.html`

---

## 🆘 Si Rien ne Fonctionne

1. **Vérifier la version de ChatGPT**
   - Widgets nécessitent ChatGPT Plus ou Pro
   - Developer Mode activé

2. **Tester avec l'exemple officiel Pizzaz**
   ```bash
   cd /tmp/openai-apps-sdk-examples
   pnpm install
   pnpm run build
   pnpm run serve
   cd pizzaz_server_node
   pnpm start
   ```

3. **Partager une capture d'écran** de:
   - L'interface ChatGPT après avoir appelé l'outil
   - La console navigateur (F12)
   - Les logs du serveur MCP
