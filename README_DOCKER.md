# 🐳 Docker - Guide de déploiement

Ce guide vous explique comment créer, déployer et gérer votre application Angular avec Docker.

## 📋 Prérequis

- Docker installé sur votre machine
- Compte Docker Hub (pour publier l'image)
- Git (pour cloner le projet)

## 🚀 Démarrage rapide

### 1. Build de l'image Docker

```bash
# Build de l'image
docker build -t site-web-client .

# Vérifier que l'image a été créée
docker images | grep site-web-client
```

### 2. Test local

```bash
# Lancer le conteneur
docker run -p 80:80 site-web-client

# Ou en arrière-plan
docker run -d -p 80:80 --name site-web-client-container site-web-client
```

### 3. Accéder à l'application

Ouvrez votre navigateur et allez sur : `http://localhost`

## 📦 Utilisation avec Docker Compose

### Démarrage simple

```bash
# Lancer tous les services
docker-compose up -d

# Voir les logs
docker-compose logs -f frontend

# Arrêter les services
docker-compose down
```

### Configuration personnalisée

Modifiez le fichier `docker-compose.yml` selon vos besoins :

```yaml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "8080:80"  # Changer le port si nécessaire
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

## 🌐 Publication sur Docker Hub

### 1. Connexion à Docker Hub

```bash
docker login
# Entrez votre nom d'utilisateur et mot de passe Docker Hub
```

### 2. Tag de l'image

```bash
# Remplacez 'your-username' par votre nom d'utilisateur Docker Hub
docker tag site-web-client your-username/site-web-client:latest
```

### 3. Push vers Docker Hub

```bash
docker push your-username/site-web-client:latest
```

### 4. Utilisation du script automatisé

```bash
# Éditer le script pour mettre votre nom d'utilisateur
nano build-and-push.sh

# Rendre le script exécutable
chmod +x build-and-push.sh

# Exécuter le script
./build-and-push.sh
```

## 🔧 Configuration avancée

### Variables d'environnement

Vous pouvez passer des variables d'environnement au conteneur :

```bash
docker run -p 80:80 \
  -e NODE_ENV=production \
  -e API_URL=https://your-api.com \
  site-web-client
```

### Volumes

Pour persister des données ou monter des fichiers de configuration :

```bash
docker run -p 80:80 \
  -v /path/to/config:/etc/nginx/conf.d \
  site-web-client
```

### Réseau personnalisé

```bash
# Créer un réseau
docker network create my-app-network

# Lancer avec le réseau
docker run -p 80:80 \
  --network my-app-network \
  --name frontend \
  site-web-client
```

## 🛠️ Commandes utiles

### Gestion des conteneurs

```bash
# Lister les conteneurs en cours
docker ps

# Lister tous les conteneurs
docker ps -a

# Arrêter un conteneur
docker stop site-web-client-container

# Supprimer un conteneur
docker rm site-web-client-container

# Voir les logs
docker logs site-web-client-container

# Accéder au shell du conteneur
docker exec -it site-web-client-container sh
```

### Gestion des images

```bash
# Lister les images
docker images

# Supprimer une image
docker rmi site-web-client

# Nettoyer les images non utilisées
docker image prune

# Nettoyer tout (attention !)
docker system prune -a
```

## 🔍 Dépannage

### Problèmes courants

1. **Port déjà utilisé**
   ```bash
   # Vérifier quel processus utilise le port 80
   sudo lsof -i :80
   
   # Utiliser un autre port
   docker run -p 8080:80 site-web-client
   ```

2. **Permissions Docker**
   ```bash
   # Ajouter l'utilisateur au groupe docker
   sudo usermod -aG docker $USER
   
   # Redémarrer la session
   newgrp docker
   ```

3. **Build échoue**
   ```bash
   # Voir les logs détaillés
   docker build --progress=plain -t site-web-client .
   
   # Nettoyer le cache
   docker builder prune
   ```

### Logs et debugging

```bash
# Logs en temps réel
docker logs -f site-web-client-container

# Logs avec timestamps
docker logs -t site-web-client-container

# Logs des dernières 100 lignes
docker logs --tail 100 site-web-client-container
```

## 📊 Monitoring

### Health check

L'application inclut un endpoint de health check :

```bash
# Vérifier la santé de l'application
curl http://localhost/health
```

### Métriques

Pour surveiller les performances :

```bash
# Statistiques du conteneur
docker stats site-web-client-container

# Utilisation des ressources
docker system df
```

## 🔒 Sécurité

### Bonnes pratiques

1. **Ne jamais exposer les secrets dans l'image**
2. **Utiliser des images de base minimales**
3. **Scanner régulièrement les vulnérabilités**
4. **Mettre à jour les images régulièrement**

### Scan de sécurité

```bash
# Installer Trivy (scanner de vulnérabilités)
# Voir : https://github.com/aquasecurity/trivy

# Scanner l'image
trivy image site-web-client
```

## 🚀 Déploiement en production

### Serveur de production

```bash
# Pull de l'image depuis Docker Hub
docker pull your-username/site-web-client:latest

# Lancer en production
docker run -d \
  --name site-web-client-prod \
  -p 80:80 \
  --restart unless-stopped \
  your-username/site-web-client:latest
```

### Avec Docker Compose en production

```bash
# Lancer en mode production
docker-compose -f docker-compose.prod.yml up -d

# Vérifier le statut
docker-compose ps
```

## 📞 Support

Si vous rencontrez des problèmes :

1. Vérifiez les logs : `docker logs <container-name>`
2. Consultez la documentation Docker
3. Vérifiez que tous les prérequis sont installés
4. Testez avec une image simple d'abord

---

**🎉 Votre application est maintenant prête pour la production avec Docker !** 