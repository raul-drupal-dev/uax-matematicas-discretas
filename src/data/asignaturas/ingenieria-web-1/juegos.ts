import { FlashcardItem, JuegosAsignaturaData, TableroEmparejar } from '../../../types';

const FLASHCARDS_U1: FlashcardItem[] = [
  {
    id: 'iw-fc-u1-1',
    unidadId: 'unidad-1',
    categoria: 'Fundamentos',
    frente: '¿Qué es la **Ingeniería Web** y cuál es su finalidad principal?',
    reverso:
      'Disciplina que aplica principios y metodologías sistemáticas de la ingeniería del software al diseño, desarrollo, despliegue y mantenimiento de aplicaciones web de calidad, fiables y mantenibles.',
  },
  {
    id: 'iw-fc-u1-2',
    unidadId: 'unidad-1',
    categoria: 'Accesibilidad',
    frente: '¿Cuáles son los **cuatro principios de accesibilidad WCAG**?',
    reverso:
      '1. **Perceptible**\n2. **Operable**\n3. **Comprensible**\n4. **Robusto**',
  },
  {
    id: 'iw-fc-u1-3',
    unidadId: 'unidad-1',
    categoria: 'Evolución Web',
    frente: 'Diferencia esencial entre **Web 1.0**, **Web 2.0** y **Web 3.0**',
    reverso:
      '- **Web 1.0 (1990–2000):** páginas estáticas de solo lectura con HTML básico.\n- **Web 2.0 (2000–2010):** web social, interactiva y participativa (AJAX, blogs, redes sociales, APIs).\n- **Web 3.0 (2010–hoy):** web semántica, inteligente y descentralizada (IA, datos enlazados, blockchain).',
  },
  {
    id: 'iw-fc-u1-4',
    unidadId: 'unidad-1',
    categoria: 'Arquitecturas',
    frente: 'Diferencia entre arquitectura **monolítica**, **microservicios** y **serverless**',
    reverso:
      '- **Monolítica:** todo el código en una única unidad ejecutable (sencilla al inicio).\n- **Microservicios:** servicios independientes desplegables y escalables por separado.\n- **Serverless:** funciones ejecutadas bajo demanda ante eventos en infraestructura administrada por un proveedor.',
  },
  {
    id: 'iw-fc-u1-5',
    unidadId: 'unidad-1',
    categoria: 'Escalabilidad',
    frente: '¿Qué diferencia el **escalado horizontal** del **escalado vertical**?',
    reverso:
      '- **Horizontal:** añadir más servidores o instancias para repartir la carga.\n- **Vertical:** ampliar los recursos (CPU, RAM) de un servidor existente.',
  },
  {
    id: 'iw-fc-u1-6',
    unidadId: 'unidad-1',
    categoria: 'Protocolos',
    frente: '¿Qué diferencia a **POP3** de **IMAP** en la recepción de correo electrónico?',
    reverso:
      '- **POP3:** descarga los correos y normalmente los elimina del servidor.\n- **IMAP:** mantiene los correos sincronizados en el servidor para acceder desde múltiples dispositivos.',
  },
  {
    id: 'iw-fc-u1-7',
    unidadId: 'unidad-1',
    categoria: 'Tendencias',
    frente: '¿Qué significan las siglas **JAM** en **JAMstack**?',
    reverso: '**J**avaScript, **A**PIs y **M**arkup (contenido pregenerado servido mediante CDN).',
  },
];

const FLASHCARDS_U2: FlashcardItem[] = [
  {
    id: 'iw-fc-u2-1',
    unidadId: 'unidad-2',
    categoria: 'Entornos',
    frente: '¿Qué es **Node.js** y qué motor JavaScript utiliza?',
    reverso:
      'Es un entorno de ejecución que permite ejecutar JavaScript **fuera del navegador** (por ejemplo, en el servidor) utilizando el motor **V8** y un modelo de E/S no bloqueante.',
  },
  {
    id: 'iw-fc-u2-2',
    unidadId: 'unidad-2',
    categoria: 'Almacenamiento navegador',
    frente: 'Diferencia entre `Local Storage`, `IndexedDB` y `Cache Storage`',
    reverso:
      '- **`Local Storage`:** pares clave-valor persistentes para preferencias simples.\n- **`IndexedDB`:** almacenamiento local estructurado de registros complejos.\n- **`Cache Storage`:** conserva solicitudes y respuestas HTTP para uso offline.',
  },
  {
    id: 'iw-fc-u2-3',
    unidadId: 'unidad-2',
    categoria: 'HTML semántico',
    frente: '¿Qué función cumplen `<main>`, `<nav>` y `<article>` en HTML?',
    reverso:
      '- **`<main>`:** contenido principal único de la página.\n- **`<nav>`:** región principal de enlaces de navegación.\n- **`<article>`:** contenido autónomo e independiente (como una noticia o entrada).',
  },
  {
    id: 'iw-fc-u2-4',
    unidadId: 'unidad-2',
    categoria: 'Formularios HTML',
    frente: '¿Cifra la contraseña `input type="password"`? ¿Por qué no basta la validación en cliente?',
    reverso:
      '- `type="password"` solo **oculta visualmente** los caracteres, no los cifra (el cifrado en tránsito corresponde a HTTPS).\n- La validación HTML del cliente **no sustituye a la del servidor** porque las peticiones pueden manipularse o saltarse el navegador.',
  },
  {
    id: 'iw-fc-u2-5',
    unidadId: 'unidad-2',
    categoria: 'CSS Selectores',
    frente: 'Jerarquía simplificada de **especificidad CSS** (de menor a mayor)',
    reverso:
      '1. Selector universal (`*`)\n2. Selector de tipo (`p`, `div`)\n3. Selector de clase (`.destacado`)\n4. Selector de ID (`#encabezado`)',
  },
  {
    id: 'iw-fc-u2-6',
    unidadId: 'unidad-2',
    categoria: 'Box Model',
    frente: '¿Qué diferencia a `padding` de `margin` y qué hace `box-sizing: border-box`?',
    reverso:
      '- **`padding`:** espacio interior entre el contenido y el borde.\n- **`margin`:** espacio exterior alrededor del borde.\n- **`box-sizing: border-box`:** incluye `padding` y `border` dentro del ancho (`width`) declarado.',
  },
];

const FLASHCARDS_U3: FlashcardItem[] = [
  {
    id: 'iw-fc-u3-1',
    unidadId: 'unidad-3',
    categoria: 'Variables y ámbito',
    frente: '¿Qué diferencia hay entre reasignar una `const` y mutar un array declarado con `const`?',
    reverso:
      '- Reasignar la referencia (`const n = 4; n = 5;`) lanza un **`TypeError`**.\n- Mutar el contenido de un objeto o array (`const a = [1, 2]; a.push(3);`) **sí está permitido** porque la referencia no cambia.',
  },
  {
    id: 'iw-fc-u3-2',
    unidadId: 'unidad-3',
    categoria: 'Bucles JS',
    frente: 'Diferencia entre `for-of` y `for-in` en JavaScript',
    reverso:
      '- **`for-of`:** recorre los **valores** de un iterable (como un array).\n- **`for-in`:** recorre las **claves** de las propiedades enumerables de un objeto.',
  },
  {
    id: 'iw-fc-u3-3',
    unidadId: 'unidad-3',
    categoria: 'Funciones flecha',
    frente: '¿Qué limitación importante tienen las **funciones flecha** (`=>`)?',
    reverso:
      'No pueden utilizarse como **constructores con `new`** (y además no enlazan su propio `this`).',
    ejemplo: '`const sumar = (a, b) => a + b;`',
  },
  {
    id: 'iw-fc-u3-4',
    unidadId: 'unidad-3',
    categoria: 'Promesas',
    frente: 'Estados posibles de una **Promise** y cómo se gestiona su rechazo',
    reverso:
      '- Estados: `pending` (inicial, antes de resolverse), `fulfilled` (cumplida) y `rejected` (rechazada).\n- El rechazo en una cadena se gestiona con `.catch()`.',
  },
  {
    id: 'iw-fc-u3-5',
    unidadId: 'unidad-3',
    categoria: 'DOM',
    frente: 'Diferencia entre `querySelector()`, `querySelectorAll()` y `textContent`',
    reverso:
      '- **`querySelector()`:** devuelve el **primer** elemento que coincide con el selector CSS.\n- **`querySelectorAll()`:** devuelve **todos** los elementos coincidentes.\n- **`textContent`:** cambia el texto plano de un elemento **sin** interpretarlo como HTML.',
  },
];

const FLASHCARDS_U4: FlashcardItem[] = [
  {
    id: 'iw-fc-u4-1',
    unidadId: 'unidad-4',
    categoria: 'Bases de datos',
    frente: 'Diferencia entre modelo **Relacional (SQL)** y **NoSQL**',
    reverso:
      '- **Relacional (MySQL, PostgreSQL, SQLite):** tablas con filas, columnas y relaciones mediante claves; ideal para transacciones empresariales complejas con estructura definida.\n- **NoSQL (MongoDB, etc.):** esquemas flexibles (documentos, clave-valor, grafos). La elección depende de los datos y requisitos del proyecto.',
  },
  {
    id: 'iw-fc-u4-2',
    unidadId: 'unidad-4',
    categoria: 'Consultas SQL',
    frente: '¿Cuál es el **orden correcto de escritura** de una consulta `SELECT` completa?',
    reverso: '`SELECT` → `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `ORDER BY`',
    ejemplo: '`WHERE` filtra filas individuales; `HAVING` filtra grupos (por ejemplo con `COUNT(*)`).',
  },
  {
    id: 'iw-fc-u4-3',
    unidadId: 'unidad-4',
    categoria: 'DML vs DDL',
    frente: '¿Qué diferencia existe entre `DELETE FROM` y `DROP TABLE`?',
    reverso:
      '- **`DELETE FROM`:** elimina filas (datos), manteniendo la estructura de la tabla.\n- **`DROP TABLE`:** elimina tanto los datos como la **estructura completa** de la tabla.',
    ejemplo: 'Antes de ejecutar un `DELETE` condicionado, conviene comprobar con un `SELECT` usando el mismo `WHERE`.',
  },
  {
    id: 'iw-fc-u4-4',
    unidadId: 'unidad-4',
    categoria: 'Seguridad BD',
    frente: '¿Qué es el principio de **mínimo privilegio** y qué instrucción SQL concede permisos?',
    reverso:
      '- **Mínimo privilegio:** otorgar a la aplicación únicamente los permisos estrictamente necesarios (evitando conectarse como administrador).\n- Instrucción SQL para conceder permisos: `GRANT`.',
  },
];

const FLASHCARDS_U5: FlashcardItem[] = [
  {
    id: 'iw-fc-u5-1',
    unidadId: 'unidad-5',
    categoria: 'Sintaxis PHP',
    frente: 'Reglas básicas de PHP: variables, constantes, concatenación y comparación estricta',
    reverso:
      '- Variables comienzan con `$` (ej. `$nota`).\n- Constantes se definen con `define()`.\n- Concatenación de cadenas: operador `.`.\n- Comparación de valor **y tipo**: `===`.',
  },
  {
    id: 'iw-fc-u5-2',
    unidadId: 'unidad-5',
    categoria: 'Control e inclusión PHP',
    frente: '¿Qué diferencia hay entre `include` y `require` en PHP?',
    reverso:
      '- **`require`:** produce un error fatal y detiene la ejecución si falta el archivo incluido.\n- **`include`:** emite una advertencia pero permite continuar el script.',
  },
  {
    id: 'iw-fc-u5-3',
    unidadId: 'unidad-5',
    categoria: 'Arrays PHP',
    frente: '¿Qué bucle recorre directamente claves y valores de un array asociativo en PHP?',
    reverso: 'El bucle `foreach` (`foreach ($arr as $clave => $valor)`).',
    ejemplo: 'Si `$notas = [7, 8.5, 9]`, los índices empiezan en `0`, así que `$notas[1]` devuelve `8.5`.',
  },
  {
    id: 'iw-fc-u5-4',
    unidadId: 'unidad-5',
    categoria: 'Superglobales PHP',
    frente: '¿Qué recoge cada superglobal PHP: `$_GET`, `$_POST`, `$_FILES` y `$_SESSION`?',
    reverso:
      '- **`$_GET`:** parámetros enviados en la URL (query string, ej. `producto.php?id=5`).\n- **`$_POST`:** datos enviados en el cuerpo de una petición HTTP `POST`.\n- **`$_FILES`:** archivos subidos mediante formularios.\n- **`$_SESSION`:** datos persistentes de sesión del usuario entre peticiones.',
  },
];

const FLASHCARDS_U6: FlashcardItem[] = [
  {
    id: 'iw-fc-u6-1',
    unidadId: 'unidad-6',
    categoria: 'CSS Grid y Bootstrap',
    frente: 'En `grid-template-columns: 1fr 2fr 1fr`, ¿qué proporción ocupa la columna central? ¿Y cuántas columnas tiene Bootstrap?',
    reverso:
      '- La suma total es `1 + 2 + 1 = 4fr`, por lo que `2fr` equivale al **50 %**.\n- La rejilla estándar de Bootstrap tiene **12 columnas** (`col-12 col-md-4` = ancho completo en móvil y 4 columnas desde `md`).',
  },
  {
    id: 'iw-fc-u6-2',
    unidadId: 'unidad-6',
    categoria: 'Diseño responsivo',
    frente: 'Etiqueta `viewport` y regla CSS para imágenes fluidas sin deformación',
    reverso:
      '- Meta viewport: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`\n- Imágenes responsivas: `max-width: 100%; height: auto;`',
    ejemplo: 'Con un viewport de `1000 px`, `4vw` equivale a `40 px` (4 % del ancho).',
  },
  {
    id: 'iw-fc-u6-3',
    unidadId: 'unidad-6',
    categoria: 'Mobile First',
    frente: '¿Qué es la estrategia **Mobile First** y cuándo aplica `@media screen and (max-width: 768px)`?',
    reverso:
      '- **Mobile First:** diseñar primero para pantallas móviles y escalar progresivamente hacia pantallas mayores (usualmente con `min-width`).\n- `@media screen and (max-width: 768px)` se aplica en pantalla cuando el viewport mide **hasta 768 px**.',
  },
  {
    id: 'iw-fc-u6-4',
    unidadId: 'unidad-6',
    categoria: 'XML y JSON',
    frente: 'Diferencia entre `JSON.parse()` y `JSON.stringify()`, y requisito esencial de un **XML bien formado**',
    reverso:
      '- **`JSON.parse()`:** convierte una cadena JSON válida en un valor/objeto JavaScript.\n- **`JSON.stringify()`:** convierte un valor JavaScript en cadena JSON.\n- **XML bien formado:** debe tener un **único elemento raíz**, etiquetas correctamente cerradas y anidadas.',
  },
];

const TABLEROS_EMPAREJAR: TableroEmparejar[] = [
  {
    id: 'iw-emp-u1-protocolos',
    unidadId: 'unidad-1',
    label: 'U1 · Protocolos y Arquitecturas',
    pares: [
      { id: 'p1', izquierda: '`HTTPS`', derecha: 'Protege la comunicación HTTP mediante cifrado TLS' },
      { id: 'p2', izquierda: '`DNS`', derecha: 'Traduce nombres de dominio en direcciones IP' },
      { id: 'p3', izquierda: '`SMTP`', derecha: 'Protocolo utilizado para el envío de correos electrónicos' },
      { id: 'p4', izquierda: '`IMAP`', derecha: 'Mantiene los correos sincronizados en el servidor' },
      { id: 'p5', izquierda: '`WebSockets`', derecha: 'Comunicación bidireccional en tiempo real cliente-servidor' },
      { id: 'p6', izquierda: '`PATCH` (REST)', derecha: 'Actualiza parcialmente un recurso existente' },
      { id: 'p7', izquierda: 'Serverless', derecha: 'Ejecuta funciones ante eventos sin gestionar servidores' },
      { id: 'p8', izquierda: 'Microservicios', derecha: 'Despliegue y escalado independiente por servicio' },
    ],
  },
  {
    id: 'iw-emp-u2-html-css',
    unidadId: 'unidad-2',
    label: 'U2 · HTML y CSS',
    pares: [
      { id: 'p1', izquierda: '`<fieldset>`', derecha: 'Agrupa campos relacionados en un formulario' },
      { id: 'p2', izquierda: '`required`', derecha: 'Atributo HTML que marca un campo como obligatorio' },
      { id: 'p3', izquierda: '`<thead>`', derecha: 'Agrupa las filas de encabezado de una tabla' },
      { id: 'p4', izquierda: '`.destacado`', derecha: 'Selector CSS que identifica una clase' },
      { id: 'p5', izquierda: '`#encabezado`', derecha: 'Selector CSS que identifica un ID único' },
      { id: 'p6', izquierda: '`div > p`', derecha: 'Selecciona párrafos hijos directos de un `div`' },
      { id: 'p7', izquierda: '`padding`', derecha: 'Espacio interior entre el contenido y el borde' },
      { id: 'p8', izquierda: '`box-sizing: border-box`', derecha: 'Incluye padding y borde dentro del ancho declarado' },
    ],
  },
  {
    id: 'iw-emp-u3-js-dom',
    unidadId: 'unidad-3',
    label: 'U3 · JavaScript y DOM',
    pares: [
      { id: 'p1', izquierda: '`for-of`', derecha: 'Recorre los valores de los elementos de un array' },
      { id: 'p2', izquierda: '`for-in`', derecha: 'Recorre las claves enumerables de un objeto' },
      { id: 'p3', izquierda: '`do-while`', derecha: 'Ejecuta el cuerpo del bucle al menos una vez' },
      { id: 'p4', izquierda: '`pending`', derecha: 'Estado inicial de una promesa antes de resolverse' },
      { id: 'p5', izquierda: '`.catch()`', derecha: 'Gestiona el rechazo de una promesa en cadena' },
      { id: 'p6', izquierda: '`querySelector()`', derecha: 'Devuelve el primer elemento que cumple un selector CSS' },
      { id: 'p7', izquierda: '`querySelectorAll()`', derecha: 'Devuelve todos los elementos coincidentes con el selector' },
      { id: 'p8', izquierda: '`textContent`', derecha: 'Asigna texto plano sin interpretarlo como HTML' },
    ],
  },
  {
    id: 'iw-emp-u4-sql',
    unidadId: 'unidad-4',
    label: 'U4 · Cláusulas SQL',
    pares: [
      { id: 'p1', izquierda: '`FROM`', derecha: 'Selecciona la tabla de origen de la consulta' },
      { id: 'p2', izquierda: '`HAVING`', derecha: 'Filtra grupos según funciones de agregación como `COUNT(*)`' },
      { id: 'p3', izquierda: '`ORDER BY edad DESC`', derecha: 'Ordena los registros de mayor a menor edad' },
      { id: 'p4', izquierda: '`INSERT INTO`', derecha: 'Añade una nueva fila a una tabla existente' },
      { id: 'p5', izquierda: '`ALTER TABLE`', derecha: 'Modifica la estructura añadiendo o alterando columnas' },
      { id: 'p6', izquierda: '`DROP TABLE`', derecha: 'Elimina los datos y la estructura completa de la tabla' },
      { id: 'p7', izquierda: '`GRANT`', derecha: 'Concede permisos específicos a un usuario' },
      { id: 'p8', izquierda: '`COUNT(DISTINCT col)`', derecha: 'Cuenta cuántos valores diferentes existen en una columna' },
    ],
  },
  {
    id: 'iw-emp-u5-php',
    unidadId: 'unidad-5',
    label: 'U5 · Fundamentos PHP',
    pares: [
      { id: 'p1', izquierda: '`$`', derecha: 'Símbolo inicial obligatorio de toda variable en PHP' },
      { id: 'p2', izquierda: '`define()`', derecha: 'Función utilizada para definir una constante' },
      { id: 'p3', izquierda: '`.`', derecha: 'Operador que concatena cadenas de texto en PHP' },
      { id: 'p4', izquierda: '`===`', derecha: 'Compara tanto el valor como el tipo de dato' },
      { id: 'p5', izquierda: '`foreach`', derecha: 'Recorre claves y valores de un array asociativo' },
      { id: 'p6', izquierda: '`require`', derecha: 'Detiene la ejecución si falta el archivo incluido' },
      { id: 'p7', izquierda: '`$_GET`', derecha: 'Recoge parámetros enviados en la URL (`?id=5`)' },
      { id: 'p8', izquierda: '`$_SESSION`', derecha: 'Almacena datos persistentes de sesión del usuario' },
    ],
  },
  {
    id: 'iw-emp-u6-resp-datos',
    unidadId: 'unidad-6',
    label: 'U6 · Responsivo, XML y JSON',
    pares: [
      { id: 'p1', izquierda: '`display: grid`', derecha: 'Activa el modelo CSS Grid en un contenedor' },
      { id: 'p2', izquierda: '`col-12 col-md-4`', derecha: 'Ancho completo en móvil y 4 de 12 columnas desde `md`' },
      { id: 'p3', izquierda: '`Mobile First`', derecha: 'Estrategia de diseñar primero para dispositivos móviles' },
      { id: 'p4', izquierda: '`max-width: 100%; height: auto;`', derecha: 'Escala imágenes sin deformarlas en pantallas pequeñas' },
      { id: 'p5', izquierda: '`JSON.parse()`', derecha: 'Convierte una cadena JSON en valor JavaScript' },
      { id: 'p6', izquierda: '`JSON.stringify()`', derecha: 'Convierte un valor JavaScript en cadena JSON' },
      { id: 'p7', izquierda: 'XML bien formado', derecha: 'Requiere un único elemento raíz y etiquetas cerradas' },
      { id: 'p8', izquierda: 'AJAX', derecha: 'Permite actualizar partes de la página sin recargarla' },
    ],
  },
];

export const JUEGOS_INGENIERIA_WEB_1: JuegosAsignaturaData = {
  flashcards: [
    ...FLASHCARDS_U1,
    ...FLASHCARDS_U2,
    ...FLASHCARDS_U3,
    ...FLASHCARDS_U4,
    ...FLASHCARDS_U5,
    ...FLASHCARDS_U6,
  ],
  tablerosEmparejar: TABLEROS_EMPAREJAR,
};
