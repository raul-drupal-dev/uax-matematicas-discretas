import { EvaluacionApartado } from '../types';

export interface RespuestaClasificacionCombinatoria {
  usanTodos?: boolean | null;
  importaOrden?: boolean | null;
  hayRepeticion?: boolean | null;
}

export interface RespuestaExamenUsuario {
  booleano?: boolean | null;
  numero?: string;
  numerosMultiples?: string[];
  conjuntoTexto?: string;
  conjuntoSeleccion?: string[];
  conjuntoVacioMarcado?: boolean;
  tuplasTexto?: string;
  expresionTexto?: string;
  expresionTokens?: string[];
  tablaSeleccion?: Array<Array<boolean | null>>;
  propiedadesSeleccion?: Array<boolean | null>;
  clasificacionCombinatoria?: RespuestaClasificacionCombinatoria;
  notasPapel?: string;
}

export interface ResultadoValidacion {
  correcto: boolean;
  detalle?: string;
  veredictoBooleanoCorrecto?: boolean;
  clasificacionCorrecta?: boolean;
  calculoCorrecto?: boolean;
}

function normalizarBasico(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function normalizarTokenElemento(raw: string): string {
  const limpio = raw.trim();
  const low = normalizarBasico(limpio);
  if (low === 'alpha' || low === 'alfa' || low === '\\alpha') return 'α';
  if (low === 'beta' || low === '\\beta') return 'β';
  return limpio;
}

function esTextoVacioConjunto(raw: string): boolean {
  const t = normalizarBasico(raw).replace(/\s+/g, '');
  return (
    t === '∅' ||
    t === '{}' ||
    t === 'vacio' ||
    t === 'conjuntovacio' ||
    t === 'empty' ||
    t === '\\emptyset' ||
    t === 'ninguno'
  );
}

/**
 * Parsea la entrada del usuario para un conjunto finito (ya sea texto libre o selección de botones)
 * y devuelve un Set de elementos normalizados, o null si no se pudo interpretar (respuesta vacía).
 */
export function parsearConjuntoFinito(
  respuesta: RespuestaExamenUsuario,
  evaluacion: EvaluacionApartado
): Set<string> | null {
  const texto = (respuesta.conjuntoTexto ?? '').trim();

  if (texto.length > 0) {
    if (esTextoVacioConjunto(texto)) {
      return new Set<string>();
    }

    // Comprobar alias simbólicos (ej. A, B, C, U, C', Ā...)
    if (evaluacion.aliasAceptados) {
      const claveExacta = texto.replace(/\s+/g, '');
      for (const [alias, elems] of Object.entries(evaluacion.aliasAceptados)) {
        if (
          alias.toLowerCase() === claveExacta.toLowerCase() ||
          normalizarBasico(alias) === normalizarBasico(claveExacta)
        ) {
          return new Set(elems.map(normalizarTokenElemento));
        }
      }
    }

    // Quitar llaves exteriores si las hay
    const sinLlaves = texto.replace(/^\{+/, '').replace(/\}+$/, '').trim();
    if (sinLlaves.length === 0) {
      return new Set<string>();
    }

    // Separar por comas, punto y coma o espacios
    const tokens = sinLlaves
      .split(/[,;\s]+/)
      .map((t) => normalizarTokenElemento(t))
      .filter((t) => t.length > 0);

    if (tokens.length === 0) return null;
    return new Set(tokens);
  }

  if (respuesta.conjuntoVacioMarcado) {
    return new Set<string>();
  }

  if (respuesta.conjuntoSeleccion && respuesta.conjuntoSeleccion.length > 0) {
    return new Set(respuesta.conjuntoSeleccion.map(normalizarTokenElemento));
  }

  return null;
}

/**
 * Parsea una lista de tuplas ordenadas del tipo:
 * "(1, a), (1, b)" o "{(1,a), (2,b)}" o una tupla por línea.
 */
export function parsearTuplas(raw: string): string[][] | null {
  const texto = raw.trim();
  if (!texto) return null;

  const regex = /\(([^()]+)\)/g;
  const resultado: string[][] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(texto)) !== null) {
    const interior = match[1].trim();
    if (!interior) continue;
    const coords = interior
      .split(',')
      .map((c) => normalizarTokenElemento(c))
      .filter((c) => c.length > 0);
    if (coords.length > 0) {
      resultado.push(coords);
    }
  }

  return resultado.length > 0 ? resultado : null;
}

function normalizarExpresion(raw: string): string {
  return raw
    .trim()
    .replace(/\\overline\{([^}]+)\}/gi, '$1\'')
    .replace(/\\bar\{([^}]+)\}/gi, '$1\'')
    .replace(/\\emptyset/gi, '∅')
    .replace(/\\subseteq/gi, '⊆')
    .replace(/\\supseteq/gi, '⊇')
    .replace(/\\subset/gi, '⊂')
    .replace(/\\leftrightarrow/gi, '↔')
    .replace(/\\rightarrow|\\to/gi, '→')
    .replace(/\\land/gi, '∧')
    .replace(/\\lor/gi, '∨')
    .replace(/\\neg|\\lnot/gi, '¬')
    .replace(/<->|<=>/g, '↔')
    .replace(/->|=>/g, '→')
    .replace(/&&|&|\/\\|\^/g, '∧')
    .replace(/\|\||\||\\\//g, '∨')
    .replace(/[~!]/g, '¬')
    .replace(/ā/gi, 'a\'')
    .replace(/ā/gi, 'a\'')
    .replace(/Ā/g, 'A\'')
    .replace(/Ā/g, 'A\'')
    .replace(/\^c/gi, '\'')
    .replace(/\{\s*\}/g, '∅')
    .replace(/vac[íi]o/gi, '∅')
    .replace(/<=/g, '⊆')
    .replace(/>=/g, '⊇')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function tieneClasificacionCompleta(
  respuesta: RespuestaExamenUsuario | undefined,
  evaluacion?: EvaluacionApartado
): boolean {
  if (!evaluacion?.clasificacionCombinatoria) return true;
  const c = respuesta?.clasificacionCombinatoria;
  if (typeof c?.usanTodos !== 'boolean' || typeof c?.hayRepeticion !== 'boolean') {
    return false;
  }
  // Si se usan todos los elementos, la pregunta de orden se desactiva (siempre son permutaciones)
  if (c.usanTodos === true) return true;
  return typeof c?.importaOrden === 'boolean';
}

export function tieneRespuestaIngresada(
  respuesta: RespuestaExamenUsuario | undefined,
  evaluacion?: EvaluacionApartado
): boolean {
  if (!evaluacion || evaluacion.tipo === 'autoevaluacion') return true;
  if (!respuesta) return false;
  if (!tieneClasificacionCompleta(respuesta, evaluacion)) return false;

  switch (evaluacion.tipo) {
    case 'booleano':
      return typeof respuesta.booleano === 'boolean';
    case 'numero':
      return (respuesta.numero ?? '').trim().length > 0;
    case 'numeros_multiples': {
      const campos = evaluacion.camposNumericos ?? [];
      const vals = respuesta.numerosMultiples ?? [];
      return campos.length > 0 && campos.every((_, idx) => (vals[idx] ?? '').trim().length > 0);
    }
    case 'conjunto_finito':
      return (
        (respuesta.conjuntoTexto ?? '').trim().length > 0 ||
        Boolean(respuesta.conjuntoVacioMarcado) ||
        (respuesta.conjuntoSeleccion?.length ?? 0) > 0
      );
    case 'tuplas':
      return (respuesta.tuplasTexto ?? '').trim().length > 0;
    case 'expresion':
      return (
        (respuesta.expresionTokens?.length ?? 0) > 0 ||
        (respuesta.expresionTexto ?? '').trim().length > 0
      );
    case 'tabla_verdad': {
      const tv = evaluacion.tablaVerdad;
      if (!tv || tv.filasEntrada.length === 0 || tv.columnasPasos.length === 0) return false;
      const sel = respuesta.tablaSeleccion ?? [];
      return tv.filasEntrada.every((_, fIdx) =>
        tv.columnasPasos.every((__, cIdx) => typeof sel[fIdx]?.[cIdx] === 'boolean')
      );
    }
    case 'propiedades_multiples': {
      const props = evaluacion.propiedades ?? [];
      const sel = respuesta.propiedadesSeleccion ?? [];
      return props.length > 0 && props.every((_, idx) => typeof sel[idx] === 'boolean');
    }
    default:
      return true;
  }
}

function combinarConClasificacionCombinatoria(
  base: ResultadoValidacion,
  respuesta: RespuestaExamenUsuario,
  evaluacion: EvaluacionApartado
): ResultadoValidacion {
  const esperada = evaluacion.clasificacionCombinatoria;
  if (!esperada) return base;

  const usr = respuesta.clasificacionCombinatoria ?? {};
  const fallos: string[] = [];

  if (usr.usanTodos !== esperada.usanTodos) {
    fallos.push(`¿Se usan todos? (era ${esperada.usanTodos ? 'Sí' : 'No'})`);
  }
  // Solo evaluamos ¿Importa el orden? cuando aplica (no se usan todos los elementos)
  if (!esperada.usanTodos && usr.usanTodos !== true && usr.importaOrden !== esperada.importaOrden) {
    fallos.push(`¿Importa el orden? (era ${esperada.importaOrden ? 'Sí' : 'No'})`);
  }
  if (usr.hayRepeticion !== esperada.hayRepeticion) {
    fallos.push(`¿Hay repetición? (era ${esperada.hayRepeticion ? 'Sí' : 'No'})`);
  }

  const clasificacionCorrecta = fallos.length === 0;
  const calculoCorrecto = base.correcto;
  const correcto = clasificacionCorrecta && calculoCorrecto;

  let detalle: string;
  if (correcto) {
    detalle = 'Clasificación y resultado numérico exactos.';
  } else if (clasificacionCorrecta && !calculoCorrecto) {
    detalle = `Clasificación correcta, pero revisa el cálculo: ${base.detalle ?? ''}`;
  } else if (!clasificacionCorrecta && calculoCorrecto) {
    detalle = `El resultado numérico es correcto, pero revisa la clasificación: ${fallos.join(', ')}.`;
  } else {
    detalle = `Revisa la clasificación (${fallos.join(', ')}) y el cálculo: ${base.detalle ?? ''}`;
  }

  return {
    ...base,
    correcto,
    detalle,
    clasificacionCorrecta,
    calculoCorrecto,
  };
}

export function validarRespuestaApartado(
  respuesta: RespuestaExamenUsuario,
  evaluacion: EvaluacionApartado
): ResultadoValidacion {
  const resultadoBase = validarRespuestaBase(respuesta, evaluacion);
  return combinarConClasificacionCombinatoria(resultadoBase, respuesta, evaluacion);
}

function validarRespuestaBase(
  respuesta: RespuestaExamenUsuario,
  evaluacion: EvaluacionApartado
): ResultadoValidacion {
  switch (evaluacion.tipo) {
    case 'booleano': {
      const correcto = respuesta.booleano === evaluacion.respuestaBooleana;
      const esperada = evaluacion.respuestaBooleana
        ? evaluacion.etiquetaTrue ?? 'Verdadero'
        : evaluacion.etiquetaFalse ?? 'Falso';
      return {
        correcto,
        detalle: correcto
          ? 'Respuesta correcta.'
          : `La respuesta correcta era «${esperada}».`,
      };
    }

    case 'numero': {
      const limpio = (respuesta.numero ?? '').replace(/\s+/g, '').replace(',', '.');
      const num = Number(limpio);
      const correcto = limpio.length > 0 && !Number.isNaN(num) && num === evaluacion.respuestaNumero;
      return {
        correcto,
        detalle: correcto
          ? 'Cálculo exacto.'
          : `Tu respuesta (${limpio || 'vacía'}) no coincide con ${evaluacion.respuestaNumero}${
              evaluacion.unidadTexto ? ` ${evaluacion.unidadTexto}` : ''
            }.`,
      };
    }

    case 'numeros_multiples': {
      const campos = evaluacion.camposNumericos ?? [];
      const vals = respuesta.numerosMultiples ?? [];
      let todosBien = true;
      const errores: string[] = [];

      campos.forEach((campo, idx) => {
        const limpio = (vals[idx] ?? '').replace(/\s+/g, '').replace(',', '.');
        const num = Number(limpio);
        if (limpio.length === 0 || Number.isNaN(num) || num !== campo.valorCorrecto) {
          todosBien = false;
          errores.push(`campo ${idx + 1}: esperado ${campo.valorCorrecto}`);
        }
      });

      return {
        correcto: todosBien,
        detalle: todosBien
          ? 'Todos los valores calculados son correctos.'
          : `Revisa los valores (${errores.join('; ')}).`,
      };
    }

    case 'conjunto_finito': {
      const esperado = new Set((evaluacion.elementosCorrectos ?? []).map(normalizarTokenElemento));
      const obtenido = parsearConjuntoFinito(respuesta, evaluacion);

      if (!obtenido) {
        return {
          correcto: false,
          detalle: 'No se ha introducido ningún conjunto (usa los elementos o marca ∅).',
        };
      }

      const faltan = [...esperado].filter((el) => !obtenido.has(el));
      const sobran = [...obtenido].filter((el) => !esperado.has(el));
      const correcto = faltan.length === 0 && sobran.length === 0;

      if (correcto) {
        return { correcto: true, detalle: 'Conjunto exacto (sin importar el orden).' };
      }

      const partes: string[] = [];
      if (faltan.length > 0) partes.push(`faltan: {${faltan.join(', ')}}`);
      if (sobran.length > 0) partes.push(`sobran: {${sobran.join(', ')}}`);
      return {
        correcto: false,
        detalle: `El conjunto no coincide (${partes.join(' · ')}).`,
      };
    }

    case 'tuplas': {
      const esperadas = evaluacion.tuplasCorrectas ?? [];
      const obtenidas = parsearTuplas(respuesta.tuplasTexto ?? '');

      if (!obtenidas) {
        return {
          correcto: false,
          detalle: 'Escribe las tuplas entre paréntesis, por ejemplo: (1, a), (1, b).',
        };
      }

      const claveTupla = (t: string[]) => `(${t.join(', ')})`;
      const setEsperado = new Set(esperadas.map(claveTupla));
      const setObtenido = new Set(obtenidas.map(claveTupla));

      const faltan = [...setEsperado].filter((t) => !setObtenido.has(t));
      const sobran = [...setObtenido].filter((t) => !setEsperado.has(t));
      const correcto = faltan.length === 0 && sobran.length === 0;

      if (correcto) {
        return {
          correcto: true,
          detalle: `Todas las ${setEsperado.size} tuplas ordenadas son correctas.`,
        };
      }

      const partes: string[] = [];
      if (faltan.length > 0) {
        partes.push(
          `faltan ${faltan.length}: ${faltan.slice(0, 4).join(', ')}${faltan.length > 4 ? '…' : ''}`
        );
      }
      if (sobran.length > 0) {
        partes.push(
          `sobran o tienen orden incorrecto ${sobran.length}: ${sobran.slice(0, 4).join(', ')}${
            sobran.length > 4 ? '…' : ''
          }`
        );
      }
      return {
        correcto: false,
        detalle: `Revisa las tuplas (${partes.join(' · ')}).`,
      };
    }

    case 'expresion': {
      const rawExpresion =
        respuesta.expresionTokens && respuesta.expresionTokens.length > 0
          ? respuesta.expresionTokens.join('')
          : respuesta.expresionTexto ?? '';
      const normUsuario = normalizarExpresion(rawExpresion);
      const aceptadas = (evaluacion.expresionesAceptadas ?? []).map(normalizarExpresion);
      const correcto = normUsuario.length > 0 && aceptadas.includes(normUsuario);
      return {
        correcto,
        detalle: correcto
          ? 'Expresión simbólica correcta.'
          : 'La expresión introducida no coincide con la solución esperada.',
      };
    }

    case 'tabla_verdad': {
      const tv = evaluacion.tablaVerdad;
      if (!tv || tv.columnasPasos.length === 0) {
        return { correcto: false, detalle: 'Tabla de verdad no configurada.' };
      }
      const sel = respuesta.tablaSeleccion ?? [];
      let totalCeldas = 0;
      let celdasErroneas = 0;
      const filasConError = new Set<number>();

      tv.filasEntrada.forEach((_, fIdx) => {
        tv.columnasPasos.forEach((col, cIdx) => {
          totalCeldas += 1;
          if (sel[fIdx]?.[cIdx] !== col.valoresCorrectos[fIdx]) {
            celdasErroneas += 1;
            filasConError.add(fIdx + 1);
          }
        });
      });

      const correcto = celdasErroneas === 0;
      const listaFilas = [...filasConError].sort((a, b) => a - b);
      return {
        correcto,
        detalle: correcto
          ? `Tabla de verdad completa y exacta (${totalCeldas}/${totalCeldas} celdas correctas paso a paso).`
          : `Hay ${celdasErroneas} ${celdasErroneas === 1 ? 'celda incorrecta' : 'celdas incorrectas'} (en ${
              listaFilas.length === 1 ? 'la fila' : 'las filas'
            } ${listaFilas.join(', ')}). Revisa las celdas marcadas en rojo.`,
      };
    }

    case 'propiedades_multiples': {
      const props = evaluacion.propiedades ?? [];
      const sel = respuesta.propiedadesSeleccion ?? [];
      const falladas: string[] = [];

      props.forEach((prop, idx) => {
        if (sel[idx] !== prop.valorCorrecto) {
          falladas.push(`${prop.etiqueta} (era ${prop.valorCorrecto ? 'Sí' : 'No'})`);
        }
      });

      const correcto = props.length > 0 && falladas.length === 0;
      return {
        correcto,
        detalle: correcto
          ? `Todas las ${props.length} propiedades son correctas.`
          : `Revisa: ${falladas.join(', ')}.`,
      };
    }

    case 'autoevaluacion': {
      const tieneVF = typeof evaluacion.respuestaBooleana === 'boolean';
      const veredictoBooleanoCorrecto =
        tieneVF && typeof respuesta.booleano === 'boolean'
          ? respuesta.booleano === evaluacion.respuestaBooleana
          : undefined;
      return {
        correcto: false,
        veredictoBooleanoCorrecto,
      };
    }
  }
}
