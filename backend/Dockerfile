# Dockerfile pour le service backend NodeJS
# Image légère basée sur Node18
FROM node:18-alpine

# Répertoire de travail dans le conteneur
WORKDIR /app

# Copier les fichiers de dépendances et installer
COPY package*.json ./
RUN npm ci --only=production

# Copier le code de l'application
COPY . .

# Exposer le port de l'app 
EXPOSE 3000

# Démarrer l'app
CMD ["node", "server.js"]
