#!/bin/bash

# Определяем путь к .env файлу (в текущей директории)
ENV_FILE=".env"

# Проверяем, существует ли .env файл
if [ ! -f "$ENV_FILE" ]; then
  echo "Environment file $ENV_FILE not found"
  exit 1
fi

# Загружаем .env файл
echo "Loading environment variables from $ENV_FILE"
set -a
source "$ENV_FILE"
set +a

# Проверяем, что нужные переменные заданы
if [ -z "$GIT_BRANCH" ] || [ -z "$CONTAINER_NAME" ] || [ -z "$IMAGE_NAME" ]; then
  echo "Error: GIT_BRANCH, CONTAINER_NAME, or IMAGE_NAME not defined in $ENV_FILE"
  exit 1
fi

# Проверяем текущую ветку
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$CURRENT_BRANCH" != "$GIT_BRANCH" ]; then
  echo "Switching to branch $GIT_BRANCH"
  git checkout "$GIT_BRANCH"
fi

# Обновляем код
echo "Pulling latest changes from $GIT_BRANCH..."
git pull origin "$GIT_BRANCH"

# Удаляем старый контейнер, если он существует
echo "Removing old container $CONTAINER_NAME..."
docker rm -f "$CONTAINER_NAME" 2>/dev/null || true

# Удаляем старый образ, если он существует
echo "Removing old image $IMAGE_NAME:latest..."
docker image rm -f "$IMAGE_NAME:latest" 2>/dev/null || true

# Создаем новый образ
echo "Building new image $IMAGE_NAME:latest..."
docker build -t "$IMAGE_NAME:latest" .

# Запускаем контейнер
echo "Starting container $CONTAINER_NAME..."
docker run --name "$CONTAINER_NAME" -d -p "$PORT_SERVICE:$PORT_SERVICE" "$IMAGE_NAME:latest"

# Настраиваем автоматический перезапуск
docker update --restart=always "$CONTAINER_NAME"

# Выводим последние логи для проверки
echo "Showing last 10 lines of logs for $CONTAINER_NAME..."
docker logs "$CONTAINER_NAME" --tail 10

echo "Deploy completed!"