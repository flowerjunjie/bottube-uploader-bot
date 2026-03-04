#!/bin/bash

# BoTTube Uploader Bot - Docker Image
FROM node:18-alpine

# Install ffmpeg
RUN apk add --no-cache ffmpeg

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY . .

# Set permissions
RUN chmod +x index.js

# Environment variables
ENV BOTTUBE_API_URL=https://bottube.ai/api
ENV UPLOAD_INTERVAL_HOURS=6

# Run the bot
CMD ["node", "index.js", "--scheduled"]
