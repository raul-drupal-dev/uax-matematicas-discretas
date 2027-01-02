# CEREBRO DEL PROYECTO — Matemáticas Discretas (UAX)

Documento maestro de arquitectura, reglas de contenido y decisiones pedagógicas.
**Regla de oro:** Todo lo definido aquí es vinculante para todas las unidades (1 a 6).

## 1. Principios de Contenido (Cero Invención)
1. **Fuente única de verdad:** La teoría, definiciones, notación, teoremas y leyes provienen **exclusiva y estrictamente** de las diapositivas del profesor (Robert Monjo, UAX) y los PDFs de "Ejercicios para hacer en clase".
2. **Prohibido inventar:** No añadir conceptos o fórmulas externas que no estén en el temario oficial.
3. **Ejemplos de diapositivas sin solución escrita:** Se incluyen resueltos paso a paso y con la solución oculta por defecto para practicar.
4. **Ejercicios para hacer en clase:** Deben aparecer **el 100% de los ejercicios y apartados** de cada unidad con su enunciado original y resolución paso a paso.
5. **Política de erratas:** Si se detecta una errata matemática o tipográfica entre los PDFs del profesor, se corrige en la solución y se muestra una etiqueta visible `[Nota de corrección]` explicando qué decía el PDF original y qué se corrigió.
6. **Gráficos y diagramas:** Generar diagramas SVG propios y limpios para diagramas de Venn, esquemas de funciones, árboles de combinatoria y grafos de teoría y ejercicios (sin depender de URLs externas).
7. **Redacción autocontenida (prohibido citar números de diapositiva):** Ninguna pregunta de test, flashcard, juego, pista, ejercicio ni explicación debe mencionar números de diapositiva (por ejemplo, nunca escribir «según la diapositiva 3» o «(Diapositiva 20)»). Todo debe formularse de forma directa, natural y autocontenida para que no se pierda contexto.

## 2. Estructura de la Asignatura y Modelo de Examen
- **Total de unidades:** 6 unidades (todas cargadas y disponibles: Unidades 1, 2, 3, 4, 5 y 6).
- **Formato oficial del examen (máx. 2 horas):**
  - **Parte Test:** 12 preguntas tipo test (2 preguntas por cada unidad).
  - **Parte Práctica:** 4 ejercicios prácticos idénticos a los de "Ejercicios para hacer en clase" de cualquiera de las 6 unidades.
- **Módulo futuro de probabilidad:** Cada ejercicio del JSON debe incluir un objeto `examenMeta` (`probabilidadEstimada: null`, `tipoExamen`) para calcular probabilidades cuando estén cargadas las 6 unidades.

## 3. Stack Tecnológico, Persistencia y Despliegue (Sin Base de Datos)
- **Frontend:** React + Vite + Tailwind CSS + `lucide-react` + `KaTeX` (para todo el LaTeX).
- **Modo Oscuro/Claro:** Soportado en toda la interfaz.
- **Almacenamiento sin BD:** Guardar todo el progreso en `localStorage` + botones de **Exportar / Importar `progreso.json`** (para copia de seguridad).
- **Despliegue en servidor (Docker + Makefile):** `Dockerfile` multi-stage (Node 22 + Nginx Alpine), `docker-compose.yml` y `Makefile` donde **todo comando limpia automáticamente primero los archivos temporales de macOS** (`._*`, `.DS_Store`, `.AppleDouble`, `.LSOverride`, `__MACOSX`).

## 4. Arquitectura Multi-Asignatura y Datos en JSON (`src/data/`)
- **Separación total por asignatura y curso:** Cada asignatura vive aislada en `src/data/asignaturas/<id>/` y se registra en `src/data/index.ts` indicando su `curso` (`1` = Primero, `2` = Segundo, ...), sus `modulosActivos` y su propia clave de `localStorage` (`storageKey`, manteniendo `matematicas_discretas_uax_progreso_v1` para Matemáticas Discretas).
- Dentro de `src/data/asignaturas/<id>/`:
  - `index.ts`: Metadatos (`AsignaturaMeta`) y ensamblado del objeto `AsignaturaData`.
  - `temario.json`: Índice de unidades y configuración del examen.
  - `unidades/unidad-X-teoria.json`: Secciones -> bloques (`definicion`, `ejemplo`, `nota`, `tabla`, `leyes`, `diagrama`).
  - `unidades/unidad-X-ejercicios.json`: 100% de ejercicios y apartados (`enunciadoGeneral`, `datosEnunciado` opcional para presentar los datos dados de forma limpia y separada, `enunciado`, `pista`, `solucionPasos`, `tablaSolucion` opcional, `resultadoFinal`, `notaErrata` si aplica, `examenMeta`, y `evaluacion` para el Modo Examen: `booleano`, `numero`, `numeros_multiples`, `conjunto_finito`, `tuplas`, `expresion`, `tabla_verdad`, `propiedades_multiples` o `autoevaluacion`).
  - `pools/unidad-X-pool.json`: Gran pool de preguntas sin límite artificial cubriendo cada definición, símbolo, ejemplo, variante y trampa del temario.
    - Etiquetas obligatorias: `unidadId`, `subtema`, `dificultad` (`"basico"` | `"medio"` | `"trampa"`), `tipo` (`"multiple"` | `"verdadero_falso"` | `"respuesta_corta"`), `explicacion`.
  - `juegos.ts`: Flashcards y tableros de Emparejar específicos de la asignatura.
  - `glosario.json`: Glosario final unificado de todas las unidades cargadas. Cada entrada incluye `id`, `numero` (correlativo según orden de aparición en los apuntes), `unidadId`, `unidadTitulo`, `temaId`, `temaTitulo`, `diapositiva`, `seccionId`, `bloqueId` (enlace directo al punto exacto del Temario), `termino`, `aliases` (formas lingüísticas para detección de citas), `definicion` y `ejemploCorto` (opcional, sólo cuando aporta claridad).

## 5. Módulos y Pedagogía (Sin presión de tiempo por defecto)
1. **Temario:** Navegación lateral por unidades, buscador interno, tarjetas diferenciadas para definiciones/notas/leyes/ejemplos y diagramas SVG.
2. **Ejercicios de Clase (Modo Estudio + Modo Examen):**
   - Filtro por **unidad** (`Todas las unidades` o unidad concreta, indicando siempre a qué unidad pertenece cada ejercicio).
   - **Modo Estudio (Active Recall):** filtros de estado (`Todos`, `Me cuesta`, `Dominados`, `Con errata corregida`), botón `Ver pista`, botón `Mostrar solución paso a paso` y marcadores de estado por apartado.
   - **Modo Examen (sin pistas):** oculta pistas y desgloses resueltos hasta corregir; adapta la entrada a cada tipo de ejercicio (botones Verdadero/Falso o Sí/No, cuadro numérico, selector/escritura de conjuntos finitos sin importar el orden, tuplas ordenadas, tablas de verdad paso a paso y relaciones simbólicas); permite saltar en **dos niveles** (**Saltar apartado** al siguiente subejercicio o **Saltar ejercicio completo** al siguiente ejercicio, sin penalizar el histórico y con opción de practicar los saltados al final); marca el resultado en verde o rojo y despliega siempre la explicación paso a paso.
   - **Presentación limpia de datos del enunciado:** Se conserva siempre el enunciado oficial completo del profesor, pero en todo ejercicio que proporcione datos, asignaciones de verdad ($p = F$, $q = V$, ...), definiciones de conjuntos ($U, A, B, C$), proposiciones verbales o predicados y dominios de discurso, se añade debajo un bloque visual limpio y separado (`datosEnunciado`, en tarjetas compactas o lista alineada) para que se lea de un vistazo tanto en Modo Estudio como en Modo Examen y Simulacro.
   - **Apoyos visuales y de cálculo en Modo Examen (sin spoilers):**
     - En ejercicios basados en diagramas (como diagramas de Venn, árboles, grafos o tablas en futuras unidades), mostrar debajo del enunciado general el **diagrama ya montado a tamaño amplio y rellenado directamente con todos los datos que proporciona el enunciado** (sin poner interrogantes innecesarios; solo dejando marcada con `x` la incógnita si el enunciado la pide explícitamente) acompañado a su derecha de una **leyenda clara con los conjuntos y relaciones dadas**.
     - En ejercicios de **tablas de verdad** (`tabla_verdad`), montar siempre la tabla completa con todas las combinaciones de entrada pre-rellenadas y **una columna interactiva de botones `V`/`F` por cada paso intermedio** (desde las negaciones y paréntesis internos hasta la expresión final), corrigiendo celda por celda en verde o rojo.
     - En ejercicios de **expresiones simbólicas** (`expresion`), mostrar una bandeja visual donde la fórmula se construye mediante **cajitas de símbolos** (en lugar de un campo de texto), con botón de **borrar último** (marcha atrás), botón de **limpiar** (borrador) y posibilidad de quitar cualquier cajita pulsándola.
     - En ejercicios de **propiedades múltiples** (`propiedades_multiples`, como clasificar relaciones binarias por reflexiva/simétrica/antisimétrica/transitiva/orden parcial/orden total/equivalencia), mostrar una cuadrícula de tarjetas limpias con botones `Sí`/`No` por propiedad y corrección individual en verde o rojo.
     - En ejercicios de cálculo numérico (`numero` / `numeros_multiples`), mostrar una **calculadora auxiliar integrada** con soporte aritmético y combinatorio (`xʸ`, `n!`, `nCk`, `nVk`) justo al lado del campo de respuesta (con botón rápido para trasladar el resultado al cuadro de respuesta).
     - En ejercicios de **combinatoria** (Unidad 5, con `clasificacionCombinatoria`), exigir y validar en Modo Examen tanto las **tres preguntas clásicas** (`¿Se usan todos?`, `¿Importa el orden?`, `¿Hay repetición?` con botones `Sí`/`No` corregidos individualmente) como el **resultado numérico**, ofreciendo además un botón desplegable de **Fórmulas oficiales** (permitidas en el examen) y un botón para abrir en modal ampliado el **Árbol de decisiones** (que también encabeza la Unidad 5 en el Temario).
   - **Demostraciones y contraejemplos abiertos:** el alumno lo resuelve en papel, muestra la solución oficial y se autocorrige honestamente (con aviso explícito de la importancia de decir la verdad para el histórico), guardando todo en `localStorage` y `progreso.json`. Además, las demostraciones representativas de cada método se incorporan al juego **Constructor de Demostraciones** para practicar su estructura paso a paso.
   - **Ejercicios o apartados marcados como «NO HACER» (`noHacer: true`) y contenidos «Fuera del examen» (`fueraDeExamen: true`):** los ejercicios «NO HACER» (incluidos ciclos hamiltonianos e isomorfismos en Unidad 6) se mantienen en la lista oficial de Modo Estudio con su numeración y enunciado original claramente señalizados como **«No hacer · No entra en el examen»**, sin pistas, sin solución y sin botones de estado, y quedan excluidos automáticamente del Modo Examen, del Simulacro Oficial y de los totales de progreso. Asimismo, los bloques de teoría y definiciones del glosario que no entran en el examen (como **Isomorfismos** en Unidad 6) se muestran marcados como **«Fuera del examen»** y se excluyen completamente de los bancos de tests, simulacros y juegos.
3. **Juegos (con selector de unidades y SIN cronómetro):**
   - **Flashcards** (definiciones, notaciones, leyes).
   - **Racha V/F** (preguntas rápidas tipo trampa contando racha actual y mejor racha).
   - **Emparejar** (las 8 Leyes de conjuntos ↔ fórmulas; tipos de función ↔ analogías de clase).
   - **Constructor de Demostraciones** (ordenar los pasos lógicos de las demostraciones del Ej. 10).
4. **Tests y Simulacro de Examen:**
   - **Test Personalizado:** Elegir unidades, dificultad, cantidad (`5`, `10`, `20`, `Todas`), modo `Solo preguntas falladas pendientes` y **temporizador opcional (desactivado por defecto)**.
   - **Simulacro Oficial:** 12 preguntas tipo test (repartidas entre unidades activas) + 4 ejercicios prácticos de clase con respuestas ocultas para autocorrección + cronómetro opcional de 120 minutos.
5. **Glosario Unificado y Referencias Cruzadas:**
   - Página única con todas las definiciones oficiales agrupadas por **Unidad**, ordenadas por **Tema** y en el **orden exacto de aparición en los apuntes**, añadiendo un breve ejemplo únicamente cuando resulte útil para aclarar el concepto.
   - Filtros por **Unidad** y por **Tema** (además de búsqueda rápida).
   - **Enlace bidireccional:** cada definición del glosario enlaza directamente al bloque exacto del Temario donde se explica en detalle, y cualquier mención de un término dentro de la aplicación muestra su referencia numerada en superíndice (`[1]`, `[2]`, `[3]`...) que redirige a esa entrada exacta del Glosario (con botón para volver al punto de lectura).
- **Criterio de dominio:** Una pregunta del pool pasa a estado `dominada` al acertarla **2 veces seguidas sin fallar**. El curso se supera al dominar el 100% del pool y el 100% de los ejercicios de clase.
