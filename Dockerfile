FROM node:18

# Создаем пользователя с явным UID/GID для consistency
RUN addgroup -g 1001 -S appuser && \
    adduser -S -u 1001 -G appuser appuser

WORKDIR /app

# Копируем только файлы зависимостей сначала (для лучшего кэширования)
COPY package*.json .npmrc ./

# Устанавливаем зависимости от root
RUN npm ci --silent --registry=https://dzo.sw.sbc.space/osc/repo/npm/ --verbose

# Копируем исходный код
COPY . .

RUN npm run build

# Меняем владельца (кроме node_modules для безопасности)
RUN chown -R appuser:appuser /app

USER appuser

EXPOSE 3000
CMD ["npm", "start"]







