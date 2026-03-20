# ── Stage 1: build frontend ─────────────────────────────────────────────
FROM node:20-alpine AS frontend-build

WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# ── Stage 2: build backend ───────────────────────────────────────────────
FROM maven:3.9-eclipse-temurin-21 AS backend-build

WORKDIR /app
COPY backend/pom.xml .
# Download deps first (layer cache)
RUN mvn dependency:go-offline -q

COPY backend/src ./src
# Copy frontend build into Spring Boot's static resources
COPY --from=frontend-build /app/dist ./src/main/resources/static

RUN mvn package -DskipTests -q

# ── Stage 3: run ─────────────────────────────────────────────────────────
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app
COPY --from=backend-build /app/target/*.jar app.jar

VOLUME /vault
EXPOSE 8080

ENV VAULT_DIR=/vault

ENTRYPOINT ["java", "-jar", "app.jar"]
