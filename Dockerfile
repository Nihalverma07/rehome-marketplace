# syntax=docker/dockerfile:1

# 1. Build the React app and download the demo photos.
FROM node:26-alpine AS web
WORKDIR /web
COPY frontend/package.json ./
COPY frontend/scripts ./scripts
RUN npm install --no-fund --no-audit
COPY frontend/index.html frontend/vite.config.js ./
COPY frontend/public ./public
COPY frontend/src ./src
RUN npm run build

# 2. Build the Spring Boot API.
FROM maven:3.10.3-eclipse-temurin-27 AS api
WORKDIR /api
COPY backend/pom.xml ./
COPY backend/src ./src
RUN mvn -q -DskipTests package

# 3. One small runtime image with the API, React build and photos.
FROM eclipse-temurin:27-jre
WORKDIR /app
COPY --from=api /api/target/rehome-api-1.0.0.jar /app/app.jar
COPY --from=web /web/dist /app/static
ENV SPRING_WEB_RESOURCES_STATIC_LOCATIONS=file:/app/static/ \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=65 -XX:+UseSerialGC"
USER 10001
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java -jar /app/app.jar --server.port=${SERVER_PORT:-${PORT:-8080}}"]
