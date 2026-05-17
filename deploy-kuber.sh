#!/bin/bash

set -e

echo "Загрузка последней версии бэкенда из репозитория"
git fetch
git checkout main
git pull origin main

echo "Удаление старого образа (если существует)"
docker image rm -f refresh-api-prod:latest || true

echo "Создание нового образа"
docker build -t refresh-api-prod:latest .

echo "Экспорт образа в k8s"
docker save "refresh-api-prod:latest" > "refresh-api-prod.tar"
sudo ctr -n k8s.io images import "refresh-api-prod.tar"
rm "refresh-api-prod.tar"

echo "Применение манифестов Kubernetes"
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml

echo "Перезапуск Deployment для применения нового образа"
kubectl rollout restart deployment refresh-api-prod