# backend/Dockerfile
FROM node:22-alpine

WORKDIR /app

# Copie des fichiers de dépendances
COPY package*.json ./

# Installation des dépendances
RUN npm install

# Copie du reste du code source
COPY . .

# Compilation du projet NestJS
RUN npm run build

# Exposition du port interne du backend (3000)
EXPOSE 3000

# Commande de démarrage
CMD ["npm", "run", "start:prod"]
