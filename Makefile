DOCKER_COMPOSE ?= docker compose
APP_PORT ?= 3000

.DEFAULT_GOAL := help

.PHONY: help clean-mac build up rebuild down restart logs ps shell prune

# Limpieza automática de archivos basura de macOS (._*, .DS_Store, __MACOSX, etc.)
clean-mac:
	@echo "Limpiando archivos temporales de macOS (._*, .DS_Store, __MACOSX)..."
	@find . \( -path './.git' -o -path './node_modules' \) -prune -o \
		\( -name '._*' -o -name '.DS_Store' -o -name '.AppleDouble' -o -name '.LSOverride' \) -type f -exec rm -f {} +
	@find . \( -path './.git' -o -path './node_modules' \) -prune -o \
		-name '__MACOSX' -type d -exec rm -rf {} +

help: clean-mac
	@echo "Comandos disponibles (todos limpian primero archivos de macOS):"
	@echo "  make up       - Construye (si hace falta) y levanta el contenedor en el puerto $(APP_PORT)"
	@echo "  make build    - Construye la imagen Docker"
	@echo "  make rebuild  - Reconstruye sin caché y reinicia el contenedor"
	@echo "  make down     - Detiene y elimina el contenedor"
	@echo "  make restart  - Reinicia el contenedor"
	@echo "  make logs     - Muestra los logs en tiempo real"
	@echo "  make ps       - Muestra el estado del contenedor"
	@echo "  make shell    - Abre una terminal sh dentro del contenedor"
	@echo "  make prune    - Baja el contenedor y elimina la imagen local del proyecto"
	@echo "  make clean-mac - Ejecuta únicamente la limpieza de archivos de macOS"

build: clean-mac
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) build

up: clean-mac
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) up -d --build

rebuild: clean-mac
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) build --no-cache
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) up -d --force-recreate

down: clean-mac
	$(DOCKER_COMPOSE) down

restart: clean-mac
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) restart

logs: clean-mac
	$(DOCKER_COMPOSE) logs -f

ps: clean-mac
	$(DOCKER_COMPOSE) ps

shell: clean-mac
	$(DOCKER_COMPOSE) exec web sh

prune: clean-mac
	$(DOCKER_COMPOSE) down --rmi local --volumes --remove-orphans
