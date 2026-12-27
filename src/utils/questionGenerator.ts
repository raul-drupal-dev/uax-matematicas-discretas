import { PreguntaPool } from '../types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  const m = Math.min(k, n - k);
  for (let i = 1; i <= m; i++) {
    r = (r * (n - i + 1)) / i;
  }
  return Math.round(r);
}

function perm(n: number, k: number): number {
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
}

function formatSet(nums: number[]): string {
  if (nums.length === 0) return '\\emptyset';
  return `\\{${nums.join(', ')}\\}`;
}

function makeId(unidadId: string): string {
  return `gen-${unidadId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// ============================================================
// UNIDAD 1: TEORÍA DE CONJUNTOS
// ============================================================
function generarPreguntaU1(): PreguntaPool {
  const tipoGen = randInt(0, 5);

  if (tipoGen === 0) {
    // Operaciones de conjuntos (unión, intersección, diferencia)
    const uMax = 8;
    const universo = Array.from({ length: uMax }, (_, i) => i + 1);
    const A = shuffle(universo).slice(0, randInt(3, 5)).sort((a, b) => a - b);
    const B = shuffle(universo).slice(0, randInt(3, 5)).sort((a, b) => a - b);
    const setA = new Set(A);
    const setB = new Set(B);

    const diffAB = A.filter((x) => !setB.has(x));
    const diffBA = B.filter((x) => !setA.has(x));
    const inter = A.filter((x) => setB.has(x));
    const union = Array.from(new Set([...A, ...B])).sort((a, b) => a - b);

    const opCorrecta = `$${formatSet(diffAB)}$`;
    const distr1 = `$${formatSet(diffBA)}$`;
    const distr2 = `$${formatSet(inter)}$`;
    const distr3 = `$${formatSet(union)}$`;

    // Asegurar 4 opciones distintas
    const todas = [opCorrecta, distr1, distr2, distr3];
    if (new Set(todas).size === 4) {
      return {
        id: makeId('unidad-1'),
        unidadId: 'unidad-1',
        subtema: 'Operaciones con conjuntos',
        dificultad: 'medio',
        tipo: 'multiple',
        enunciado: `Sean $A = ${formatSet(A)}$ y $B = ${formatSet(B)}$. ¿Cuál es el resultado de la diferencia $A - B$?`,
        opciones: shuffle(todas),
        respuestaCorrecta: opCorrecta,
        explicacion: `La diferencia $A - B$ contiene los elementos que pertenecen a $A$ y no pertenecen a $B$: $${formatSet(diffAB)}$.`,
        explicacionesOpciones: {
          [distr1]: `Corresponde a la diferencia inversa $B - A$ (elementos de $B$ que no están en $A$).`,
          [distr2]: `Corresponde a la intersección $A \\cap B$ (los elementos que precisamente se eliminan al restar $B$).`,
          [distr3]: `Corresponde a la unión $A \\cup B$, no a la diferencia $A - B$.`,
        },
        generada: true,
      };
    }
  }

  if (tipoGen === 1) {
    // Conjunto potencia |P(A)|
    const n = randInt(3, 7);
    const elementos = Array.from({ length: n }, (_, i) => i + 1);
    const res = Math.pow(2, n);
    return {
      id: makeId('unidad-1'),
      unidadId: 'unidad-1',
      subtema: 'Conjunto potencia',
      dificultad: 'basico',
      tipo: 'respuesta_corta',
      enunciado: `Si $A = ${formatSet(elementos)}$, ¿cuántos elementos tiene su conjunto potencia $\\mathcal{P}(A)$? (Escribe sólo el número)`,
      respuestaCorrecta: String(res),
      respuestasAceptadas: [String(res), `2^${n}`],
      explicacion: `Como $|A| = ${n}$, la cardinalidad del conjunto potencia es $|\\mathcal{P}(A)| = 2^{${n}} = ${res}$.`,
      generada: true,
    };
  }

  if (tipoGen === 2) {
    // Inclusión-exclusión de 2 conjuntos
    const a = randInt(18, 45);
    const b = randInt(16, 40);
    const inter = randInt(4, Math.min(a, b) - 3);
    const union = a + b - inter;
    return {
      id: makeId('unidad-1'),
      unidadId: 'unidad-1',
      subtema: 'Inclusión-Exclusión y Venn',
      dificultad: 'medio',
      tipo: 'respuesta_corta',
      enunciado: `Si $|A| = ${a}$, $|B| = ${b}$ y $|A \\cap B| = ${inter}$, ¿cuál es el valor de $|A \\cup B|$? (Escribe sólo el número)`,
      respuestaCorrecta: String(union),
      respuestasAceptadas: [String(union)],
      explicacion: `Por el Principio de Inclusión-Exclusión: $|A \\cup B| = |A| + |B| - |A \\cap B| = ${a} + ${b} - ${inter} = ${union}$.`,
      generada: true,
    };
  }

  if (tipoGen === 3) {
    // Producto cartesiano
    const m = randInt(2, 6);
    const n = randInt(2, 6);
    const p = randInt(2, 4);
    const total = m * n * p;
    return {
      id: makeId('unidad-1'),
      unidadId: 'unidad-1',
      subtema: 'Producto cartesiano',
      dificultad: 'basico',
      tipo: 'respuesta_corta',
      enunciado: `Dados tres conjuntos finitos con $|A| = ${m}$, $|B| = ${n}$ y $|C| = ${p}$, ¿cuántas ternas ordenadas tiene el producto cartesiano $A \\times B \\times C$?`,
      respuestaCorrecta: String(total),
      respuestasAceptadas: [String(total)],
      explicacion: `La cardinalidad del producto cartesiano es el producto de las cardinalidades: $|A \\times B \\times C| = ${m} \\times ${n} \\times ${p} = ${total}$.`,
      generada: true,
    };
  }

  if (tipoGen === 4) {
    // Pertenencia vs inclusión
    const x = randInt(1, 9);
    const y = x + randInt(1, 4);
    const casos = [
      {
        enunciado: `Dado $A = \\{${x}, \\{${y}\\}\\}$, ¿cuál de las siguientes afirmaciones es **verdadera**?`,
        correcta: `$\\{${y}\\} \\in A$`,
        exp: `El elemento $\\{${y}\\}$ aparece directamente listado dentro de $A$, por lo que $\\{${y}\\} \\in A$.`,
        errores: {
          [`$${y} \\in A$`]: `$${y}$ no es elemento directo de $A$; el segundo elemento de $A$ es el conjunto $\\{${y}\\}$, no el número $${y}$.`,
          [`$\\{${y}\\} \\subseteq A$`]: `Para que $\\{${y}\\} \\subseteq A$ se necesitaría $${y} \\in A$, lo cual es falso.`,
          [`$${x} \\subseteq A$`]: `$${x}$ es un elemento de $A$, no un conjunto; la relación correcta es $${x} \\in A$ (o $\\{${x}\\} \\subseteq A$).`,
        },
      },
      {
        enunciado: `Dado $B = \\{${x}, ${y}, \\{${x}\\}\\}$, ¿cuál de las siguientes afirmaciones es **falsa**?`,
        correcta: `$\\{${y}\\} \\in B$`,
        exp: `El conjunto $\\{${y}\\}$ no figura como elemento de $B$ (sí figura $${y}$, luego $\\{${y}\\} \\subseteq B$, pero no $\\in B$).`,
        errores: {
          [`$\\{${x}\\} \\in B$`]: `Es verdadera: $\\{${x}\\}$ aparece literalmente como tercer elemento de $B$.`,
          [`$\\{${x}\\} \\subseteq B$`]: `Es verdadera: como $${x} \\in B$, el conjunto unitario $\\{${x}\\}$ está contenido en $B$.`,
          [`$\\{${x}, ${y}\\} \\subseteq B$`]: `Es verdadera: tanto $${x}$ como $${y}$ son elementos de $B$.`,
        },
      },
    ];
    const c = pick(casos);
    return {
      id: makeId('unidad-1'),
      unidadId: 'unidad-1',
      subtema: 'Pertenencia vs Inclusión',
      dificultad: 'trampa',
      tipo: 'multiple',
      enunciado: c.enunciado,
      opciones: shuffle([c.correcta, ...Object.keys(c.errores)]),
      respuestaCorrecta: c.correcta,
      explicacion: c.exp,
      explicacionesOpciones: c.errores,
      generada: true,
    };
  }

  // Tipo 5: Función inyectiva / sobreyectiva / biyectiva entre conjuntos finitos
  const xSize = randInt(2, 5);
  const ySize = xSize + randInt(1, 3);
  const opOk = 'Puede existir una función inyectiva, pero nunca una función sobreyectiva.';
  const e1 = 'Puede existir una función sobreyectiva, pero nunca una inyectiva.';
  const e2 = 'Siempre existe al menos una función biyectiva entre $X$ e $Y$.';
  const e3 = 'No existe ninguna función de $X$ en $Y$.';
  return {
    id: makeId('unidad-1'),
    unidadId: 'unidad-1',
    subtema: 'Funciones entre conjuntos',
    dificultad: 'medio',
    tipo: 'multiple',
    enunciado: `Sean $X$ e $Y$ dos conjuntos finitos con $|X| = ${xSize}$ y $|Y| = ${ySize}$. Respecto a las funciones $f : X \\to Y$, ¿qué afirmación es correcta?`,
    opciones: shuffle([opOk, e1, e2, e3]),
    respuestaCorrecta: opOk,
    explicacion: `Como $|X| = ${xSize} < ${ySize} = |Y|$, cada elemento de $X$ puede ir a una imagen distinta en $Y$ (inyectiva), pero nunca se pueden cubrir los $${ySize}$ elementos de $Y$ con sólo $${xSize}$ salidas (no sobreyectiva).`,
    explicacionesOpciones: {
      [e1]: `Con sólo $${xSize}$ elementos en el dominio es imposible cubrir los $${ySize}$ elementos del codominio, así que no existe ninguna función sobreyectiva.`,
      [e2]: `Una biyección exige necesariamente igual cardinalidad ($|X| = |Y|$), pero aquí $${xSize} \\neq ${ySize}$.`,
      [e3]: `Siempre existen funciones de $X$ en $Y$ (de hecho hay $|Y|^{|X|} = ${ySize}^{${xSize}}$ funciones posibles).`,
    },
    generada: true,
  };
}

// ============================================================
// UNIDAD 2: LÓGICA
// ============================================================
function generarPreguntaU2(): PreguntaPool {
  const tipoGen = randInt(0, 3);

  if (tipoGen === 0) {
    // Evaluación de proposición compuesta
    const p = Math.random() < 0.5;
    const q = Math.random() < 0.5;
    const r = Math.random() < 0.5;
    const f = (b: boolean) => (b ? 'V' : 'F');
    const impl = (a: boolean, b: boolean) => !a || b;

    const formulas = [
      {
        tex: `(p \\land \\neg q) \\to r`,
        val: impl(p && !q, r),
        pasos: `$p \\land \\neg q = ${f(p)} \\land ${f(!q)} = ${f(p && !q)}$, y $${f(p && !q)} \\to ${f(r)} = ${f(impl(p && !q, r))}$.`,
      },
      {
        tex: `(p \\lor q) \\to (\\neg r)`,
        val: impl(p || q, !r),
        pasos: `$p \\lor q = ${f(p)} \\lor ${f(q)} = ${f(p || q)}$ y $\\neg r = ${f(!r)}$, luego $${f(p || q)} \\to ${f(!r)} = ${f(impl(p || q, !r))}$.`,
      },
      {
        tex: `(\\neg p \\to q) \\leftrightarrow (r \\land p)`,
        val: impl(!p, q) === (r && p),
        pasos: `$\\neg p \\to q = ${f(!p)} \\to ${f(q)} = ${f(impl(!p, q))}$ y $r \\land p = ${f(r)} \\land ${f(p)} = ${f(r && p)}$, luego su bicondicional es $${f(impl(!p, q) === (r && p))}$.`,
      },
      {
        tex: `\\neg(p \\to q) \\lor (q \\land r)`,
        val: !(impl(p, q)) || (q && r),
        pasos: `$p \\to q = ${f(impl(p, q))}$, su negación es $${f(!impl(p, q))}$, y $q \\land r = ${f(q && r)}$; la disyunción da $${f(!impl(p, q) || (q && r))}$.`,
      },
    ];
    const sel = pick(formulas);
    return {
      id: makeId('unidad-2'),
      unidadId: 'unidad-2',
      subtema: 'Proposición condicional',
      dificultad: 'medio',
      tipo: 'verdadero_falso',
      enunciado: `Suponiendo $p = ${f(p)}$, $q = ${f(q)}$ y $r = ${f(r)}$, la proposición compuesta $${sel.tex}$ es **verdadera**.`,
      respuestaCorrecta: sel.val,
      explicacion: `${sel.val ? 'Verdadero' : 'Falso'}. ${sel.pasos}`,
      generada: true,
    };
  }

  if (tipoGen === 1) {
    // Negación de cuantificadores anidados por De Morgan generalizada
    const preds = [
      { sym: 'P(x, y)', desc: 'un predicado binario' },
      { sym: 'R(x, y)', desc: 'un predicado sobre dos variables' },
      { sym: 'Q(x, y)', desc: 'un predicado lógico' },
    ];
    const pr = pick(preds);
    const combos = [
      {
        orig: `\\forall x \\exists y\\; ${pr.sym}`,
        ok: `$\\exists x \\forall y\\; \\neg ${pr.sym}$`,
        e1: `$\\forall x \\exists y\\; \\neg ${pr.sym}$`,
        m1: 'No invierte los cuantificadores $\\forall$ y $\\exists$ al introducir la negación.',
        e2: `$\\exists x \\exists y\\; \\neg ${pr.sym}$`,
        m2: 'Olvida cambiar el segundo cuantificador ($\\exists y$ debe transformarse en $\\forall y$).',
        e3: `$\\forall x \\forall y\\; \\neg ${pr.sym}$`,
        m3: 'Olvida cambiar el primer cuantificador ($\\forall x$ debe transformarse en $\\exists x$).',
        exp: `Por las leyes de De Morgan generalizadas: $\\neg(\\forall x \\exists y\\; ${pr.sym}) \\equiv \\exists x \\neg(\\exists y\\; ${pr.sym}) \\equiv \\exists x \\forall y\\; \\neg ${pr.sym}$.`,
      },
      {
        orig: `\\forall x \\forall y\\; (${pr.sym} \\to S(x, y))`,
        ok: `$\\exists x \\exists y\\; (${pr.sym} \\land \\neg S(x, y))$`,
        e1: `$\\exists x \\exists y\\; (\\neg ${pr.sym} \\to \\neg S(x, y))$`,
        m1: 'Niega mal el condicional: $\\neg(A \\to B)$ equivale a $A \\land \\neg B$, no a $\\neg A \\to \\neg B$.',
        e2: `$\\forall x \\forall y\\; (${pr.sym} \\land \\neg S(x, y))$`,
        m2: 'Olvida transformar los cuantificadores universales $\\forall x \\forall y$ en existenciales $\\exists x \\exists y$.',
        e3: `$\\exists x \\exists y\\; (\\neg ${pr.sym} \\lor S(x, y))$`,
        m3: '$\\neg A \\lor B$ es equivalente al condicional $A \\to B$ sin negar.',
        exp: `Negamos ambos cuantificadores ($\\forall$ pasa a $\\exists$) y aplicamos $\\neg(A \\to B) \\equiv A \\land \\neg B$.`,
      },
    ];
    const c = pick(combos);
    return {
      id: makeId('unidad-2'),
      unidadId: 'unidad-2',
      subtema: 'Leyes de De Morgan Generalizadas',
      dificultad: 'medio',
      tipo: 'multiple',
      enunciado: `¿Cuál es la negación lógicamente equivalente de $${c.orig}$?`,
      opciones: shuffle([c.ok, c.e1, c.e2, c.e3]),
      respuestaCorrecta: c.ok,
      explicacion: c.exp,
      explicacionesOpciones: {
        [c.e1]: c.m1,
        [c.e2]: c.m2,
        [c.e3]: c.m3,
      },
      generada: true,
    };
  }

  if (tipoGen === 2) {
    // Formas verbales del condicional
    const pares = [
      ['$A$: «el número es divisible por $6$»', '$B$: «el número es par»', 'el número es divisible por $6$', 'el número es par'],
      ['$A$: «el programa compila»', '$B$: «no tiene errores de sintaxis»', 'el programa compila', 'no tiene errores de sintaxis'],
      ['$A$: «el grafo tiene ciclo euleriano»', '$B$: «todos sus vértices tienen grado par»', 'el grafo tiene ciclo euleriano', 'todos sus vértices tienen grado par'],
    ];
    const [dA, dB, tA, tB] = pick(pares);
    const variantes = [
      {
        frase: `«${tA} **sólo si** ${tB}»`,
        ok: '$A \\to B$',
        e1: '$B \\to A$',
        m1: 'Corresponde a «$A$ *si* $B$» (condición suficiente), no a «$A$ *sólo si* $B$».',
        e2: '$A \\leftrightarrow B$',
        m2: 'Corresponde a «si y sólo si», que afirma ambas direcciones.',
        e3: '$\\neg A \\to B$',
        m3: 'Afirma que si no ocurre $A$ entonces ocurre $B$, lo cual no traduce «$A$ sólo si $B$».',
        exp: '«$A$ sólo si $B$» establece que $B$ es condición necesaria para $A$, formalizado como $A \\to B$.',
      },
      {
        frase: `«Es **suficiente** que ${tA} para que ${tB}»`,
        ok: '$A \\to B$',
        e1: '$B \\to A$',
        m1: 'Invierte la dirección: eso expresaría que $A$ es condición *necesaria* para $B$.',
        e2: '$A \\land B$',
        m2: 'Una conjunción afirma que ambos hechos ocurren simultáneamente, no una implicación.',
        e3: '$\\neg B \\to A$',
        m3: 'Afirma lo contrario de la contrapositiva ($\\neg B \\to \\neg A$).',
        exp: 'Que $A$ sea condición suficiente para $B$ significa exactamente $A \\to B$.',
      },
    ];
    const v = pick(variantes);
    return {
      id: makeId('unidad-2'),
      unidadId: 'unidad-2',
      subtema: 'Formas verbales del condicional',
      dificultad: 'trampa',
      tipo: 'multiple',
      enunciado: `Sean ${dA} y ${dB}. ¿Cómo se formaliza la proposición ${v.frase}?`,
      opciones: shuffle([v.ok, v.e1, v.e2, v.e3]),
      respuestaCorrecta: v.ok,
      explicacion: v.exp,
      explicacionesOpciones: {
        [v.e1]: v.m1,
        [v.e2]: v.m2,
        [v.e3]: v.m3,
      },
      generada: true,
    };
  }

  // Tipo 3: Filas de tabla de verdad
  const nVars = randInt(2, 6);
  const filas = Math.pow(2, nVars);
  return {
    id: makeId('unidad-2'),
    unidadId: 'unidad-2',
    subtema: 'Tablas de verdad',
    dificultad: 'basico',
    tipo: 'respuesta_corta',
    enunciado: `¿Cuántas filas tiene la tabla de verdad completa de una proposición compuesta con $n = ${nVars}$ variables proposicionales distintas?`,
    respuestaCorrecta: String(filas),
    respuestasAceptadas: [String(filas), `2^${nVars}`],
    explicacion: `Con $n = ${nVars}$ proposiciones elementales hay exactamente $2^{${nVars}} = ${filas}$ combinaciones de valores de verdad.`,
    generada: true,
  };
}

// ============================================================
// UNIDAD 3: DEMOSTRACIONES
// ============================================================
function generarPreguntaU3(): PreguntaPool {
  const tipoGen = randInt(0, 3);

  if (tipoGen === 0) {
    // Contrarrecíproco de implicaciones aritméticas
    const k = pick([2, 3, 5, 7]);
    const ok = `Si $n$ es divisible por $${k}$, entonces $n^2$ es divisible por $${k}$.`;
    const e1 = `Si $n$ no es divisible por $${k}$, entonces $n^2$ no es divisible por $${k}$.`;
    const e2 = `Si $n^2$ es divisible por $${k}$, entonces $n$ es divisible por $${k}$.`;
    const e3 = `$n^2$ no es divisible por $${k}$ y $n$ es divisible por $${k}$.`;
    return {
      id: makeId('unidad-3'),
      unidadId: 'unidad-3',
      subtema: 'Demostraciones por contrarrecíproco',
      dificultad: 'basico',
      tipo: 'multiple',
      enunciado: `¿Cuál es el **contrarrecíproco** de la proposición «Si $n^2$ no es divisible por $${k}$, entonces $n$ no es divisible por $${k}$»?`,
      opciones: shuffle([ok, e1, e2, e3]),
      respuestaCorrecta: ok,
      explicacion: `El contrarrecíproco de $\\neg A \\to \\neg B$ niega e invierte ambos lados, produciendo $B \\to A$: «Si $n$ es divisible por $${k}$, entonces $n^2$ es divisible por $${k}$».`,
      explicacionesOpciones: {
        [e1]: 'Es la *recíproca*: intercambia hipótesis y conclusión sin negarlas.',
        [e2]: 'Es la *inversa*: niega hipótesis y conclusión pero mantiene el mismo orden.',
        [e3]: 'Es la *negación* del condicional ($p \\land \\neg q$), usada en contradicción, no el contrarrecíproco.',
      },
      generada: true,
    };
  }

  if (tipoGen === 1) {
    // Aritmética modular / forma de productos en demostración directa
    const mod = pick([3, 4, 5]);
    const r1 = randInt(1, mod - 1);
    const r2 = randInt(1, mod - 1);
    const prodResto = (r1 * r2) % mod;
    const ok = `$${mod}k_3 + ${prodResto}$ para algún $k_3 \\in \\mathbb{Z}$`.replace(' + 0', '');
    const restosMalos = Array.from({ length: mod }, (_, i) => i).filter((r) => r !== prodResto);
    const seleccionMalos = shuffle(restosMalos).slice(0, Math.min(3, restosMalos.length));
    // Asegurar 3 distractores aunque mod=3
    const extras: string[] = seleccionMalos.map((r) =>
      r === 0 ? `$${mod}k_3$ para algún $k_3 \\in \\mathbb{Z}$` : `$${mod}k_3 + ${r}$ para algún $k_3 \\in \\mathbb{Z}$`
    );
    if (extras.length < 3) {
      extras.push(`$${mod * 2}k_3 + ${r1 + r2}$ para algún $k_3 \\in \\mathbb{Z}$`);
    }
    const explicacionesOpciones: Record<string, string> = {};
    for (const ex of extras) {
      explicacionesOpciones[ex] = `Al desarrollar $(${mod}k_1 + ${r1})(${mod}k_2 + ${r2})$, el término independiente es $${r1} \\cdot ${r2} = ${r1 * r2}$, cuyo resto al dividir por $${mod}$ es $${prodResto}$, lo que descarta esta forma.`;
    }
    return {
      id: makeId('unidad-3'),
      unidadId: 'unidad-3',
      subtema: 'Demostraciones directas',
      dificultad: 'medio',
      tipo: 'multiple',
      enunciado: `Si $a = ${mod}k_1 + ${r1}$ y $b = ${mod}k_2 + ${r2}$ con $k_1, k_2 \\in \\mathbb{Z}$, ¿de qué forma es siempre el producto $ab$?`,
      opciones: shuffle([ok, ...extras]),
      respuestaCorrecta: ok,
      explicacion: `$ab = ${mod * mod}k_1k_2 + ${mod * r2}k_1 + ${mod * r1}k_2 + ${r1 * r2} = ${mod}(${mod}k_1k_2 + ${r2}k_1 + ${r1}k_2 + ${Math.floor((r1 * r2) / mod)})${prodResto > 0 ? ` + ${prodResto}` : ''}$.`,
      explicacionesOpciones,
      generada: true,
    };
  }

  if (tipoGen === 2) {
    // Principio del palomar por contradicción
    const cajas = randInt(5, 10);
    const maxPorCaja = randInt(6, 12);
    const bolas = cajas * maxPorCaja + 1;
    const minAlcanzado = maxPorCaja + 1;
    const ok = `Cada caja tendría a lo sumo $${maxPorCaja}$ bolas, sumando como máximo $${cajas} \\times ${maxPorCaja} = ${cajas * maxPorCaja} < ${bolas}$ bolas.`;
    const e1 = `Cada caja tendría a lo sumo $${minAlcanzado}$ bolas, sumando como máximo $${cajas} \\times ${minAlcanzado} = ${cajas * minAlcanzado}$ bolas.`;
    const e2 = `Al menos una caja quedaría necesariamente vacía.`;
    const e3 = `Todas las cajas tendrían exactamente el mismo número de bolas.`;
    return {
      id: makeId('unidad-3'),
      unidadId: 'unidad-3',
      subtema: 'Demostraciones por contradicción',
      dificultad: 'medio',
      tipo: 'multiple',
      enunciado: `Al demostrar por contradicción que si se reparten $${bolas}$ bolas en $${cajas}$ cajas entonces alguna caja contiene al menos $${minAlcanzado}$ bolas, ¿qué contradicción se obtiene al negar la conclusión?`,
      opciones: shuffle([ok, e1, e2, e3]),
      respuestaCorrecta: ok,
      explicacion: `Negar «alguna caja tiene $\\ge ${minAlcanzado}$» equivale a que todas las $${cajas}$ cajas tengan $\\le ${maxPorCaja}$, lo que acota el total por $${cajas} \\cdot ${maxPorCaja} = ${cajas * maxPorCaja} < ${bolas}$.`,
      explicacionesOpciones: {
        [e1]: `Permitir $${minAlcanzado}$ bolas en una caja no niega la conclusión, y además $${cajas * minAlcanzado} \\ge ${bolas}$ no contradice nada.`,
        [e2]: `Que ninguna caja supere $${maxPorCaja}$ bolas no implica que alguna deba estar vacía.`,
        [e3]: `Negar «alguna tiene $\\ge ${minAlcanzado}$» sólo impone una cota superior $\\le ${maxPorCaja}$, no igualdad entre cajas.`,
      },
      generada: true,
    };
  }

  // Tipo 3: Paso base de inducción matemática
  const inicio = randInt(2, 6);
  return {
    id: makeId('unidad-3'),
    unidadId: 'unidad-3',
    subtema: 'Inducción Matemática',
    dificultad: 'basico',
    tipo: 'respuesta_corta',
    enunciado: `Si queremos demostrar por Inducción Matemática una propiedad $S(n)$ enunciada para todos los enteros $n \\ge ${inicio}$, ¿para qué valor de $n$ debemos comprobar el Paso Base?`,
    respuestaCorrecta: String(inicio),
    respuestasAceptadas: [String(inicio), `n=${inicio}`, `n = ${inicio}`],
    explicacion: `El Paso Base siempre debe probarse en el primer entero donde comienza la proposición universal, es decir, en $n = ${inicio}$.`,
    generada: true,
  };
}

// ============================================================
// UNIDAD 4: SECUENCIAS Y RELACIONES
// ============================================================
function generarPreguntaU4(): PreguntaPool {
  const tipoGen = randInt(0, 3);

  if (tipoGen === 0) {
    // Sumatorio simple
    const c = randInt(2, 5);
    const b = randInt(1, 4);
    const n = randInt(4, 6);
    let suma = 0;
    const terminos: number[] = [];
    for (let i = 1; i <= n; i++) {
      const t = c * i - b;
      terminos.push(t);
      suma += t;
    }
    return {
      id: makeId('unidad-4'),
      unidadId: 'unidad-4',
      subtema: 'Notación de suma y producto',
      dificultad: 'basico',
      tipo: 'respuesta_corta',
      enunciado: `Para la secuencia $a_i = ${c}i - ${b}$, calcula el valor de $\\sum_{i=1}^{${n}} a_i$.`,
      respuestaCorrecta: String(suma),
      respuestasAceptadas: [String(suma)],
      explicacion: `Los términos son ${terminos.join(', ')}, cuya suma es $${terminos.join(' + ')} = ${suma}$.`,
      generada: true,
    };
  }

  if (tipoGen === 1) {
    // Clasificación de monotonía
    const variantes = [
      {
        seq: `${randInt(2, 5)}, ${randInt(7, 9)}, ${randInt(7, 9) + 3}, ${randInt(14, 18)}`,
        ok: 'Creciente y no decreciente',
        e1: 'No decreciente, pero no creciente',
        m1: 'Al no haber términos repetidos y subir estrictamente ($s_i < s_j$), sí es estrictamente creciente.',
        e2: 'No creciente',
        m2: 'Los términos aumentan en lugar de disminuir o mantenerse constantes.',
        e3: 'Ni creciente ni no decreciente',
        m3: 'Cumple tanto $s_i < s_j$ (creciente) como $s_i \\le s_j$ (no decreciente).',
        exp: 'Como cada término es estrictamente mayor que el anterior ($s_i < s_j$ para $i < j$), la secuencia es creciente y automáticamente también no decreciente.',
      },
      {
        seq: '12, 12, 15, 20, 20, 25',
        ok: 'No decreciente (pero no creciente)',
        e1: 'Creciente y no decreciente',
        m1: 'Al repetirse valores ($12 = 12$ y $20 = 20$), falla la desigualdad estricta $s_i < s_j$ exigida para ser creciente.',
        e2: 'Decreciente',
        m2: 'Los términos nunca bajan; de hecho suben de $12$ a $25$.',
        e3: 'No creciente',
        m3: 'Como $12 < 15$, no cumple $s_i \\ge s_j$ para todo $i < j$.',
        exp: 'Cumple $s_i \\le s_j$ siempre (no decreciente), pero no $s_i < s_j$ por los valores repetidos.',
      },
    ];
    const v = pick(variantes);
    return {
      id: makeId('unidad-4'),
      unidadId: 'unidad-4',
      subtema: 'Secuencias crecientes y decrecientes',
      dificultad: 'medio',
      tipo: 'multiple',
      enunciado: `¿Cómo se clasifica exactamente la secuencia finita $s : ${v.seq}$?`,
      opciones: shuffle([v.ok, v.e1, v.e2, v.e3]),
      respuestaCorrecta: v.ok,
      explicacion: v.exp,
      explicacionesOpciones: {
        [v.e1]: v.m1,
        [v.e2]: v.m2,
        [v.e3]: v.m3,
      },
      generada: true,
    };
  }

  if (tipoGen === 2) {
    // Propiedades de relación sobre A = {1, 2, 3}
    const casos = [
      {
        rel: '\\{(1, 1), (2, 2), (3, 3), (1, 2), (2, 3), (1, 3)\\}',
        ok: 'Es un orden total (y por tanto orden parcial), pero no es relación de equivalencia.',
        e1: 'Es una relación de equivalencia.',
        m1: 'No es simétrica: $(1, 2) \\in R$ pero $(2, 1) \\notin R$.',
        e2: 'Es un orden parcial, pero no un orden total.',
        m2: 'Todos los pares de elementos distintos de $A = \\{1, 2, 3\\}$ son comparables ($1R2, 2R3, 1R3$), así que sí es orden total.',
        e3: 'No es transitiva.',
        m3: 'Sí es transitiva: de $(1, 2)$ y $(2, 3)$ se tiene efectivamente $(1, 3) \\in R$.',
        exp: 'Corresponde al orden usual $\\le$ en $\\{1, 2, 3\\}$: es reflexiva, antisimétrica, transitiva y total.',
      },
      {
        rel: '\\{(1, 1), (2, 2), (3, 3), (1, 2), (2, 1)\\}',
        ok: 'Es una relación de equivalencia con $2$ clases: $\\{1, 2\\}$ y $\\{3\\}$.',
        e1: 'Es un orden parcial sobre $A$.',
        m1: 'No es antisimétrica porque $(1, 2) \\in R$ y $(2, 1) \\in R$ con $1 \\neq 2$.',
        e2: 'No es reflexiva.',
        m2: 'Contiene $(1, 1), (2, 2)$ y $(3, 3)$, por lo que sí es reflexiva en $A = \\{1, 2, 3\\}$.',
        e3: 'Es una relación de equivalencia con $3$ clases de equivalencia.',
        m3: 'Como $1$ y $2$ están relacionados entre sí, comparten la clase $\\{1, 2\\}$, dejando sólo $2$ clases distintas.',
        exp: 'Cumple reflexividad, simetría y transitividad; sus clases de equivalencia son $[1] = [2] = \\{1, 2\\}$ y $[3] = \\{3\\}$.',
      },
    ];
    const c = pick(casos);
    return {
      id: makeId('unidad-4'),
      unidadId: 'unidad-4',
      subtema: 'Orden parcial y orden total',
      dificultad: 'medio',
      tipo: 'multiple',
      enunciado: `Sobre el conjunto $A = \\{1, 2, 3\\}$, se define la relación $R = ${c.rel}$. ¿Qué afirmación describe correctamente a $R$?`,
      opciones: shuffle([c.ok, c.e1, c.e2, c.e3]),
      respuestaCorrecta: c.ok,
      explicacion: c.exp,
      explicacionesOpciones: {
        [c.e1]: c.m1,
        [c.e2]: c.m2,
        [c.e3]: c.m3,
      },
      generada: true,
    };
  }

  // Tipo 3: Relación inversa
  const a = randInt(1, 3);
  const b = a + randInt(1, 3);
  const c = b + randInt(1, 3);
  const ok = `$\\{(${b}, ${a}), (${c}, ${b}), (${a}, ${a})\\}$`;
  const e1 = `$\\{(${a}, ${b}), (${b}, ${c}), (${a}, ${a})\\}$`;
  const e2 = `$\\{(${b}, ${a}), (${c}, ${b})\\}$`;
  const e3 = `$\\{(${a}, ${c}), (${c}, ${a}), (${a}, ${a})\\}$`;
  return {
    id: makeId('unidad-4'),
    unidadId: 'unidad-4',
    subtema: 'Relaciones binarias e inversa',
    dificultad: 'basico',
    tipo: 'multiple',
    enunciado: `Dada la relación $R = \\{(${a}, ${b}), (${b}, ${c}), (${a}, ${a})\\}$, ¿cuál es su relación inversa $R^{-1}$?`,
    opciones: shuffle([ok, e1, e2, e3]),
    respuestaCorrecta: ok,
    explicacion: `La relación inversa $R^{-1} = \\{(y, x) : (x, y) \\in R\\}$ invierte cada par ordenado, conservando los pares diagonales como $(${a}, ${a})$.`,
    explicacionesOpciones: {
      [e1]: 'Es la relación original $R$ sin invertir las componentes de los pares.',
      [e2]: `Omite el par diagonal $(${a}, ${a})$, cuya inversión sigue siendo $(${a}, ${a}) \\in R^{-1}$.`,
      [e3]: `Introduce pares con $(${a}, ${c})$ que no provienen de invertir ningún par de $R$.`,
    },
    generada: true,
  };
}

// ============================================================
// UNIDAD 5: COMBINATORIA
// ============================================================
function generarPreguntaU5(): PreguntaPool {
  const tipoGen = randInt(0, 3);

  if (tipoGen === 0) {
    // Variaciones sin repetición (podios / cargos)
    const n = randInt(6, 10);
    const k = randInt(2, 3);
    const vRes = perm(n, k);
    const cRes = comb(n, k);
    const vrRes = Math.pow(n, k);
    const crRes = comb(n + k - 1, k);

    const ok = `$V(${n}, ${k}) = ${vRes}$`;
    const e1 = `$C(${n}, ${k}) = ${cRes}$`;
    const e2 = `$VR(${n}, ${k}) = ${vrRes}$`;
    const e3 = `$CR(${n}, ${k}) = ${crRes}$`;

    return {
      id: makeId('unidad-5'),
      unidadId: 'unidad-5',
      subtema: 'Variaciones sin repetición',
      dificultad: 'medio',
      tipo: 'multiple',
      enunciado: `En un club de $${n}$ socios se eligen $${k}$ cargos distintos (por ejemplo, presidente, secretario${k === 3 ? ' y tesorero' : ''}) sin que una misma persona pueda ocupar más de un cargo. ¿Cuántas directivas posibles existen?`,
      opciones: shuffle([ok, e1, e2, e3]),
      respuestaCorrecta: ok,
      explicacion: `No se usan todos los socios ($${k} < ${n}$), sí importa el orden (los cargos son distintos) y no hay repetición: $V(${n}, ${k}) = \\frac{${n}!}{(${n}-${k})!} = ${vRes}$.`,
      explicacionesOpciones: {
        [e1]: 'Ignora que los cargos son distintos (trataría el reparto como un comité sin orden).',
        [e2]: 'Permite repetir socios en más de un cargo, incumpliendo la restricción del enunciado.',
        [e3]: 'Ignora el orden de los cargos y además permite repetir personas.',
      },
      generada: true,
    };
  }

  if (tipoGen === 1) {
    // Combinaciones sin repetición (comités / equipos)
    const n = randInt(7, 12);
    const k = randInt(3, 4);
    const cRes = comb(n, k);
    const vRes = perm(n, k);
    const vrRes = Math.pow(n, k);
    const crRes = comb(n + k - 1, k);

    const ok = `$C(${n}, ${k}) = \\binom{${n}}{${k}} = ${cRes}$`;
    const e1 = `$V(${n}, ${k}) = ${vRes}$`;
    const e2 = `$VR(${n}, ${k}) = ${vrRes}$`;
    const e3 = `$CR(${n}, ${k}) = \\binom{${n + k - 1}}{${k}} = ${crRes}$`;

    return {
      id: makeId('unidad-5'),
      unidadId: 'unidad-5',
      subtema: 'Combinaciones sin repetición',
      dificultad: 'basico',
      tipo: 'multiple',
      enunciado: `De un grupo de $${n}$ estudiantes se quiere formar una comisión de $${k}$ representantes todos con el mismo rol. ¿De cuántas maneras se puede elegir?`,
      opciones: shuffle([ok, e1, e2, e3]),
      respuestaCorrecta: ok,
      explicacion: `No importa el orden (todos tienen el mismo rol) y no puede elegirse al mismo estudiante dos veces: $C(${n}, ${k}) = \\binom{${n}}{${k}} = ${cRes}$.`,
      explicacionesOpciones: {
        [e1]: 'Cuenta el orden de elección como si los miembros tuvieran cargos distintos.',
        [e2]: 'Cuenta el orden y además permitiría elegir al mismo estudiante repetido.',
        [e3]: 'Permite repeticiones, lo cual es imposible al elegir personas distintas.',
      },
      generada: true,
    };
  }

  if (tipoGen === 2) {
    // Combinaciones con repetición (bolas iguales en cajas / sabores)
    const n = randInt(4, 7);
    const k = randInt(3, 5);
    const crRes = comb(n + k - 1, k);
    const cRes = comb(n, k);
    const vrRes = Math.pow(n, k);
    const wrongSwap = comb(n + k - 1, n);

    const ok = `$CR(${n}, ${k}) = \\binom{${n + k - 1}}{${k}} = ${crRes}$`;
    const e1 = `$C(${n}, ${k}) = ${cRes}$`;
    const e2 = `$VR(${n}, ${k}) = ${n}^{${k}} = ${vrRes}$`;
    const e3 = `$CR(${k}, ${n}) = \\binom{${n + k - 1}}{${n}} = ${wrongSwap}$`;

    if (n !== k) {
      return {
        id: makeId('unidad-5'),
        unidadId: 'unidad-5',
        subtema: 'Combinaciones con repetición',
        dificultad: 'medio',
        tipo: 'multiple',
        enunciado: `¿De cuántas formas podemos comprar $${k}$ pasteles (sin importar el orden) en una pastelería que ofrece $${n}$ variedades distintas, pudiendo repetir variedades?`,
        opciones: shuffle([ok, e1, e2, e3]),
        respuestaCorrecta: ok,
        explicacion: `No importa el orden y hay repetición con $n = ${n}$ tipos y $k = ${k}$ selecciones: $CR(${n}, ${k}) = \\binom{${n}+${k}-1}{${k}} = \\binom{${n + k - 1}}{${k}} = ${crRes}$.`,
        explicacionesOpciones: {
          [e1]: 'Prohíbe repetir variedades (obliga a comprar todos los pasteles de sabores distintos).',
          [e2]: 'Tiene en cuenta el orden en que se compran los pasteles (variaciones con repetición).',
          [e3]: `Intercambia $n$ (las $${n}$ variedades) con $k$ (los $${k}$ pasteles elegidos).`,
        },
        generada: true,
      };
    }
  }

  // Tipo 3: Permutaciones con repetición
  const n1 = randInt(2, 3);
  const n2 = randInt(2, 3);
  const n3 = randInt(1, 2);
  const m = n1 + n2 + n3;
  const res = Math.round(factorial(m) / (factorial(n1) * factorial(n2) * factorial(n3)));
  return {
    id: makeId('unidad-5'),
    unidadId: 'unidad-5',
    subtema: 'Permutaciones con repetición',
    dificultad: 'medio',
    tipo: 'respuesta_corta',
    enunciado: `¿Cuántas cadenas distintas de longitud $${m}$ pueden formarse reordenando exactamente $${n1}$ letras A, $${n2}$ letras B y $${n3}$ letra${n3 > 1 ? 's' : ''} C? (Escribe sólo el número)`,
    respuestaCorrecta: String(res),
    respuestasAceptadas: [String(res)],
    explicacion: `Se usan todos los $${m}$ elementos con repetición: $PR(${n1}, ${n2}, ${n3}) = \\frac{${m}!}{${n1}!\\,${n2}!\\,${n3}!} = ${res}$.`,
    generada: true,
  };
}

// ============================================================
// UNIDAD 6: TEORÍA DE GRAFOS
// ============================================================
function generarPreguntaU6(): PreguntaPool {
  const tipoGen = randInt(0, 3);

  if (tipoGen === 0) {
    // Fórmula de Euler para grafos planos conexos
    const v = randInt(5, 11);
    const e = v + randInt(2, 8);
    const f = e - v + 2;
    return {
      id: makeId('unidad-6'),
      unidadId: 'unidad-6',
      subtema: 'Grafos planos y Fórmula de Euler',
      dificultad: 'basico',
      tipo: 'respuesta_corta',
      enunciado: `Un grafo plano conexo tiene $v = ${v}$ vértices y $e = ${e}$ aristas. Según la Fórmula de Euler, ¿cuántas caras $f$ determina en el plano?`,
      respuestaCorrecta: String(f),
      respuestasAceptadas: [String(f), `${f} caras`],
      explicacion: `Por la Fórmula de Euler para grafos planos conexos: $f = e - v + 2 = ${e} - ${v} + 2 = ${f}$ caras.`,
      generada: true,
    };
  }

  if (tipoGen === 1) {
    // Teorema de Euler según número de vértices impares
    const pares = randInt(4, 9);
    const modo = pick([0, 2, 4] as const);
    const totalV = pares + modo;
    if (modo === 0) {
      const ok = 'Posee un ciclo euleriano (y por tanto también un recorrido cerrado por todas las aristas).';
      const e1 = 'Posee únicamente un camino euleriano abierto, pero no un ciclo euleriano.';
      const e2 = 'No posee ni camino ni ciclo euleriano.';
      const e3 = 'Sólo puede tener ciclo euleriano si es bipartito.';
      return {
        id: makeId('unidad-6'),
        unidadId: 'unidad-6',
        subtema: 'Teorema de Euler',
        dificultad: 'basico',
        tipo: 'multiple',
        enunciado: `Un grafo conexo de $${totalV}$ vértices tiene **todos** sus vértices de grado par. Según el Teorema de Euler, ¿qué podemos afirmar?`,
        opciones: shuffle([ok, e1, e2, e3]),
        respuestaCorrecta: ok,
        explicacion: `Al ser conexo y tener $0$ vértices de grado impar, el Teorema de Euler garantiza la existencia de un ciclo euleriano.`,
        explicacionesOpciones: {
          [e1]: 'Un camino euleriano abierto sin ciclo ocurre cuando hay exactamente $2$ vértices de grado impar, no $0$.',
          [e2]: 'El Teorema de Euler afirma justamente que $0$ vértices impares en un grafo conexo es condición suficiente y necesaria para un ciclo euleriano.',
          [e3]: 'Ser bipartito no es requisito del Teorema de Euler (por ejemplo $K_5$ no es bipartito y sí tiene ciclo euleriano).',
        },
        generada: true,
      };
    }
    if (modo === 2) {
      const ok = 'Posee un camino euleriano abierto entre los dos vértices impares, pero no un ciclo euleriano.';
      const e1 = 'Posee un ciclo euleriano comenzando en cualquier vértice.';
      const e2 = 'No posee ni camino ni ciclo euleriano.';
      const e3 = 'Posee un camino euleriano que puede empezar en cualquier vértice de grado par.';
      return {
        id: makeId('unidad-6'),
        unidadId: 'unidad-6',
        subtema: 'Teorema de Euler',
        dificultad: 'medio',
        tipo: 'multiple',
        enunciado: `Un grafo conexo de $${totalV}$ vértices tiene $${pares}$ vértices de grado par y exactamente $2$ vértices de grado impar. ¿Qué garantiza el Teorema de Euler?`,
        opciones: shuffle([ok, e1, e2, e3]),
        respuestaCorrecta: ok,
        explicacion: `Con exactamente $2$ vértices de grado impar en un grafo conexo existe un camino euleriano abierto cuyos extremos son obligatoriamente esos dos vértices impares.`,
        explicacionesOpciones: {
          [e1]: 'Para un ciclo euleriano se requiere que *todos* los vértices tengan grado par ($0$ impares).',
          [e2]: 'El caso sin camino ni ciclo euleriano ocurre cuando hay $4$ o más vértices de grado impar, no $2$.',
          [e3]: 'Todo camino euleriano abierto debe comenzar en uno de los vértices impares y terminar en el otro, nunca en uno par.',
        },
        generada: true,
      };
    }
    const ok = 'No posee ni camino euleriano ni ciclo euleriano.';
    const e1 = 'Posee un ciclo euleriano porque $4$ es un número par.';
    const e2 = 'Posee un camino euleriano abierto entre dos de los vértices impares.';
    const e3 = 'El grafo es imposible por el Teorema del Apretón de Manos.';
    return {
      id: makeId('unidad-6'),
      unidadId: 'unidad-6',
      subtema: 'Teorema de Euler',
      dificultad: 'trampa',
      tipo: 'multiple',
      enunciado: `Un grafo conexo de $${totalV}$ vértices tiene $${pares}$ vértices de grado par y $4$ vértices de grado impar. ¿Qué se concluye?`,
      opciones: shuffle([ok, e1, e2, e3]),
      respuestaCorrecta: ok,
      explicacion: `Al haber $4$ vértices de grado impar (más de $2$), no existe ni ciclo euleriano ($0$ impares) ni camino euleriano ($2$ impares).`,
      explicacionesOpciones: {
        [e1]: 'Que la cantidad de vértices impares ($4$) sea par sólo garantiza que el grafo puede existir, no que tenga ciclo euleriano (que exige $0$ impares).',
        [e2]: 'Un camino euleriano exige exactamente $2$ vértices impares; con $4$ es imposible recorrer todas las aristas una sola vez.',
        [e3]: 'El Teorema del Apretón de Manos sólo exige una cantidad *par* de vértices impares, y $4$ es par (por ejemplo $K_4$ existe).',
      },
      generada: true,
    };
  }

  if (tipoGen === 2) {
    // Apretón de manos -> aristas a partir de grados
    const n = randInt(5, 7);
    const grados: number[] = [];
    let suma = 0;
    for (let i = 0; i < n - 1; i++) {
      const g = randInt(1, 5);
      grados.push(g);
      suma += g;
    }
    const ultimo = suma % 2 === 0 ? pick([2, 4]) : pick([1, 3, 5]);
    grados.push(ultimo);
    suma += ultimo;
    const aristas = suma / 2;
    return {
      id: makeId('unidad-6'),
      unidadId: 'unidad-6',
      subtema: 'Teorema del apretón de manos',
      dificultad: 'basico',
      tipo: 'respuesta_corta',
      enunciado: `Un grafo tiene $${n}$ vértices cuyos grados son $${grados.join(', ')}$. ¿Cuántas aristas tiene en total?`,
      respuestaCorrecta: String(aristas),
      respuestasAceptadas: [String(aristas), `${aristas} aristas`],
      explicacion: `Por el Teorema del Apretón de Manos, $2e = ${grados.join(' + ')} = ${suma} \\implies e = ${aristas}$ aristas.`,
      generada: true,
    };
  }

  // Tipo 3: Aristas de K_n o K_{m,n}
  if (Math.random() < 0.5) {
    const n = randInt(4, 10);
    const e = (n * (n - 1)) / 2;
    return {
      id: makeId('unidad-6'),
      unidadId: 'unidad-6',
      subtema: 'Tipos de grafos',
      dificultad: 'basico',
      tipo: 'respuesta_corta',
      enunciado: `¿Cuántas aristas tiene el grafo completo $K_{${n}}$? (Escribe sólo el número)`,
      respuestaCorrecta: String(e),
      respuestasAceptadas: [String(e)],
      explicacion: `En $K_n$ cada par de vértices distintos está unido por una arista: $|E| = \\binom{${n}}{2} = \\frac{${n} \\cdot ${n - 1}}{2} = ${e}$.`,
      generada: true,
    };
  }

  const m = randInt(2, 6);
  const n = randInt(3, 7);
  const e = m * n;
  return {
    id: makeId('unidad-6'),
    unidadId: 'unidad-6',
    subtema: 'Tipos de grafos',
    dificultad: 'basico',
    tipo: 'respuesta_corta',
    enunciado: `¿Cuántas aristas tiene el grafo bipartito completo $K_{${m},${n}}$? (Escribe sólo el número)`,
    respuestaCorrecta: String(e),
    respuestasAceptadas: [String(e)],
    explicacion: `Cada uno de los $${m}$ vértices de $V_1$ conecta con los $${n}$ vértices de $V_2$, sumando $${m} \\cdot ${n} = ${e}$ aristas.`,
    generada: true,
  };
}

const GENERADORES_POR_UNIDAD: Record<string, () => PreguntaPool> = {
  'unidad-1': generarPreguntaU1,
  'unidad-2': generarPreguntaU2,
  'unidad-3': generarPreguntaU3,
  'unidad-4': generarPreguntaU4,
  'unidad-5': generarPreguntaU5,
  'unidad-6': generarPreguntaU6,
};

/**
 * Genera un lote de preguntas nuevas 100% alineadas con el temario oficial
 * para las unidades seleccionadas, evitando duplicar enunciados ya existentes.
 */
export function generarMasPreguntas(
  unidadIds: string[],
  cantidadTotal: number,
  existentes: PreguntaPool[]
): PreguntaPool[] {
  const activas = unidadIds.filter((u) => Boolean(GENERADORES_POR_UNIDAD[u]));
  if (activas.length === 0 || cantidadTotal <= 0) return [];

  const enunciadosVistos = new Set(existentes.map((p) => p.enunciado.trim()));
  const resultado: PreguntaPool[] = [];

  let intentos = 0;
  const maxIntentos = cantidadTotal * 12;

  while (resultado.length < cantidadTotal && intentos < maxIntentos) {
    const unidadId = activas[resultado.length % activas.length];
    const generador = GENERADORES_POR_UNIDAD[unidadId];
    const candidata = generador();
    const clave = candidata.enunciado.trim();
    if (!enunciadosVistos.has(clave)) {
      enunciadosVistos.add(clave);
      resultado.push(candidata);
    }
    intentos += 1;
  }

  return resultado;
}
