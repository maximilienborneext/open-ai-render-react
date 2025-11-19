# Guide de déploiement sur Render

Ce guide vous explique comment déployer votre application React avec OpenAI sur Render.com.

## Prérequis

- Un compte GitHub avec votre code pushé
- Un compte sur [Render.com](https://render.com)
- Une clé API OpenAI valide

## Étapes de déploiement

### 1. Préparer votre dépôt GitHub

Assurez-vous que votre code est sur GitHub :

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/votre-username/votre-repo.git
git push -u origin main
```

### 2. Créer un nouveau service sur Render

1. Connectez-vous à [Render.com](https://render.com)
2. Cliquez sur "New +" dans le menu supérieur
3. Sélectionnez "Static Site"

### 3. Connecter votre dépôt

1. Connectez votre compte GitHub si ce n'est pas déjà fait
2. Sélectionnez le dépôt contenant votre application
3. Cliquez sur "Connect"

### 4. Configurer le déploiement

Remplissez les champs suivants :

- **Name** : `openai-react-app` (ou le nom de votre choix)
- **Branch** : `main` (ou votre branche principale)
- **Root Directory** : Laisser vide (sauf si votre app est dans un sous-dossier)
- **Build Command** : `npm install && npm run build`
- **Publish Directory** : `dist`

### 5. Ajouter les variables d'environnement

Dans la section "Environment", cliquez sur "Add Environment Variable" et ajoutez :

| Key | Value |
|-----|-------|
| `VITE_OPENAI_API_KEY` | Votre clé API OpenAI |
| `VITE_OPENAI_MODEL` | `gpt-4o-mini` |
| `NODE_VERSION` | `18` (optionnel mais recommandé) |

**Important** : Ne partagez JAMAIS votre clé API publiquement !

### 6. Options avancées (optionnel)

Cliquez sur "Advanced" pour configurer :

- **Auto-Deploy** : `Yes` (pour déployer automatiquement à chaque push)
- **Branch** : Définir la branche à surveiller
- **Build Filter** : Optionnel, pour ignorer certains chemins

### 7. Créer le Static Site

Cliquez sur "Create Static Site"

Render va :
1. Cloner votre dépôt
2. Installer les dépendances
3. Builder votre application
4. Déployer les fichiers statiques

Le processus prend généralement 2-5 minutes.

### 8. Accéder à votre application

Une fois le déploiement terminé :
- Render vous fournira une URL comme : `https://votre-app.onrender.com`
- Votre application sera accessible publiquement

## Configuration du domaine personnalisé (optionnel)

### Ajouter un domaine personnalisé

1. Allez dans les paramètres de votre Static Site
2. Cliquez sur "Add Custom Domain"
3. Entrez votre domaine (ex: `chat.votredomaine.com`)
4. Suivez les instructions pour configurer les DNS

### Configuration DNS

Ajoutez un enregistrement CNAME dans votre fournisseur DNS :

```
Type: CNAME
Name: chat (ou @ pour le domaine racine)
Value: votre-app.onrender.com
```

## Redéploiement

### Déploiement automatique

Si "Auto-Deploy" est activé, chaque push sur la branche configurée déclenche un nouveau déploiement.

```bash
git add .
git commit -m "Update feature"
git push
```

### Déploiement manuel

1. Allez sur votre dashboard Render
2. Sélectionnez votre Static Site
3. Cliquez sur "Manual Deploy" > "Deploy latest commit"

## Surveillance et logs

### Voir les logs de build

1. Allez sur votre dashboard Render
2. Sélectionnez votre Static Site
3. Cliquez sur l'onglet "Logs"

### Événements de déploiement

L'onglet "Events" montre l'historique des déploiements avec :
- Date et heure
- Commit associé
- Statut (succès/échec)
- Durée

## Troubleshooting

### Erreur : "Build failed"

**Problème** : Le build échoue pendant le déploiement

**Solutions** :
1. Vérifiez les logs de build sur Render
2. Assurez-vous que `npm run build` fonctionne localement
3. Vérifiez que toutes les dépendances sont dans `package.json`

```bash
# Tester localement
npm install
npm run build
```

### Erreur : "Environment variables not found"

**Problème** : Les variables d'environnement ne sont pas accessibles

**Solutions** :
1. Vérifiez que les variables commencent par `VITE_`
2. Recréez les variables dans les paramètres Render
3. Redéployez après avoir ajouté les variables

### Erreur : "API calls failing"

**Problème** : Les appels à l'API OpenAI échouent

**Solutions** :
1. Vérifiez que `VITE_OPENAI_API_KEY` est correctement configurée
2. Testez votre clé API avec un appel curl :

```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer VOTRE_CLE_API"
```

3. Vérifiez les quotas de votre compte OpenAI

### L'application ne se charge pas

**Problème** : Page blanche ou erreurs 404

**Solutions** :
1. Vérifiez que "Publish Directory" est bien `dist`
2. Vérifiez que le build s'est terminé avec succès
3. Consultez les logs du navigateur (F12 > Console)

## Optimisations pour la production

### 1. Activer la compression

Render active automatiquement gzip, mais vous pouvez optimiser davantage :

```javascript
// vite.config.ts
export default defineConfig({
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Retire les console.log en production
      },
    },
  },
});
```

### 2. Cache des assets

Render configure automatiquement le cache pour les fichiers statiques.

### 3. Activer le CDN

Render propose un CDN gratuit pour accélérer le chargement global.

## Sécurité

### ⚠️ Avertissements importants

1. **Ne jamais** committer `.env` dans Git
2. **Ne jamais** exposer votre clé API dans le code frontend en production
3. Pour une application production, utilisez un backend pour sécuriser les appels API

### Configuration sécurisée recommandée

Pour une vraie application en production, créez un backend :

```
Frontend (React) → Backend (Node.js/Express) → OpenAI API
```

Le backend :
- Protège votre clé API
- Gère l'authentification des utilisateurs
- Limite les requêtes (rate limiting)
- Valide les entrées utilisateur

## Coûts

### Render

- **Static Sites** : Gratuit
- **Custom Domain** : Gratuit
- **SSL/TLS** : Gratuit (certificat automatique)

### OpenAI

- Les appels API sont facturés selon le modèle utilisé
- `gpt-4o-mini` : ~$0.15 / 1M tokens d'entrée
- Surveillez votre utilisation sur [platform.openai.com](https://platform.openai.com/usage)

## Ressources supplémentaires

- [Documentation Render Static Sites](https://render.com/docs/static-sites)
- [Documentation OpenAI API](https://platform.openai.com/docs)
- [Vite Production Build](https://vitejs.dev/guide/build.html)

## Support

Pour toute question :
- [Render Community](https://community.render.com)
- [Render Support](https://render.com/support)
- [OpenAI Help Center](https://help.openai.com)
