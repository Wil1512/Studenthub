# frontend/Dockerfile
FROM node:22-alpine

WORKDIR /app

# Copie des fichiers de dépendances
COPY package*.json ./

# Installation des dépendances
RUN npm install

# Copie du reste du code
COPY . .

# Expose le port de dev Vite (5173)
EXPOSE 5173

# Lancement de Vite en écoutant sur toutes les interfaces réseau (0.0.0.0)
CMD ["npm", "run", "dev", "--", "--host"]
