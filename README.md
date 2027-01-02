# UAX Estudio — Plataforma Multi-Asignatura

Aplicación web interactiva multi-asignatura para estudiar y practicar asignaturas del **Grado en Inteligencia Artificial y Computación** (Universidad Alfonso X el Sabio), organizadas por curso (**Primero**, **Segundo**, etc.) con datos y progreso 100% separados en un único contenedor Docker, sin necesidad de base de datos ni claves externas.

## Asignaturas incluidas

### 1º Curso (Primero)
- **Matemáticas Discretas (Unidades 1 a 6):** Teoría de Conjuntos, Lógica, Demostraciones, Secuencias y Relaciones, Combinatoria y Teoría de Grafos (con diagramas SVG propios, fórmulas KaTeX, ejercicios en Modo Estudio/Examen, juegos, tests, simulacro oficial y glosario unificado).

### 2º Curso (Segundo)
- Espacio preparado en `src/data/asignaturas/` para añadir asignaturas de segundo curso completamente independientes.

## Arquitectura multi-asignatura

Cada asignatura vive aislada en `src/data/asignaturas/<id>/`:
- `temario.json`, `glosario.json`, `unidades/`, `pools/`, `juegos.ts` e `index.ts`.
- Se registra en `src/data/index.ts` indicando su `curso` (`1`, `2`, ...), módulos activos y `storageKey` propio en `localStorage` (así el progreso, los tests y las copias `progreso-<id>.json` nunca se mezclan).

---

## 1. Descargar el proyecto

Puedes obtener el código de cualquiera de estas dos formas:

### Opción A: Clonar con Git

```bash
git clone <URL_DEL_REPOSITORIO>
cd <NOMBRE_DE_LA_CARPETA>
```

### Opción B: Desde un archivo ZIP

1. Descarga y descomprime el archivo `.zip` del proyecto.
2. Abre una terminal y entra en la carpeta descomprimida:

```bash
cd ruta/a/matematicas-discretas
```

---

## 2. Levantar el proyecto

No necesitas configurar bases de datos ni variables de entorno obligatorias para ejecutar la aplicación. Elige el método que prefieras:

### Opción A: En local con Node.js (modo desarrollo)

**Requisitos:** [Node.js](https://nodejs.org/) v20 o superior (recomendado v22) y `npm`.

1. Instala las dependencias:

```bash
npm install
```

2. Inicia el servidor de desarrollo:

```bash
npm run dev
```

3. Abre tu navegador en:

```text
http://localhost:3000
```

#### Otros comandos útiles de Node.js

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Levanta el servidor de desarrollo en el puerto `3000` |
| `npm run build` | Genera la versión optimizada de producción en `dist/` |
| `npm run preview` | Previsualiza localmente la build generada en `dist/` |
| `npm run lint` | Comprueba errores de tipos con TypeScript (`tsc --noEmit`) |

---

### Opción B: Con Docker y `make` (recomendado para servidor / producción)

**Requisitos:** [Docker](https://www.docker.com/) y Docker Compose (`docker compose`).

1. Construye la imagen (Node 22 + Nginx) y levanta el contenedor en segundo plano:

```bash
make up
```

2. Abre tu navegador en:

```text
http://localhost:3000
```

> **Cambiar el puerto:** Si el puerto `3000` está ocupado, puedes indicar otro con `APP_PORT`:
> ```bash
> APP_PORT=8080 make up
> ```

> **Sin `make` (por ejemplo, en Windows sin Make):** Puedes usar Docker Compose directamente:
> ```bash
> docker compose up -d --build
> ```
> Para detenerlo:
> ```bash
> docker compose down
> ```

#### Comandos disponibles en el `Makefile`

Todos los comandos limpian automáticamente archivos temporales de macOS (`._*`, `.DS_Store`, `__MACOSX`) antes de ejecutarse.

| Comando | Descripción |
| :--- | :--- |
| `make up` | Construye la imagen y levanta el contenedor en el puerto `3000` (o `APP_PORT`) |
| `make down` | Detiene y elimina el contenedor |
| `make rebuild` | Reconstruye la imagen desde cero (`--no-cache`) y recrea el contenedor |
| `make restart` | Reinicia el contenedor activo |
| `make logs` | Muestra los logs de Nginx en tiempo real |
| `make ps` | Comprueba el estado y *healthcheck* del contenedor |
| `make shell` | Abre una terminal `sh` dentro del contenedor |
| `make prune` | Detiene el contenedor y elimina la imagen local del proyecto |
| `make clean-mac` | Elimina archivos temporales generados por macOS |

---

## 3. Persistencia y copias de seguridad

Todo tu progreso (apartados dominados, historial de tests, rachas y simulacros) se guarda automáticamente en el **`localStorage`** de tu navegador.

Si cambias de navegador o de ordenador, utiliza los botones de **Exportar / Importar `progreso.json`** en la cabecera de la aplicación para guardar y restaurar una copia de seguridad.

---

## 4. Estructura básica del proyecto

```text
.
├── src/
│   ├── components/       # Vistas principales (Temario, Ejercicios, Juegos, Tests, Glosario) y diagramas SVG
│   ├── data/
│   │   ├── temario.json  # Índice de las 6 unidades y configuración del examen
│   │   ├── glosario.json # Glosario unificado con enlaces al temario
│   │   ├── unidades/     # Teoría y ejercicios en JSON (unidades 1 a 6)
│   │   └── pools/        # Bancos de preguntas tipo test por unidad
│   └── utils/            # Validadores del Modo Examen y persistencia local
├── Dockerfile            # Build multi-stage (Node 22 Alpine -> Nginx 1.27 Alpine)
├── docker-compose.yml    # Definición del servicio web y healthcheck
├── nginx.conf            # Configuración de servidor estático SPA
└── Makefile              # Atajos de despliegue y limpieza automática
```
