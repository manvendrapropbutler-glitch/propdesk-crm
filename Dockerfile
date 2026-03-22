FROM node:20-alpine

WORKDIR /app

# Copy root package files
COPY package*.json ./

# Copy frontend package files
COPY frontend/package*.json ./frontend/

# Install root deps
RUN npm install --production

# Install frontend deps and build
COPY frontend/ ./frontend/
RUN cd frontend && npm install && npm run build

# Copy server
COPY server.js ./
COPY .env* ./

EXPOSE 4000

CMD ["node", "server.js"]
