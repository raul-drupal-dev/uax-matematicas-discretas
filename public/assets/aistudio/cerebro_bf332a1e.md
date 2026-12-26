# CEREBRO DEL PROYECTO — Matemáticas Discretas (UAX)

Documento maestro de arquitectura, reglas de contenido y decisiones pedagógicas.
**Regla de oro:** Todo lo definido aquí es vinculante para todas las unidades (1 a 6).

## 1. Principios de Contenido (Cero Invención)
1. **Fuente única de verdad:** La teoría, definiciones, notación, teoremas y leyes provienen **exclusiva y estrictamente** de las diapositivas del profesor (Robert Monjo, UAX) y los PDFs de "Ejercicios para hacer en clase".
2. **Prohibido inventar:** No añadir conceptos o fórmulas externas que no estén en el temario oficial.
3. **Ejemplos de diapositivas sin solución escrita:** Se incluyen resueltos paso a paso y con la solución oculta por defecto para practicar.
4. **Ejercicios para hacer en clase:** Deben aparecer **el 100% de los ejercicios y apartados** de cada unidad con su enunciado original y resolución paso a paso.
5. **Política de erratas:** Si se detecta una errata matemática o tipográfica entre los PDFs del profesor, se corrige en la solución y se muestra una etiqueta visible `[Nota de corrección]` explicando qué decía el PDF original y qué se corrigió.
6. **Gráficos y diagramas:** Generar diagramas SVG propios y limpios para diagramas de Venn y esquemas de funciones (sin depender de URLs externas).

## 2. Estructura de la Asignatura y Modelo de Examen
- **Total de unidades:** 6 unidades (actualmente disponible Unidad 1; Unidades 2 a 6 bloqueadas como "Pendiente de material").
- **Formato oficial del examen (máx. 2 horas):**
  - **Parte Test:** 12 preguntas tipo test (2 preguntas por cada unidad).
  - **Parte Práctica:** 4 ejercicios prácticos idénticos a los de "Ejercicios para hacer en clase" de cualquiera de las 6 unidades.
- **Módulo futuro de probabilidad:** Cada ejercicio del JSON debe incluir un objeto `examenMeta` (`probabilidadEstimada: null`, `tipoExamen`) para calcular probabilidades cuando estén cargadas las 6 unidades.

## 3. Stack Tecnológico y Persistencia (Sin Base de Datos)
- **Frontend:** React + Vite + Tailwind CSS + `lucide-react` + `KaTeX` (para todo el LaTeX).
- **Modo Oscuro/Claro:** Soportado en toda la interfaz.
- **Almacenamiento sin BD:** Guardar todo el progreso en `localStorage` + botones de **Exportar / Importar `progreso.json`** (para copia de seguridad).

## 4. Arquitectura de Datos en JSON (`src/data/`)
- `temario.json`: Índice de las 6 unidades y configuración del examen.
- `unidades/unidad-X-teoria.json`: Secciones -> bloques (`definicion`, `ejemplo`, `nota`, `tabla`, `leyes`, `diagrama`).
- `unidades/unidad-X-ejercicios.json`: 100% de ejercicios y apartados (`enunciado`, `pista`, `solucionPasos`, `resultadoFinal`, `notaErrata` si aplica, `examenMeta`).
- `pools/unidad-X-pool.json`: Gran pool de preguntas sin límite artificial cubriendo cada definición, símbolo, ejemplo, variante y trampa del temario.
  - Etiquetas obligatorias: `unidadId`, `subtema`, `dificultad` (`"basico"` | `"medio"` | `"trampa"`), `tipo` (`"multiple"` | `"verdadero_falso"` | `"respuesta_corta"`), `explicacion`.

## 5. Módulos y Pedagogía (Sin presión de tiempo por defecto)
1. **Temario:** Navegación lateral por unidades, buscador interno, tarjetas diferenciadas para definiciones/notas/leyes/ejemplos y diagramas SVG.
2. **Ejercicios de Clase (Active Recall):** Filtros (`Todos`, `Me cuesta`, `Dominados`, `Con errata corregida`), botón `Ver pista`, botón `Mostrar solución paso a paso` y marcadores de estado por apartado.
3. **Juegos (con selector de unidades y SIN cronómetro):**
   - **Flashcards** (definiciones, notaciones, leyes).
   - **Racha V/F** (preguntas rápidas tipo trampa contando racha actual y mejor racha).
   - **Emparejar** (las 8 Leyes de conjuntos ↔ fórmulas; tipos de función ↔ analogías de clase).
   - **Constructor de Demostraciones** (ordenar los pasos lógicos de las demostraciones del Ej. 10).
4. **Tests y Simulacro de Examen:**
   - **Test Personalizado:** Elegir unidades, dificultad, cantidad (`5`, `10`, `20`, `Todas`), modo `Solo preguntas falladas pendientes` y **temporizador opcional (desactivado por defecto)**.
   - **Simulacro Oficial:** 12 preguntas tipo test (repartidas entre unidades activas) + 4 ejercicios prácticos de clase con respuestas ocultas para autocorrección + cronómetro opcional de 120 minutos.
- **Criterio de dominio:** Una pregunta del pool pasa a estado `dominada` al acertarla **2 veces seguidas sin fallar**. El curso se supera al dominar el 100% del pool y el 100% de los ejercicios de clase.
