FROM node:18-alpine

WORKDIR /app

# Install dependencies first
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Vite dev server runs on port 5173, not 3000
EXPOSE 5173

# Run dev server & accept external connections
CMD ["npm", "run", "dev", "--", "--host"]
