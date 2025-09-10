#!/bin/bash

# Production deployment script for AE Productivity Agent
set -e

# Configuration
APP_NAME="ae-productivity-agent"
DOCKER_REGISTRY="${DOCKER_REGISTRY:-your-registry.com}"
VERSION="${VERSION:-$(git rev-parse --short HEAD)}"
ENVIRONMENT="${ENVIRONMENT:-production}"

echo "🚀 Starting deployment of $APP_NAME v$VERSION to $ENVIRONMENT"

# Pre-deployment checks
echo "📋 Running pre-deployment checks..."

# Check if required environment variables are set
required_vars=(
  "DATABASE_URL"
  "NEXTAUTH_SECRET"
  "STACKONE_API_KEY"
  "ATTIO_API_KEY"
)

for var in "${required_vars[@]}"; do
  if [[ -z "${!var}" ]]; then
    echo "❌ Error: Required environment variable $var is not set"
    exit 1
  fi
done

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo "❌ Error: Docker is not running"
  exit 1
fi

# Build and tag Docker image
echo "🔨 Building Docker image..."
docker build -t $APP_NAME:$VERSION -f deployment/docker/Dockerfile .
docker tag $APP_NAME:$VERSION $DOCKER_REGISTRY/$APP_NAME:$VERSION
docker tag $APP_NAME:$VERSION $DOCKER_REGISTRY/$APP_NAME:latest

# Push to registry
echo "📤 Pushing to Docker registry..."
docker push $DOCKER_REGISTRY/$APP_NAME:$VERSION
docker push $DOCKER_REGISTRY/$APP_NAME:latest

# Database migrations
echo "🗄️ Running database migrations..."
docker run --rm \
  -e DATABASE_URL="$DATABASE_URL" \
  $DOCKER_REGISTRY/$APP_NAME:$VERSION \
  npx prisma migrate deploy

# Health check before deployment
echo "🏥 Running health checks..."
if ! curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
  echo "⚠️ Warning: Current deployment health check failed, proceeding with deployment"
fi

# Deploy with zero-downtime
echo "🔄 Deploying with zero-downtime strategy..."

# Update docker-compose with new image
sed -i.bak "s|image: .*$APP_NAME:.*|image: $DOCKER_REGISTRY/$APP_NAME:$VERSION|g" deployment/docker/docker-compose.yml

# Deploy using docker-compose
cd deployment/docker
docker-compose pull
docker-compose up -d --no-deps app

# Wait for new container to be healthy
echo "⏳ Waiting for new deployment to be healthy..."
max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
  if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
    echo "✅ New deployment is healthy!"
    break
  fi
  
  attempt=$((attempt + 1))
  echo "Attempt $attempt/$max_attempts - waiting for health check..."
  sleep 10
done

if [ $attempt -eq $max_attempts ]; then
  echo "❌ Deployment failed - health check timeout"
  echo "🔄 Rolling back to previous version..."
  docker-compose down
  mv docker-compose.yml.bak docker-compose.yml
  docker-compose up -d
  exit 1
fi

# Clean up old images
echo "🧹 Cleaning up old Docker images..."
docker image prune -f

# Post-deployment verification
echo "✅ Running post-deployment verification..."

# Test critical endpoints
endpoints=(
  "/api/health"
  "/api/glossary"
  "/api/agent/test"
)

for endpoint in "${endpoints[@]}"; do
  if curl -f "http://localhost:3000$endpoint" > /dev/null 2>&1; then
    echo "✅ $endpoint is responding"
  else
    echo "⚠️ Warning: $endpoint is not responding properly"
  fi
done

# Send deployment notification
if [[ -n "$SLACK_WEBHOOK_URL" ]]; then
  curl -X POST -H 'Content-type: application/json' \
    --data "{\"text\":\"🚀 $APP_NAME v$VERSION deployed successfully to $ENVIRONMENT\"}" \
    "$SLACK_WEBHOOK_URL"
fi

echo "🎉 Deployment completed successfully!"
echo "📊 Version: $VERSION"
echo "🌍 Environment: $ENVIRONMENT"
echo "🔗 Health check: http://localhost:3000/api/health"