# Use node image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Install expo-cli globally (optional, but useful)
RUN npm install -g expo-cli

# Expose Metro Bundler port
EXPOSE 8081

# Command to start the development server
CMD ["npx", "expo", "start", "--tunnel"]
