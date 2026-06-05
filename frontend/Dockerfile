FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY next.config.js ./
COPY tsconfig.json ./
COPY tailwind.config.ts ./
COPY postcss.config.js ./
COPY src ./src
COPY public ./public

# Build Next.js
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
