#!/bin/bash

# Configuration
IMAGE_NAME="site-web-client"
TAG="latest"
DOCKER_USERNAME="your-dockerhub-username"  # Remplacez par votre nom d'utilisateur Docker Hub

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages
print_message() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

# Vérifier que Docker est installé
if ! command -v docker &> /dev/null; then
    print_error "Docker n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Vérifier que l'utilisateur est connecté à Docker Hub
if ! docker info &> /dev/null; then
    print_error "Docker n'est pas démarré ou vous n'avez pas les permissions nécessaires."
    exit 1
fi

print_step "🚀 Début du processus de build et push Docker"

# Étape 1: Build de l'image
print_step "1. Building de l'image Docker..."
docker build -t $IMAGE_NAME:$TAG .

if [ $? -ne 0 ]; then
    print_error "Échec du build de l'image Docker"
    exit 1
fi

print_message "✅ Image Docker buildée avec succès"

# Étape 2: Tag de l'image pour Docker Hub
print_step "2. Tag de l'image pour Docker Hub..."
docker tag $IMAGE_NAME:$TAG $DOCKER_USERNAME/$IMAGE_NAME:$TAG

if [ $? -ne 0 ]; then
    print_error "Échec du tag de l'image"
    exit 1
fi

print_message "✅ Image taggée avec succès"

# Étape 3: Push vers Docker Hub
print_step "3. Push de l'image vers Docker Hub..."
docker push $DOCKER_USERNAME/$IMAGE_NAME:$TAG

if [ $? -ne 0 ]; then
    print_error "Échec du push vers Docker Hub"
    print_warning "Assurez-vous d'être connecté à Docker Hub avec 'docker login'"
    exit 1
fi

print_message "✅ Image poussée vers Docker Hub avec succès"

# Étape 4: Nettoyage
print_step "4. Nettoyage des images locales..."
docker rmi $IMAGE_NAME:$TAG
docker rmi $DOCKER_USERNAME/$IMAGE_NAME:$TAG

print_message "✅ Nettoyage terminé"

# Résumé final
echo ""
print_message "🎉 Processus terminé avec succès!"
echo ""
echo "📋 Résumé:"
echo "   - Image: $DOCKER_USERNAME/$IMAGE_NAME:$TAG"
echo "   - Disponible sur: https://hub.docker.com/r/$DOCKER_USERNAME/$IMAGE_NAME"
echo ""
echo "🚀 Pour déployer:"
echo "   docker pull $DOCKER_USERNAME/$IMAGE_NAME:$TAG"
echo "   docker run -p 80:80 $DOCKER_USERNAME/$IMAGE_NAME:$TAG"
echo ""
echo "📝 Ou avec docker-compose:"
echo "   docker-compose up -d" 