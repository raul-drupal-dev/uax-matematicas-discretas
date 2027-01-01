import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  Lock,
} from 'lucide-react';
import {
  TEMARIO,
  TEORIA_POR_UNIDAD,
  EJERCICIOS_POR_UNIDAD,
  obtenerTodasLasPreguntas,
  obtenerUnidadesDisponibles,
} from '../data';
import { ApartadoEjercicio, ProgresoUsuario } from '../types';
import { MathText, MathFormula } from './MathText';
import { ImportanteBadge } from './ImportanteBadge';
import { FlashcardDeck, FlashcardItem } from './FlashcardDeck';

type SubJuego = 'flashcards' | 'racha_vf' | 'emparejar' | 'demostraciones';

interface JuegosViewProps {
  progreso: ProgresoUsuario;
  onActualizarProgreso: (fn: (prev: ProgresoUsuario) => ProgresoUsuario) => void;
  onRegistrarRespuestaPool: (preguntaId: string, correcta: boolean) => void;
}

function barajarArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FLASHCARDS_U1: FlashcardItem[] = [
  {
    id: 'fc-u1-1',
    unidadId: 'unidad-1',
    categoria: 'Definición',
    frente: '¿Qué es un **conjunto**?',
    reverso: 'Una colección de objetos donde el orden no se tiene en cuenta (y las repeticiones no añaden elementos nuevos).',
  },
  {
    id: 'fc-u1-2',
    unidadId: 'unidad-1',
    categoria: 'Notación numérica',
    frente: 'Diferencia entre $\\mathbb{N}_0$ y $\\mathbb{N}^+$ (o $\\mathbb{N}^*, \\mathbb{N}_1$)',
    reverso:
      '- **Con cero:** $\\mathbb{N}^0 = \\mathbb{N}_0 = \\{0, 1, 2, 3, \\dots\\}$\n- **Sin cero:** $\\mathbb{N}^+ = \\mathbb{N}^* = \\mathbb{N}_1 = \\{1, 2, 3, \\dots\\}$',
  },
  {
    id: 'fc-u1-3',
    unidadId: 'unidad-1',
    categoria: 'Notación numérica',
    frente: '¿Qué representa $A^{\\text{nonneg}}$ para $A \\in \\{\\mathbb{Z}, \\mathbb{Q}, \\mathbb{R}\\}$?',
    reverso: 'El conjunto de elementos positivos $A^+$ añadiendo el $0$. Por ejemplo, $\\mathbb{Z}^{\\text{nonneg}} = \\{0, 1, 2, 3, \\dots\\}$.',
  },
  {
    id: 'fc-u1-4',
    unidadId: 'unidad-1',
    categoria: 'Cardinalidad',
    frente: '¿Cuál es el cardinal de $\\emptyset$ y cuál el de $\\{\\emptyset\\}$?',
    reverso:
      '- $|\\emptyset| = 0$ (no tiene elementos).\n- $|\\{\\emptyset\\}| = 1$ (su único elemento es el conjunto vacío).',
  },
  {
    id: 'fc-u1-5',
    unidadId: 'unidad-1',
    categoria: 'Igualdad',
    frente: 'Definición formal de igualdad de conjuntos ($A = B$)',
    reverso:
      '$A = B$ si y sólo si:\n1) Para todo $x$, si $x \\in A$ entonces $x \\in B$ ($A \\subseteq B$).\n2) Para todo $x$, si $x \\in B$ entonces $x \\in A$ ($B \\subseteq A$).',
  },
  {
    id: 'fc-u1-6',
    unidadId: 'unidad-1',
    categoria: 'Funciones',
    frente: 'Definición de **función inyectiva** ($f : X \\to Y$)',
    reverso: 'Si $|X| \\le |Y|$, existe al menos una función inyectiva que asigna cada elemento de $X$ a un elemento diferente de $Y$ (no hay dos elementos en $X$ con la misma imagen).',
    visual: 'fn-inyectiva',
  },
  {
    id: 'fc-u1-7',
    unidadId: 'unidad-1',
    categoria: 'Funciones',
    frente: 'Definición de **función sobreyectiva** ($f : X \\to Y$)',
    reverso: 'Si $|X| \\ge |Y|$, existe al menos una función sobreyectiva tal que cada elemento en $Y$ es imagen de al menos un elemento en $X$.',
    visual: 'fn-sobreyectiva',
  },
  {
    id: 'fc-u1-8',
    unidadId: 'unidad-1',
    categoria: 'Funciones',
    frente: 'Definición de **función biyectiva** y existencia de inversa',
    reverso: 'Si $|X| = |Y|$, existe una biyección (inyectiva y sobreyectiva a la vez) que asigna uno a uno y cubre todo $Y$; en ese caso existe la función inversa $f^{-1} : Y \\to X$.',
    visual: 'fn-biyectiva',
  },
  {
    id: 'fc-u1-8b',
    unidadId: 'unidad-1',
    categoria: 'Funciones',
    frente: '¿Cuándo una función $f : X \\to Y$ **no es ni inyectiva ni sobreyectiva**?',
    reverso: 'Cuando al menos dos elementos distintos de $X$ comparten la misma imagen (falla inyectividad) **y** además existe al menos un elemento en $Y$ sin preimagen (falla sobreyectividad).',
    visual: 'fn-ninguna',
  },
  {
    id: 'fc-u1-9',
    unidadId: 'unidad-1',
    categoria: 'Subconjuntos',
    frente: 'Diferencia entre $A \\subseteq B$ y $A \\subset B$ (subconjunto propio)',
    reverso:
      '- $A \\subseteq B$: todo $x \\in A$ cumple $x \\in B$ (pueden ser iguales).\n- $A \\subset B$ (o $A \\subsetneq B$): exige además que $A \\neq B$.',
    visual: 'venn-subconjunto',
  },
  {
    id: 'fc-u1-10',
    unidadId: 'unidad-1',
    categoria: 'Conjunto potencia',
    frente: 'Definición de $\\mathcal{P}(A)$ y su cardinalidad',
    reverso: '$\\mathcal{P}(A)$ es el conjunto de todos los subconjuntos (propios o no) de $A$. Si $|A| = n$, entonces $|\\mathcal{P}(A)| = 2^n$.',
  },
  {
    id: 'fc-u1-11',
    unidadId: 'unidad-1',
    categoria: 'Operaciones',
    frente: 'Definición de conjuntos **disjuntos** y colección **disjunta por pares**',
    reverso:
      '- **Disjuntos:** $A$ y $B$ lo son si $A \\cap B = \\emptyset$.\n- **Disjunta por pares:** una colección $\\{A_1, A_2, \\dots\\}$ tal que $A_i \\cap A_j = \\emptyset \\; \\forall i \\neq j$.',
    visual: 'venn-disjuntos',
  },
  {
    id: 'fc-u1-12',
    unidadId: 'unidad-1',
    categoria: 'Complemento',
    frente: 'Definición de complemento $\\overline{X}$ y valor de $\\overline{\\mathbb{Z}^-}$ en $U = \\mathbb{Z}$',
    reverso: 'Para $X \\subseteq U$, $\\overline{X} = U - X$. Si el universo es $\\mathbb{Z}$, entonces $\\overline{\\mathbb{Z}^-} = \\mathbb{Z}^{\\text{nonneg}}$.',
    visual: 'venn-complemento',
  },
  {
    id: 'fc-u1-13',
    unidadId: 'unidad-1',
    categoria: 'Leyes de conjuntos',
    frente: 'Leyes de identidad vs. Leyes de acotación',
    reverso:
      '- **Identidad:** $A \\cup \\emptyset = A$ y $A \\cap U = A$.\n- **Acotación:** $A \\cup U = U$ y $A \\cap \\emptyset = \\emptyset$.',
  },
  {
    id: 'fc-u1-14',
    unidadId: 'unidad-1',
    categoria: 'Leyes de conjuntos',
    frente: 'Leyes de De Morgan',
    reverso:
      '- $\\overline{(A \\cup B)} = \\overline{A} \\cap \\overline{B}$\n- $\\overline{(A \\cap B)} = \\overline{A} \\cup \\overline{B}$',
    visual: 'venn-demorgan',
  },
  {
    id: 'fc-u1-15',
    unidadId: 'unidad-1',
    categoria: 'Leyes de conjuntos',
    frente: 'Leyes distributivas',
    reverso:
      '- $A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$\n- $A \\cup (B \\cap C) = (A \\cup B) \\cap (A \\cup C)$',
  },
  {
    id: 'fc-u1-16',
    unidadId: 'unidad-1',
    categoria: 'Producto cartesiano',
    frente: 'Definición de producto cartesiano $A \\times B$',
    reverso: '$A \\times B := \\{(a, b) : a \\in A,\\; b \\in B\\}$, el conjunto de todos los pares ordenados con primera componente en $A$ y segunda en $B$.',
  },
];

const FLASHCARDS_U2: FlashcardItem[] = [
  {
    id: 'fc-u2-1',
    unidadId: 'unidad-2',
    categoria: 'Proposiciones',
    frente: '¿Qué es una **proposición**?',
    reverso: 'Una oración declarativa que es verdadera o falsa, pero no ambas (no son proposiciones las órdenes, preguntas, sintagmas sin verbo ni ecuaciones con variables libres).',
  },
  {
    id: 'fc-u2-2',
    unidadId: 'unidad-2',
    categoria: 'Tablas de verdad',
    frente: '¿Cuántas filas tiene la tabla de verdad de una proposición formada por $n$ variables individuales?',
    reverso: '$2^n$ filas, una por cada combinación posible de valores de verdad. Para $n = 2$ son $4$ filas; para $n = 3$ son $8$ filas.',
  },
  {
    id: 'fc-u2-3',
    unidadId: 'unidad-2',
    categoria: 'Conectivas básicas',
    frente: 'Diferencia entre conjunción ($p \\land q$) y disyunción ($p \\lor q$, o inclusivo)',
    reverso:
      '- **Conjunción ($p \\land q$):** sólo es $V$ cuando ambas son $V$.\n- **Disyunción ($p \\lor q$):** es $V$ si al menos una (o ambas) es $V$; sólo es $F$ cuando ambas son $F$.',
  },
  {
    id: 'fc-u2-4',
    unidadId: 'unidad-2',
    categoria: 'Precedencia',
    frente: '¿Cuál es la precedencia de los operadores $\\neg, \\land, \\lor$ sin paréntesis?',
    reverso: 'De mayor a menor prioridad: primero $\\neg$, después $\\land$ y por último $\\lor$. Por ejemplo, $\\neg p \\land q \\lor r$ equivale a $((\\neg p) \\land q) \\lor r$.',
  },
  {
    id: 'fc-u2-5',
    unidadId: 'unidad-2',
    categoria: 'Condicional',
    frente: '¿Cuándo es **falsa** la proposición condicional $p \\to q$?',
    reverso: 'Únicamente cuando el antecedente (hipótesis) $p$ es **verdadero** y el consecuente (conclusión) $q$ es **falso** ($V \\to F \\equiv F$). En los otros $3$ casos es verdadera.',
    visual: 'tabla-condicional',
  },
  {
    id: 'fc-u2-6',
    unidadId: 'unidad-2',
    categoria: 'Formas verbales',
    frente: '¿Cómo se formalizan «$p$ sólo si $q$», «$q$ es condición necesaria para $p$» y «$p$ es condición suficiente para $q$»?',
    reverso: 'Las tres formas verbales se representan simbólicamente exactamente igual: $p \\to q$.',
  },
  {
    id: 'fc-u2-7',
    unidadId: 'unidad-2',
    categoria: 'Recíproca',
    frente: '¿Qué es la **recíproca** de $p \\to q$ y es lógicamente equivalente a la original?',
    reverso: 'Es $q \\to p$. **No** es lógicamente equivalente a $p \\to q$: una puede ser verdadera mientras la otra es falsa.',
  },
  {
    id: 'fc-u2-8',
    unidadId: 'unidad-2',
    categoria: 'Bicondicional',
    frente: '¿Cuándo es verdadera la proposición bicondicional $p \\leftrightarrow q$ («$p$ si y sólo si $q$»)?',
    reverso: 'Cuando $p$ y $q$ tienen exactamente el **mismo** valor de verdad (ambas $V$ o ambas $F$).',
    visual: 'tabla-bicondicional',
  },
  {
    id: 'fc-u2-9',
    unidadId: 'unidad-2',
    categoria: 'Equivalencia lógica',
    frente: '¿Cuándo decimos que $P \\equiv Q$ y cuál es la negación equivalente de $p \\to q$?',
    reverso: '$P \\equiv Q$ si toman los mismos valores de verdad para todas las asignaciones de sus variables. Además, $\\neg(p \\to q) \\equiv p \\land \\neg q$.',
  },
  {
    id: 'fc-u2-10',
    unidadId: 'unidad-2',
    categoria: 'De Morgan (Lógica)',
    frente: 'Enuncia las dos **Leyes de De Morgan para la Lógica**',
    reverso:
      '- $\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$\n- $\\neg(p \\lor q) \\equiv \\neg p \\land \\neg q$',
  },
  {
    id: 'fc-u2-11',
    unidadId: 'unidad-2',
    categoria: 'Contrapositiva',
    frente: '¿Qué es la **contrapositiva** (o transposición) de $p \\to q$?',
    reverso: 'Es $\\neg q \\to \\neg p$, y por teorema es siempre lógicamente equivalente a la original: $p \\to q \\equiv \\neg q \\to \\neg p$.',
  },
  {
    id: 'fc-u2-12',
    unidadId: 'unidad-2',
    categoria: 'Predicados',
    frente: '¿Qué es una **función proposicional** (predicado) $P(x)$ y qué es su **dominio de discurso** $D$?',
    reverso: 'Es un enunciado con variable $x$ tal que para cada $x \\in D$, $P(x)$ se convierte en una proposición. El conjunto $D$ es el dominio de discurso.',
  },
  {
    id: 'fc-u2-13',
    unidadId: 'unidad-2',
    categoria: 'Cuantificadores',
    frente: '¿Cómo se demuestra o refuta $\\forall x P(x)$ frente a $\\exists x P(x)$?',
    reverso:
      '- $\\forall x P(x)$ es **falsa** si basta **un contraejemplo** que incumpla $P(x)$.\n- $\\exists x P(x)$ es **verdadera** si basta **un testigo** que cumpla $P(x)$.',
  },
  {
    id: 'fc-u2-14',
    unidadId: 'unidad-2',
    categoria: 'De Morgan Generalizadas',
    frente: 'Enuncia las **Leyes de De Morgan Generalizadas** para cuantificadores',
    reverso:
      '- $\\neg(\\forall x P(x)) \\equiv \\exists x \\neg P(x)$\n- $\\neg(\\exists x P(x)) \\equiv \\forall x \\neg P(x)$',
  },
  {
    id: 'fc-u2-15',
    unidadId: 'unidad-2',
    categoria: 'Cuantificadores anidados',
    frente: 'Diferencia clave entre $\\forall x \\exists y\\; P(x, y)$ y $\\exists x \\forall y\\; P(x, y)$',
    reverso:
      '- En $\\forall x \\exists y\\; P(x, y)$ la elección de $y$ puede **depender de $x$**.\n- En $\\exists x \\forall y\\; P(x, y)$ un único $x$ **fijo** debe servir para todo $y$.',
  },
];

const FLASHCARDS_U3: FlashcardItem[] = [
  {
    id: 'fc-u3-1',
    unidadId: 'unidad-3',
    categoria: 'Sistemas Matemáticos',
    frente: '¿Qué diferencia a los **axiomas**, las **definiciones** y los **términos no definidos**?',
    reverso:
      '- **Axiomas:** proposiciones asumidas verdaderas sin demostración.\n- **Definiciones:** conceptos rigurosos creados a partir de los existentes.\n- **Términos no definidos:** conceptos definidos implícitamente por los axiomas (ej. punto, línea, plano, espacio muestral).',
  },
  {
    id: 'fc-u3-2',
    unidadId: 'unidad-3',
    categoria: 'Sistemas Matemáticos',
    frente: 'Diferencia entre **teorema**, **lema** y **corolario**',
    reverso:
      '- **Teorema:** proposición demostrada.\n- **Lema:** teorema auxiliar útil para demostrar otros teoremas.\n- **Corolario:** teorema que se sigue fácilmente de otro ya demostrado.',
  },
  {
    id: 'fc-u3-3',
    unidadId: 'unidad-3',
    categoria: 'Demostración directa',
    frente: '¿Cómo se estructura una **demostración directa** de $p \\to q$?',
    reverso: 'Se asume que la hipótesis $p$ es verdadera y, usando axiomas, definiciones, teoremas previos y reglas de inferencia, se deduce directamente que $q$ es verdadera.',
    ejemplo:
      'Probar «si $n$ es par, entonces $n^2$ es par»:\n1) Asumimos $p$: $n = 2k$ con $k \\in \\mathbb{Z}$.\n2) Calculamos: $n^2 = (2k)^2 = 4k^2 = 2(2k^2)$.\n3) Concluimos $q$: $n^2$ es par.',
  },
  {
    id: 'fc-u3-4',
    unidadId: 'unidad-3',
    categoria: 'Contraejemplos',
    frente: '¿Cómo se refuta un enunciado universal $\\forall x P(x)$?',
    reverso: 'Exhibiendo **un único contraejemplo** $x$ del dominio de discurso para el cual $P(x)$ sea falso.',
    ejemplo: 'Para refutar «$2^n + 1$ es primo para todo $n \\in \\mathbb{N}^+$», basta elegir $n = 3$, ya que $2^3 + 1 = 9 = 3 \\cdot 3$ no es primo.',
  },
  {
    id: 'fc-u3-5',
    unidadId: 'unidad-3',
    categoria: 'Contradicción',
    frente: '¿En qué consiste la **demostración por contradicción** (*Reductio ad absurdum*)?',
    reverso: 'Para demostrar $p \\to q$, se asume que $p \\land \\neg q$ es verdadera y se deriva una contradicción lógica.',
    ejemplo:
      'Probar «si $3n + 2$ es impar ($p$), entonces $n$ es impar ($q$)»:\n1) Suponemos $p \\land \\neg q$: $3n + 2$ es impar **y** $n$ es par ($n = 2k$).\n2) Sustituimos: $3(2k) + 2 = 2(3k + 1)$, luego $3n + 2$ sería **par** → contradicción con la hipótesis de que $3n + 2$ era impar.\n3) **Cierre:** como suponer $\\neg q$ ($n$ par) lleva a un absurdo, esa suposición es falsa; por tanto $q$ **debe ser verdadera** ($n$ es impar) y queda probado $p \\to q$.',
  },
  {
    id: 'fc-u3-6',
    unidadId: 'unidad-3',
    categoria: 'Contradicción',
    frente: 'Idea clave de la demostración de que $\\sqrt{2}$ es irracional',
    reverso: 'Suponer $\\sqrt{2} = a/b$ irreducible conduce a $a^2 = 2b^2 \\implies a$ par $\\implies b^2 = 2k^2 \\implies b$ par, contradiciendo que la fracción era irreducible.',
  },
  {
    id: 'fc-u3-7',
    unidadId: 'unidad-3',
    categoria: 'Contrarrecíproco',
    frente: '¿En qué consiste una **demostración por contrarrecíproco**?',
    reverso: 'En demostrar $p \\to q$ probando en su lugar la implicación lógicamente equivalente $\\neg q \\to \\neg p$.',
    ejemplo:
      'Probar «si $n^2$ es impar ($p$), entonces $n$ es impar ($q$)»:\n1) Planteamos $\\neg q \\to \\neg p$: «si $n$ es par, entonces $n^2$ es par».\n2) Si $n = 2k \\implies n^2 = 4k^2 = 2(2k^2)$, que es par.\n3) **Cierre:** como $\\neg q \\to \\neg p$ es verdadera y es equivalente a $p \\to q$, queda demostrado el enunciado original.',
  },
  {
    id: 'fc-u3-8',
    unidadId: 'unidad-3',
    categoria: 'Por casos',
    frente: '¿Cómo funciona una **demostración por casos** (demostración exhaustiva)?',
    reverso: 'Si $p = p_1 \\lor p_2 \\lor \\cdots \\lor p_n$, se prueba $p \\to q$ demostrando todas las implicaciones $(p_1 \\to q) \\land \\cdots \\land (p_n \\to q)$ sin omitir ningún caso.',
    ejemplo:
      'Probar que $n(n + 1)$ es par para todo $n \\in \\mathbb{Z}$:\n- **Caso 1 ($n$ par):** $n = 2k \\implies n(n + 1) = 2k(2k + 1) = 2[k(2k + 1)]$, que es par.\n- **Caso 2 ($n$ impar):** $n = 2k + 1$, así que $n + 1 = 2k + 2 = 2(k + 1)$. Sustituyendo en el producto: $n(n + 1) = (2k + 1) \\cdot 2(k + 1) = 2[(2k + 1)(k + 1)]$, que también es par.\n- **Cierre:** como todo entero $n$ es par o impar, $n(n + 1)$ es siempre par.',
  },
  {
    id: 'fc-u3-9',
    unidadId: 'unidad-3',
    categoria: 'Equivalencia',
    frente: '¿Cómo se demuestra un bicondicional $p \\leftrightarrow q$ y una equivalencia entre tres proposiciones?',
    reverso:
      '- **Bicondicional ($p \\leftrightarrow q$):** se prueban $(p \\to q)$ y $(q \\to p)$.\n- **Tres proposiciones (1), (2), (3):** basta probar el ciclo $(1) \\to (2) \\to (3) \\to (1)$.',
    ejemplo:
      'Para «$n$ es par $\\iff n^2$ es par»:\n- ($\\Rightarrow$) Directa: $n = 2k \\implies n^2 = 2(2k^2)$ par.\n- ($\\Leftarrow$) Contrarrecíproco: $n = 2k+1 \\implies n^2 = 2(2k^2+2k)+1$ impar.',
  },
  {
    id: 'fc-u3-10',
    unidadId: 'unidad-3',
    categoria: 'Existencia',
    frente: 'Diferencia entre **demostración constructiva** y **no constructiva** de $\\exists x P(x)$',
    reverso:
      '- **Constructiva:** exhibe un elemento concreto $a$ con $P(a)$ verdadera (ej. $p = 11$ para $2^p - 1 = 2047 = 23 \\cdot 89$).\n- **No constructiva:** prueba que existe sin exhibirlo (ej. por contradicción).',
  },
  {
    id: 'fc-u3-11',
    unidadId: 'unidad-3',
    categoria: 'Inducción Matemática',
    frente: 'Enuncia los dos pasos del **Principio de Inducción Matemática**',
    reverso:
      '1) **Paso Base:** probar $S(1)$ (o $S(n_0)$).\n2) **Paso Inductivo:** probar que para todo $n \\ge 1$, si $S(n)$ es verdadera (hipótesis de inducción), entonces $S(n + 1)$ es verdadera.',
    visual: 'induccion-domino',
  },
  {
    id: 'fc-u3-12',
    unidadId: 'unidad-3',
    categoria: 'Inducción Matemática',
    frente: '¿Por qué es imprescindible comprobar el **Paso Base** en inducción?',
    reverso: 'Porque el Paso Inductivo solo demuestra una implicación ($S(n) \\to S(n + 1)$); sin un primer caso verdadero $S(n_0)$, la cadena nunca arranca.',
    ejemplo: '$S(n): n = n + 1$ cumple el paso inductivo (sumando $1$ a ambos lados sale $n + 1 = n + 2$), pero es **falsa para todo $n$** porque falla el paso base ($1 \\neq 2$).',
  },
  {
    id: 'fc-u3-13',
    unidadId: 'unidad-3',
    categoria: 'Errores comunes',
    frente: '¿Por qué es erróneo escribir $n = 2k$ y $m = 2k$ para dos enteros pares $n$ y $m$?',
    reverso: 'Porque reutilizar la misma letra $k$ fuerza implícitamente $n = m$. Hay que usar variables distintas: $n = 2k_1$ y $m = 2k_2$.',
  },
  {
    id: 'fc-u3-14',
    unidadId: 'unidad-3',
    categoria: 'Errores comunes',
    frente: '¿Qué es el **razonamiento circular** y cuáles son los otros errores comunes en demostraciones?',
    reverso:
      '- **Razonamiento circular:** empezar asumiendo que $q$ es verdadera para probar $p \\to q$.\n- **Otros errores:** probar $\\forall x P(x)$ solo con ejemplos, reutilizar notación o acabar probando $p \\to p$.',
  },
];

const FLASHCARDS_U4: FlashcardItem[] = [
  {
    id: 'fc-u4-1',
    unidadId: 'unidad-4',
    categoria: 'Secuencias',
    frente: '¿Qué es una **secuencia** y cuándo es finita o infinita?',
    reverso: 'Es una función $s : D \\subseteq \\mathbb{Z} \\to \\mathbb{R}$, denotada $s_n$. Es **finita** si $D$ es finito, e **infinita** en caso contrario.',
  },
  {
    id: 'fc-u4-2',
    unidadId: 'unidad-4',
    categoria: 'Secuencias',
    frente: '¿Qué requisito imprescindible debe cumplir una **subsecuencia** de $s$?',
    reverso: 'Se obtiene eligiendo ciertos términos de $s$ conservando exactamente el **mismo orden** en que aparecen en $s$.',
  },
  {
    id: 'fc-u4-3',
    unidadId: 'unidad-4',
    categoria: 'Monotonía',
    frente: 'Diferencia entre **creciente** y **no decreciente** (y entre **decreciente** y **no creciente**)',
    reverso:
      '- **Creciente** ($s_i < s_j$) exige desigualdad estricta; **no decreciente** ($s_i \\le s_j$) permite términos iguales.\n- **Decreciente** ($s_i > s_j$) frente a **no creciente** ($s_i \\ge s_j$).',
    visual: 'secuencias-monotonia',
  },
  {
    id: 'fc-u4-4',
    unidadId: 'unidad-4',
    categoria: 'Monotonía (trampa)',
    frente: '¿Cómo se clasifica la secuencia de un único término $u : 100$?',
    reverso: 'Es **creciente, decreciente, no decreciente y no creciente** a la vez, porque no existen $i < j$ en $D$ y las cuatro implicaciones son verdaderas por vacuidad.',
  },
  {
    id: 'fc-u4-5',
    unidadId: 'unidad-4',
    categoria: 'Notación $\\sum$ y $\\prod$',
    frente: 'Define la **notación de suma (sigma)** y la **notación de producto**',
    reverso:
      '- **Suma:** $\\sum_{i=m}^n a_i := a_m + a_{m+1} + \\cdots + a_n$\n- **Producto:** $\\prod_{i=m}^n a_i := a_m \\cdot a_{m+1} \\cdots a_n$',
  },
  {
    id: 'fc-u4-6',
    unidadId: 'unidad-4',
    categoria: 'Relaciones binarias',
    frente: '¿Qué es una **relación binaria** $R$ de $X$ a $Y$ y cuál es su **inversa** $R^{-1}$?',
    reverso: '$R$ es cualquier subconjunto de $X \\times Y$ (si $(x, y) \\in R$, escribimos $xRy$). Su inversa es $R^{-1} = \\{(y, x) : (x, y) \\in R\\} \\subseteq Y \\times X$.',
  },
  {
    id: 'fc-u4-7',
    unidadId: 'unidad-4',
    categoria: 'Propiedades',
    frente: 'Enuncia las cuatro propiedades básicas de una relación $R$ en $X$',
    reverso:
      '- **Reflexiva:** $\\forall x,\\; xRx$\n- **Simétrica:** $xRy \\implies yRx$\n- **Antisimétrica:** $xRy \\land yRx \\implies x = y$\n- **Transitiva:** $xRy \\land yRz \\implies xRz$',
    visual: 'relaciones-propiedades',
  },
  {
    id: 'fc-u4-8',
    unidadId: 'unidad-4',
    categoria: 'Propiedades (trampa)',
    frente: '¿Puede una relación ser **simétrica y antisimétrica** a la vez? ¿Y por qué $x > y$ es antisimétrica?',
    reverso:
      '- **Sí:** la igualdad ($x = y$) es simétrica y antisimétrica a la vez.\n- **$x > y$ es antisimétrica por vacuidad**, porque nunca se cumple $x > y \\land y > x$.',
  },
  {
    id: 'fc-u4-9',
    unidadId: 'unidad-4',
    categoria: 'Órdenes',
    frente: '¿Qué diferencia un **orden parcial** de un **orden total**?',
    reverso:
      '- **Orden parcial:** reflexivo, antisimétrico y transitivo (puede tener pares incomparables, como «divide» en $\\mathbb{Z}^+$).\n- **Orden total:** exige además que **todo** par de elementos sea comparable ($x \\preceq y$ o $y \\preceq x$, como $\\le$).',
  },
  {
    id: 'fc-u4-10',
    unidadId: 'unidad-4',
    categoria: 'Equivalencia',
    frente: '¿Qué define una **relación de equivalencia** y qué es la **clase de equivalencia** $[a]$?',
    reverso: 'Es una relación **reflexiva, simétrica y transitiva**. Para cada $a \\in X$, su clase de equivalencia es $[a] = \\{x \\in X \\mid xRa\\}$, y las clases particionan $X$ en subconjuntos disjuntos.',
    visual: 'equivalencia-particion',
  },
  {
    id: 'fc-u4-11',
    unidadId: 'unidad-4',
    categoria: 'Conservación de propiedades',
    frente: 'Si $R$ y $S$ cumplen cierta propiedad, ¿qué conservan $R^{-1}$, $R \\cap S$ y $R \\cup S$?',
    reverso:
      '- $R$ transitiva $\\implies R^{-1}$ transitiva.\n- $R, S$ reflexivas $\\implies R \\cap S$ reflexiva.\n- $R, S$ simétricas $\\implies R \\cup S$ simétrica.\n- $R, S$ antisimétricas $\\implies R \\cap S$ antisimétrica.',
  },
  {
    id: 'fc-u4-12',
    unidadId: 'unidad-4',
    categoria: 'Ejemplos clave',
    frente: 'Clasifica la relación de igualdad ($x = y$) en $\\mathbb{Z}^+$ respecto a orden parcial, orden total y equivalencia',
    reverso: 'Es **orden parcial** y **relación de equivalencia** a la vez (cumple las 4 propiedades), pero **no es orden total** porque $1$ y $2$ son incomparables.',
  },
];

const FLASHCARDS_U5: FlashcardItem[] = [
  {
    id: 'fc-u5-1',
    unidadId: 'unidad-5',
    categoria: 'Permutaciones',
    frente: '¿Qué miden las **permutaciones** $P(n)$ y cuál es el caso base del factorial?',
    reverso: 'El número de formas de organizar todos los $n$ elementos distintos: $P(n) = n! = n \\cdot (n - 1) \\cdots 1$, con $0! = 1$. Ejemplo: $4$ amigos en fila $\\implies 4! = 24$.',
  },
  {
    id: 'fc-u5-2',
    unidadId: 'unidad-5',
    categoria: 'Variaciones',
    frente: '¿Cuándo se usan las **variaciones sin repetición** $V(n, k)$ y cuál es su fórmula?',
    reverso: 'Para selecciones **ordenadas** de $k$ elementos elegidos entre $n$ sin repetición: $V(n, k) = \\frac{n!}{(n - k)!} = n(n - 1)\\cdots(n - k + 1)$. Ejemplo: podios de $3$ entre $8$ velocistas $\\implies V(8, 3) = 336$.',
  },
  {
    id: 'fc-u5-3',
    unidadId: 'unidad-5',
    categoria: 'Combinaciones',
    frente: '¿Cuándo se usan las **combinaciones sin repetición** $C(n, k)$ y cómo se relacionan con el triángulo de Pascal?',
    reverso: 'Para selecciones **no ordenadas** de $k$ elementos distintos de $n$: $C(n, k) = \\binom{n}{k} = \\frac{n!}{k!(n - k)!}$. Cumplen la simetría $\\binom{n}{k} = \\binom{n}{n - k}$.',
  },
  {
    id: 'fc-u5-4',
    unidadId: 'unidad-5',
    categoria: 'Conteo con repetición',
    frente: 'Fórmula de las **permutaciones con repetición** $PR(n_1, \\dots, n_k)$',
    reverso: '$PR(n_1, \\dots, n_k) = \\dfrac{m!}{n_1! \\cdots n_k!}$, donde $m = n_1 + \\cdots + n_k$. Ejemplo: «MISSISSIPPI» $\\implies \\frac{11!}{1!\\,4!\\,4!\\,2!} = 34\\,650$.',
  },
  {
    id: 'fc-u5-5',
    unidadId: 'unidad-5',
    categoria: 'Conteo con repetición',
    frente: 'Fórmula de las **variaciones con repetición** $VR(n, k)$',
    reverso: '$VR(n, k) = n^k$ (importa el orden y se permiten repeticiones). Ejemplo: números de $4$ dígitos con $0$–$9$ $\\implies 10^4 = 10\\,000$.',
  },
  {
    id: 'fc-u5-6',
    unidadId: 'unidad-5',
    categoria: 'Conteo con repetición',
    frente: 'Fórmula de las **combinaciones con repetición** $CR(n, k)$',
    reverso: '$CR(n, k) = \\binom{n + k - 1}{k}$ (no importa el orden y se permiten repeticiones). Ejemplo: $8$ sabores de helado para $5$ amigos $\\implies CR(8, 5) = \\binom{12}{5} = 792$.',
  },
  {
    id: 'fc-u5-7',
    unidadId: 'unidad-5',
    categoria: 'Estrategia',
    frente: '¿Qué **tres preguntas** debes hacerte siempre para elegir la fórmula combinatoria correcta?',
    reverso:
      '**¿Orden? ¿Repetición? ¿Todos los elementos?**\n- Si entran todos: $P$ (sin rep.) o $PR$ (con rep.).\n- Si eliges $k$ de $n$ con orden: $V$ (sin rep.) o $VR$ (con rep.).\n- Si eliges $k$ de $n$ sin orden: $C$ (sin rep.) o $CR$ (con rep.).',
    visual: 'combinatoria-arbol',
  },
  {
    id: 'fc-u5-8',
    unidadId: 'unidad-5',
    categoria: 'Clásicos',
    frente: '¿Cuántas manos de póker de $5$ cartas existen en una baraja de $52$?',
    reverso: '$C(52, 5) = \\binom{52}{5} = 2\\,598\\,960$ (no importa el orden ni hay cartas repetidas).',
  },
  {
    id: 'fc-u5-9',
    unidadId: 'unidad-5',
    categoria: 'Clásicos',
    frente: '¿Cómo se plantea la **paradoja del cumpleaños** para $k$ personas ($n = 365$ días)?',
    reverso: 'Por complemento: $\\text{Prob}(365, k) = 1 - \\dfrac{V(365, k)}{VR(365, k)} = 1 - \\dfrac{365!}{(365 - k)!\\cdot 365^k}$. Para $k = 23$, vale $\\approx 0.507$.',
  },
  {
    id: 'fc-u5-10',
    unidadId: 'unidad-5',
    categoria: 'Clásicos',
    frente: '¿Cuántos partidos se juegan en un **torneo round-robin** de $n$ equipos?',
    reverso: '$C(n, 2) = \\binom{n}{2} = \\dfrac{n(n - 1)}{2}$, ya que cada partido único elige $2$ equipos de entre $n$ sin orden.',
  },
  {
    id: 'fc-u5-11',
    unidadId: 'unidad-5',
    categoria: 'Bolas en cajas',
    frente: 'Resume los 4 casos de colocar $k = 3$ bolas en $n = 5$ cajas diferentes',
    reverso:
      '- **Diferentes, máx. 1/caja:** $V(5,3) = 60$\n- **Iguales, máx. 1/caja:** $C(5,3) = 10$\n- **Diferentes, sin límite:** $VR(5,3) = 125$\n- **Iguales, sin límite:** $CR(5,3) = \\binom{7}{3} = 35$',
  },
  {
    id: 'fc-u5-12',
    unidadId: 'unidad-5',
    categoria: 'Simetría y complemento',
    frente: '¿Por qué un conjunto de $10$ elementos tiene tantos subconjuntos de $4$ como de $6$ elementos?',
    reverso: 'Por la simetría $\\binom{n}{k} = \\binom{n}{n - k}$: $\\binom{10}{4} = \\binom{10}{6} = 210$, pues elegir $4$ elementos equivale a dejar fuera exactamente $6$.',
  },
];

const FLASHCARDS_U6: FlashcardItem[] = [
  {
    id: 'fc-u6-1',
    unidadId: 'unidad-6',
    categoria: 'Definiciones',
    frente: 'Diferencia entre **grafo** $G = (V, E)$ y **digrafo** (grafo dirigido)',
    reverso:
      '- **Grafo:** cada arista conecta un par **no ordenado** de vértices.\n- **Digrafo:** cada arista conecta un par **ordenado** (con dirección).',
    visual: 'grafo-vs-digrafo',
  },
  {
    id: 'fc-u6-2',
    unidadId: 'unidad-6',
    categoria: 'Tipos de grafos',
    frente: '¿Qué define a un **grafo simple** y qué cota cumplen sus grados?',
    reverso: 'No tiene **aristas paralelas** ni **bucles**. Si tiene $n$ vértices, todo vértice satisface $0 \\le \\delta(v) \\le n - 1$.',
  },
  {
    id: 'fc-u6-3',
    unidadId: 'unidad-6',
    categoria: 'Tipos de grafos',
    frente: 'Define **grafo completo $K_n$** y **grafo bipartito completo $K_{m,n}$**',
    reverso:
      '- **$K_n$:** grafo simple con $n$ vértices y todas las $\\binom{n}{2}$ aristas posibles ($\\delta = n - 1$).\n- **$K_{m,n}$:** particiona en $V_1$ ($m$) y $V_2$ ($n$) con todas las $m \\cdot n$ aristas entre ambos conjuntos.',
    visual: 'grafo-kn-kmn',
  },
  {
    id: 'fc-u6-4',
    unidadId: 'unidad-6',
    categoria: 'Conectividad y ciclos',
    frente: 'Diferencia entre **camino simple**, **ciclo** y **ciclo simple**',
    reverso:
      '- **Camino simple:** sin vértices repetidos.\n- **Ciclo:** camino cerrado ($v_0 = v_k$, $k \\ge 1$) sin repetir aristas.\n- **Ciclo simple:** ciclo sin vértices repetidos salvo $v_0 = v_k$.',
  },
  {
    id: 'fc-u6-5',
    unidadId: 'unidad-6',
    categoria: 'Grado de un vértice',
    frente: '¿Qué es el grado $\\delta(v)$ y cuánto aporta un **bucle**?',
    reverso: 'Es el número de aristas incidentes en $v$. **Cada bucle cuenta como $2$**. Un vértice es par si $\\delta(v)$ es par e impar si $\\delta(v)$ es impar.',
    visual: 'grafo-grado-bucle',
  },
  {
    id: 'fc-u6-6',
    unidadId: 'unidad-6',
    categoria: 'Apretón de manos',
    frente: 'Enuncia el **Teorema del Apretón de Manos** y su corolario',
    reverso:
      '- **Teorema:** $\\sum_{v \\in V} \\delta(v) = 2m$ (siendo $m = |E|$ aristas).\n- **Corolario:** en cualquier grafo, el número de vértices con grado impar es siempre **par**.',
  },
  {
    id: 'fc-u6-7',
    unidadId: 'unidad-6',
    categoria: 'Ciclos',
    frente: 'Diferencia entre **camino/ciclo euleriano** y **camino/ciclo hamiltoniano**',
    reverso:
      '- **Euleriano:** recorre cada **arista** exactamente una vez.\n- **Hamiltoniano:** visita cada **vértice** exactamente una vez.\n- Es **ciclo** si comienza y termina en el mismo vértice.',
  },
  {
    id: 'fc-u6-8',
    unidadId: 'unidad-6',
    categoria: 'Teorema de Euler',
    frente: 'Enuncia las dos condiciones del **Teorema de Euler (1736)**',
    reverso:
      'En un grafo **conexo**:\n1) Existe **ciclo euleriano** $\\iff$ todos los vértices tienen grado par.\n2) Existe **camino euleriano (no ciclo)** $\\iff$ exactamente dos vértices tienen grado impar (origen y fin).',
    visual: 'grafo-euler',
  },
  {
    id: 'fc-u6-9',
    unidadId: 'unidad-6',
    categoria: 'Teorema de Euler',
    frente: '¿Cuándo contiene $K_{m,n}$ un ciclo de Euler?',
    reverso: 'Si y solo si **$m$ y $n$ son ambos enteros pares positivos**, pues $K_{m,n}$ es conexo y los grados de sus vértices son $n$ (en $V_1$) y $m$ (en $V_2$).',
  },
  {
    id: 'fc-u6-10',
    unidadId: 'unidad-6',
    categoria: 'Matriz de adyacencia',
    frente: '¿Cómo se construye la **matriz de adyacencia $A$** y qué mide $(A^n)_{i,j}$?',
    reverso:
      '- $a_{ij}$ ($i \\neq j$): número de aristas entre $i$ y $j$.\n- $a_{ii}$: **doble del número de bucles** en $i$ (la suma de la fila $i$ es $\\delta(v_i)$).\n- $(A^n)_{i,j}$: número de caminos de longitud $n$ entre $i$ y $j$.',
    visual: 'grafo-matriz-adyacencia',
  },
  {
    id: 'fc-u6-11',
    unidadId: 'unidad-6',
    categoria: 'Grafos planos',
    frente: '¿Qué es un **grafo plano** y qué afirma la **Fórmula de Euler**?',
    reverso: 'Un grafo es **plano** si puede dibujarse sin cruces de aristas. Si es plano y conexo, cumple $f = e - v + 2$ ($f$ caras, $e$ aristas, $v$ vértices).',
  },
  {
    id: 'fc-u6-12',
    unidadId: 'unidad-6',
    categoria: 'Grafos planos',
    frente: '¿Por qué son no planos $K_5$ y $K_{3,3}$, y qué dice la caracterización de planaridad?',
    reverso:
      '- **$K_5$:** incumple $e \\le 3v - 6$ ($10 > 9$).\n- **$K_{3,3}$** (sin triángulos): incumple $e \\le 2v - 4$ ($9 > 8$).\n- **Caracterización:** $G$ es plano $\\iff$ no contiene ningún subgrafo homeomorfo a $K_5$ ni a $K_{3,3}$.',
    visual: 'grafo-k5-k33',
  },
];

const ALL_FLASHCARDS: FlashcardItem[] = [
  ...FLASHCARDS_U1,
  ...FLASHCARDS_U2,
  ...FLASHCARDS_U3,
  ...FLASHCARDS_U4,
  ...FLASHCARDS_U5,
  ...FLASHCARDS_U6,
];

interface ParEmparejar {
  id: string;
  izquierda: string;
  derecha: string;
}

type ModoEmparejar =
  | 'leyes'
  | 'analogias'
  | 'conectivas_u2'
  | 'equivalencias_u2'
  | 'metodos_u3'
  | 'sistemas_u3'
  | 'secuencias_u4'
  | 'relaciones_u4'
  | 'formulas_u5'
  | 'clasicos_u5'
  | 'tipos_u6'
  | 'teoremas_u6';

const PARES_LEYES: ParEmparejar[] = [
  { id: 'ley-1', izquierda: '1. Leyes asociativas', derecha: '$(A \\cup B) \\cup C = A \\cup (B \\cup C)$' },
  { id: 'ley-2', izquierda: '2. Leyes conmutativas', derecha: '$A \\cup B = B \\cup A,\\; A \\cap B = B \\cap A$' },
  { id: 'ley-3', izquierda: '3. Leyes distributivas', derecha: '$A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$' },
  { id: 'ley-4', izquierda: '4. Leyes de identidad', derecha: '$A \\cup \\emptyset = A,\\; A \\cap U = A$' },
  { id: 'ley-5', izquierda: '5. Leyes del complemento', derecha: '$A \\cup \\overline{A} = U,\\; A \\cap \\overline{A} = \\emptyset$' },
  { id: 'ley-6', izquierda: '6. Leyes idempotentes', derecha: '$A \\cup A = A,\\; A \\cap A = A$' },
  { id: 'ley-7', izquierda: '7. Leyes de acotación', derecha: '$A \\cup U = U,\\; A \\cap \\emptyset = \\emptyset$' },
  { id: 'ley-8', izquierda: '8. Leyes de De Morgan', derecha: '$\\overline{(A \\cup B)} = \\overline{A} \\cap \\overline{B}$' },
];

const PARES_ANALOGIAS: ParEmparejar[] = [
  {
    id: 'an-1',
    izquierda: 'Biyectiva (uno a uno y sobre)',
    derecha: 'Asignar asientos en un teatro exitoso: cada persona obtiene un asiento y todos están ocupados.',
  },
  {
    id: 'an-2',
    izquierda: 'Inyectiva solamente (uno a uno)',
    derecha: 'Asignar taquillas en un gimnasio: cada persona obtiene una taquilla única, pero algunas quedan sin usar.',
  },
  {
    id: 'an-3',
    izquierda: 'Sobreyectiva solamente (sobre)',
    derecha: 'Múltiples llaves abren la misma puerta: cada puerta es abierta, pero algunas llaves son duplicados.',
  },
  {
    id: 'an-4',
    izquierda: 'Ni Inyectiva Ni Sobreyectiva',
    derecha: 'Asignar personas en mesas de un restaurante: algunas mesas están vacías y otras tienen varias personas.',
  },
];

const PARES_CONECTIVAS_U2: ParEmparejar[] = [
  { id: 'c2-1', izquierda: 'Conjunción ($p \\land q$)', derecha: 'Sólo es verdadera cuando $p$ y $q$ son ambas verdaderas.' },
  { id: 'c2-2', izquierda: 'Disyunción ($p \\lor q$)', derecha: 'O inclusivo: sólo es falsa cuando $p$ y $q$ son ambas falsas.' },
  { id: 'c2-3', izquierda: 'Condicional ($p \\to q$)', derecha: 'Sólo es falsa cuando el antecedente es $V$ y el consecuente es $F$.' },
  { id: 'c2-4', izquierda: 'Bicondicional ($p \\leftrightarrow q$)', derecha: 'Verdadera únicamente cuando $p$ y $q$ tienen el mismo valor de verdad.' },
  { id: 'c2-5', izquierda: 'Recíproca ($q \\to p$)', derecha: 'Invierte antecedente y consecuente; no equivale a $p \\to q$.' },
  { id: 'c2-6', izquierda: 'Contrapositiva ($\\neg q \\to \\neg p$)', derecha: 'Invierte y niega ambos términos; siempre equivale a $p \\to q$.' },
];

const PARES_EQUIVALENCIAS_U2: ParEmparejar[] = [
  { id: 'e2-1', izquierda: 'De Morgan (conjunción)', derecha: '$\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$' },
  { id: 'e2-2', izquierda: 'De Morgan (disyunción)', derecha: '$\\neg(p \\lor q) \\equiv \\neg p \\land \\neg q$' },
  { id: 'e2-3', izquierda: 'Negación del condicional', derecha: '$\\neg(p \\to q) \\equiv p \\land \\neg q$' },
  { id: 'e2-4', izquierda: 'Transposición / Contrapositiva', derecha: '$p \\to q \\equiv \\neg q \\to \\neg p$' },
  { id: 'e2-5', izquierda: 'De Morgan generalizada ($\\forall$)', derecha: '$\\neg(\\forall x P(x)) \\equiv \\exists x \\neg P(x)$' },
  { id: 'e2-6', izquierda: 'De Morgan generalizada ($\\exists$)', derecha: '$\\neg(\\exists x P(x)) \\equiv \\forall x \\neg P(x)$' },
];

const PARES_METODOS_U3: ParEmparejar[] = [
  { id: 'm3-1', izquierda: 'Demostración directa', derecha: 'Asumir $p$ verdadera y deducir directamente $q$.' },
  { id: 'm3-2', izquierda: 'Contraejemplo', derecha: 'Exhibir un $x$ del dominio donde $P(x)$ es falsa para refutar $\\forall x P(x)$.' },
  { id: 'm3-3', izquierda: 'Contradicción (*Reductio ad absurdum*)', derecha: 'Asumir $p \\land \\neg q$ verdadera y llegar a una contradicción.' },
  { id: 'm3-4', izquierda: 'Contrarrecíproco', derecha: 'Deducir $p \\to q$ demostrando la implicación equivalente $\\neg q \\to \\neg p$.' },
  { id: 'm3-5', izquierda: 'Demostración por casos', derecha: 'Para $p = p_1 \\lor \\cdots \\lor p_n$, demostrar $(p_1 \\to q) \\land \\cdots \\land (p_n \\to q)$.' },
  { id: 'm3-6', izquierda: 'Demostración de equivalencia', derecha: 'Demostrar $p \\leftrightarrow q$ probando $(p \\to q) \\land (q \\to p)$.' },
  { id: 'm3-7', izquierda: 'Inducción Matemática', derecha: 'Verificar el Paso Base $S(1)$ y el Paso Inductivo $S(n) \\to S(n + 1)$.' },
];

const PARES_SISTEMAS_U3: ParEmparejar[] = [
  { id: 's3-1', izquierda: 'Axioma', derecha: 'Proposición que se asume verdadera sin demostración.' },
  { id: 's3-2', izquierda: 'Término no definido', derecha: 'Concepto definido implícitamente por los axiomas (ej. punto, espacio muestral).' },
  { id: 's3-3', izquierda: 'Lema', derecha: 'Teorema auxiliar útil para demostrar otros teoremas.' },
  { id: 's3-4', izquierda: 'Corolario', derecha: 'Teorema que se sigue fácilmente de otro teorema ya demostrado.' },
  { id: 's3-5', izquierda: 'Demostración constructiva', derecha: 'Prueba $\\exists x P(x)$ exhibiendo explícitamente un elemento $a$ tal que $P(a)$.' },
  { id: 's3-6', izquierda: 'Razonamiento circular', derecha: 'Error lógico de comenzar asumiendo la conclusión $q$ al intentar probar $p \\to q$.' },
];

const PARES_SECUENCIAS_U4: ParEmparejar[] = [
  { id: 'seq4-1', izquierda: 'Secuencia creciente', derecha: '$\\forall i, j \\in D\\; ((i < j) \\to (s_i < s_j))$' },
  { id: 'seq4-2', izquierda: 'Secuencia decreciente', derecha: '$\\forall i, j \\in D\\; ((i < j) \\to (s_i > s_j))$' },
  { id: 'seq4-3', izquierda: 'Secuencia no decreciente', derecha: '$\\forall i, j \\in D\\; ((i < j) \\to (s_i \\le s_j))$' },
  { id: 'seq4-4', izquierda: 'Secuencia no creciente', derecha: '$\\forall i, j \\in D\\; ((i < j) \\to (s_i \\ge s_j))$' },
  { id: 'seq4-5', izquierda: 'Notación de suma (sigma)', derecha: '$\\sum_{i=m}^n a_i := a_m + a_{m+1} + \\cdots + a_n$' },
  { id: 'seq4-6', izquierda: 'Notación de producto', derecha: '$\\prod_{i=m}^n a_i := a_m \\cdot a_{m+1} \\cdots a_n$' },
];

const PARES_RELACIONES_U4: ParEmparejar[] = [
  { id: 'rel4-1', izquierda: 'Relación inversa $R^{-1}$', derecha: '$\\{(y, x) : (x, y) \\in R\\}$' },
  { id: 'rel4-2', izquierda: 'Propiedad reflexiva', derecha: '$\\forall x \\in X,\\; (x, x) \\in R$' },
  { id: 'rel4-3', izquierda: 'Propiedad antisimétrica', derecha: '$\\forall x, y \\in X,\\; (xRy \\land yRx) \\implies x = y$' },
  { id: 'rel4-4', izquierda: 'Orden parcial', derecha: 'Reflexiva, antisimétrica y transitiva (puede haber incomparables).' },
  { id: 'rel4-5', izquierda: 'Orden total', derecha: 'Orden parcial donde todo par de elementos es comparable.' },
  { id: 'rel4-6', izquierda: 'Relación de equivalencia', derecha: 'Reflexiva, simétrica y transitiva; particiona $X$ en clases $[a]$.' },
];

const PARES_FORMULAS_U5: ParEmparejar[] = [
  { id: 'f5-1', izquierda: 'Permutaciones sin repetición', derecha: '$P(n) = n!$ (todos los elementos, orden sí, rep. no)' },
  { id: 'f5-2', izquierda: 'Permutaciones con repetición', derecha: '$PR(n_1, \\dots, n_k) = \\dfrac{m!}{n_1! \\cdots n_k!}$ (todos, orden sí, rep. sí)' },
  { id: 'f5-3', izquierda: 'Variaciones sin repetición', derecha: '$V(n, k) = \\dfrac{n!}{(n - k)!}$ ($k$ de $n$, orden sí, rep. no)' },
  { id: 'f5-4', izquierda: 'Combinaciones sin repetición', derecha: '$C(n, k) = \\binom{n}{k} = \\dfrac{n!}{k!(n - k)!}$ ($k$ de $n$, orden no, rep. no)' },
  { id: 'f5-5', izquierda: 'Variaciones con repetición', derecha: '$VR(n, k) = n^k$ ($k$ de $n$, orden sí, rep. sí)' },
  { id: 'f5-6', izquierda: 'Combinaciones con repetición', derecha: '$CR(n, k) = \\binom{n + k - 1}{k}$ ($k$ de $n$, orden no, rep. sí)' },
];

const PARES_CLASICOS_U5: ParEmparejar[] = [
  { id: 'cl5-1', izquierda: 'Ordenar letras de «MISSISSIPPI»', derecha: '$PR(1, 4, 4, 2) = \\dfrac{11!}{1!\\,4!\\,4!\\,2!} = 34\\,650$' },
  { id: 'cl5-2', izquierda: 'Matrículas: $3$ letras + $3$ dígitos', derecha: '$VR(26, 3) \\cdot VR(10, 3) = 26^3 \\cdot 10^3 = 17\\,576\\,000$' },
  { id: 'cl5-3', izquierda: 'Mano de póker ($5$ cartas de $52$)', derecha: '$C(52, 5) = \\binom{52}{5} = 2\\,598\\,960$' },
  { id: 'cl5-4', izquierda: 'Comité de $4$ con al menos $1$ mujer ($6$M, $4$H)', derecha: '$\\binom{10}{4} - \\binom{4}{4} = 209$' },
  { id: 'cl5-5', izquierda: 'Paradoja del cumpleaños ($n = 365, k = 23$)', derecha: '$1 - \\dfrac{V(365, 23)}{VR(365, 23)} \\approx 0.507$' },
  { id: 'cl5-6', izquierda: 'Torneo round-robin de $n$ equipos', derecha: '$\\binom{n}{2} = \\dfrac{n(n - 1)}{2}$ partidos' },
];

const PARES_TIPOS_U6: ParEmparejar[] = [
  { id: 't6-1', izquierda: 'Grafo simple', derecha: 'Sin aristas paralelas ni bucles; cumple $0 \\le \\delta(v) \\le n - 1$.' },
  { id: 't6-2', izquierda: 'Digrafo (grafo dirigido)', derecha: 'Cada arista conecta un par ordenado de vértices.' },
  { id: 't6-3', izquierda: 'Grafo completo $K_n$', derecha: 'Grafo simple de $n$ vértices con una arista entre cada par ($\\binom{n}{2}$ aristas).' },
  { id: 't6-4', izquierda: 'Grafo bipartito completo $K_{m,n}$', derecha: 'Particiones de tamaños $m$ y $n$ con todas las $m \\cdot n$ aristas entre ambas.' },
  { id: 't6-5', izquierda: 'Grafo conexo', derecha: 'Existe un camino entre cualesquiera dos vértices del grafo.' },
  { id: 't6-6', izquierda: 'Grafo plano', derecha: 'Puede dibujarse en el plano sin ningún cruce de aristas.' },
];

const PARES_TEOREMAS_U6: ParEmparejar[] = [
  { id: 'th6-1', izquierda: 'Teorema del Apretón de Manos', derecha: '$\\sum_{v \\in V} \\delta(v) = 2m$ (el nº de vértices impares es siempre par).' },
  { id: 'th6-2', izquierda: 'Ciclo euleriano (Euler, 1736)', derecha: 'Grafo conexo donde todos los vértices tienen grado par.' },
  { id: 'th6-3', izquierda: 'Camino euleriano abierto', derecha: 'Grafo conexo con exactamente $2$ vértices de grado impar (origen y fin).' },
  { id: 'th6-4', izquierda: 'Potencia de adyacencia $(A^n)_{i,j}$', derecha: 'Número de caminos de longitud $n$ del vértice $i$ al vértice $j$.' },
  { id: 'th6-5', izquierda: 'Fórmula de Euler (grafos planos)', derecha: '$f = e - v + 2$ para todo grafo plano conexo.' },
  { id: 'th6-6', izquierda: 'Caracterización de planaridad', derecha: '$G$ es plano $\\iff$ no contiene subgrafo homeomorfo a $K_5$ ni a $K_{3,3}$.' },
];

const TABLEROS_EMPAREJAR: Array<{
  id: ModoEmparejar;
  unidadId: string;
  label: string;
  pares: ParEmparejar[];
}> = [
  { id: 'leyes', unidadId: 'unidad-1', label: 'U1 · 8 Leyes de conjuntos', pares: PARES_LEYES },
  { id: 'analogias', unidadId: 'unidad-1', label: 'U1 · Funciones ↔ Analogías', pares: PARES_ANALOGIAS },
  { id: 'conectivas_u2', unidadId: 'unidad-2', label: 'U2 · Conectivas lógicas', pares: PARES_CONECTIVAS_U2 },
  { id: 'equivalencias_u2', unidadId: 'unidad-2', label: 'U2 · Equivalencias y cuantificadores', pares: PARES_EQUIVALENCIAS_U2 },
  { id: 'metodos_u3', unidadId: 'unidad-3', label: 'U3 · Métodos de demostración', pares: PARES_METODOS_U3 },
  { id: 'sistemas_u3', unidadId: 'unidad-3', label: 'U3 · Sistemas matemáticos y errores', pares: PARES_SISTEMAS_U3 },
  { id: 'secuencias_u4', unidadId: 'unidad-4', label: 'U4 · Secuencias y notación', pares: PARES_SECUENCIAS_U4 },
  { id: 'relaciones_u4', unidadId: 'unidad-4', label: 'U4 · Propiedades y tipos de relaciones', pares: PARES_RELACIONES_U4 },
  { id: 'formulas_u5', unidadId: 'unidad-5', label: 'U5 · 6 Fórmulas combinatorias', pares: PARES_FORMULAS_U5 },
  { id: 'clasicos_u5', unidadId: 'unidad-5', label: 'U5 · Problemas clásicos de conteo', pares: PARES_CLASICOS_U5 },
  { id: 'tipos_u6', unidadId: 'unidad-6', label: 'U6 · Tipos de grafos y conceptos', pares: PARES_TIPOS_U6 },
  { id: 'teoremas_u6', unidadId: 'unidad-6', label: 'U6 · Teoremas y fórmulas de grafos', pares: PARES_TEOREMAS_U6 },
];

interface DemoConMeta {
  unidadNumero: number;
  ejercicioNumero: number;
  importante: boolean;
  apartado: ApartadoEjercicio;
}

export const JuegosView: React.FC<JuegosViewProps> = ({
  progreso,
  onActualizarProgreso,
  onRegistrarRespuestaPool,
}) => {
  const [unidadesActivas, setUnidadesActivas] = useState<string[]>(() =>
    obtenerUnidadesDisponibles()
  );
  const [juegoActivo, setJuegoActivo] = useState<SubJuego>('flashcards');

  // --- Estado Flashcards ---
  const flashcardsBase = useMemo(
    () => ALL_FLASHCARDS.filter((f) => unidadesActivas.includes(f.unidadId)),
    [unidadesActivas]
  );
  const [cards, setCards] = useState<FlashcardItem[]>(() =>
    ALL_FLASHCARDS.filter((f) => obtenerUnidadesDisponibles().includes(f.unidadId))
  );
  const [cardIdx, setCardIdx] = useState(0);
  const [volteada, setVolteada] = useState(false);

  useEffect(() => {
    setCards(flashcardsBase);
    setCardIdx(0);
    setVolteada(false);
  }, [flashcardsBase]);

  // --- Estado Racha V/F ---
  const preguntasVF = useMemo(
    () =>
      obtenerTodasLasPreguntas(unidadesActivas).filter((p) => p.tipo === 'verdadero_falso'),
    [unidadesActivas]
  );
  const [ordenVF, setOrdenVF] = useState<string[]>(() =>
    barajarArray(preguntasVF.map((p) => p.id))
  );
  const [vfIdx, setVfIdx] = useState(0);
  const [vfFeedback, setVfFeedback] = useState<{
    elegida: boolean;
    correcta: boolean;
  } | null>(null);

  useEffect(() => {
    setOrdenVF(barajarArray(preguntasVF.map((p) => p.id)));
    setVfIdx(0);
    setVfFeedback(null);
  }, [preguntasVF]);

  // --- Estado Emparejar ---
  const tablerosDisponibles = useMemo(
    () => TABLEROS_EMPAREJAR.filter((t) => unidadesActivas.includes(t.unidadId)),
    [unidadesActivas]
  );
  const [modoEmparejar, setModoEmparejar] = useState<ModoEmparejar>('leyes');
  const tableroActual =
    tablerosDisponibles.find((t) => t.id === modoEmparejar) ?? tablerosDisponibles[0] ?? TABLEROS_EMPAREJAR[0];
  const paresBase = tableroActual.pares;

  const [derechaBarajada, setDerechaBarajada] = useState<ParEmparejar[]>(() =>
    barajarArray(tableroActual.pares)
  );
  const [selIzq, setSelIzq] = useState<string | null>(null);
  const [emparejados, setEmparejados] = useState<string[]>([]);
  const [errorEmparejar, setErrorEmparejar] = useState<string | null>(null);
  const [intentosEmparejar, setIntentosEmparejar] = useState(0);

  useEffect(() => {
    if (!tablerosDisponibles.some((t) => t.id === modoEmparejar) && tablerosDisponibles[0]) {
      const primero = tablerosDisponibles[0];
      setModoEmparejar(primero.id);
      setDerechaBarajada(barajarArray(primero.pares));
      setSelIzq(null);
      setEmparejados([]);
      setErrorEmparejar(null);
      setIntentosEmparejar(0);
    }
  }, [tablerosDisponibles, modoEmparejar]);

  // --- Estado Constructor de Demostraciones ---
  const demostraciones = useMemo<DemoConMeta[]>(() => {
    return TEMARIO.unidades
      .filter((u) => u.disponible && unidadesActivas.includes(u.id))
      .flatMap((u) => {
        const ejs = EJERCICIOS_POR_UNIDAD[u.id]?.ejercicios ?? [];
        return ejs
          .filter((ej) => !ej.noHacer)
          .flatMap((ej) =>
            ej.apartados
              .filter((ap) => !ap.noHacer && Boolean(ap.pasosDemostracion))
              .map((apartado) => ({
                unidadNumero: u.numero,
                ejercicioNumero: ej.numero,
                importante: Boolean(ej.importante),
                apartado,
              }))
          );
      });
  }, [unidadesActivas]);

  const [demoId, setDemoId] = useState<string>(
    () => demostraciones[0]?.apartado.id ?? ''
  );
  const demoActual =
    demostraciones.find((d) => d.apartado.id === demoId) ?? demostraciones[0];

  const [pasosDisponibles, setPasosDisponibles] = useState<string[]>(() =>
    demoActual?.apartado.pasosDemostracion
      ? barajarArray(demoActual.apartado.pasosDemostracion.pasosOrdenados)
      : []
  );
  const [pasosConstruidos, setPasosConstruidos] = useState<string[]>([]);
  const [resultadoDemo, setResultadoDemo] = useState<'correcto' | 'incorrecto' | null>(null);

  useEffect(() => {
    if (!demostraciones.some((d) => d.apartado.id === demoId) && demostraciones[0]) {
      const primero = demostraciones[0];
      setDemoId(primero.apartado.id);
      setPasosDisponibles(
        primero.apartado.pasosDemostracion
          ? barajarArray(primero.apartado.pasosDemostracion.pasosOrdenados)
          : []
      );
      setPasosConstruidos([]);
      setResultadoDemo(null);
    }
  }, [demostraciones, demoId]);

  // --- Handlers ---
  const toggleUnidad = (id: string) => {
    setUnidadesActivas((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((u) => u !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const cambiarModoEmparejar = (nuevo: ModoEmparejar) => {
    const tab = TABLEROS_EMPAREJAR.find((t) => t.id === nuevo) ?? TABLEROS_EMPAREJAR[0];
    setModoEmparejar(tab.id);
    setDerechaBarajada(barajarArray(tab.pares));
    setSelIzq(null);
    setEmparejados([]);
    setErrorEmparejar(null);
    setIntentosEmparejar(0);
  };

  const intentarEmparejar = (idDer: string) => {
    if (!selIzq || emparejados.includes(idDer)) return;
    setIntentosEmparejar((n) => n + 1);
    if (selIzq === idDer) {
      const nuevos = [...emparejados, idDer];
      setEmparejados(nuevos);
      setSelIzq(null);
      setErrorEmparejar(null);
      if (nuevos.length === paresBase.length) {
        onActualizarProgreso((prev) => ({
          ...prev,
          emparejarCompletados: Array.from(new Set([...prev.emparejarCompletados, modoEmparejar])),
        }));
      }
    } else {
      setErrorEmparejar('Esa pareja no coincide. Revisa la definición e inténtalo de nuevo.');
    }
  };

  const seleccionarDemo = (id: string) => {
    setDemoId(id);
    const d = demostraciones.find((x) => x.apartado.id === id);
    setPasosDisponibles(
      d?.apartado.pasosDemostracion ? barajarArray(d.apartado.pasosDemostracion.pasosOrdenados) : []
    );
    setPasosConstruidos([]);
    setResultadoDemo(null);
  };

  const moverPaso = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pasosConstruidos.length) return;
    const next = [...pasosConstruidos];
    [next[idx], next[target]] = [next[target], next[idx]];
    setPasosConstruidos(next);
    setResultadoDemo(null);
  };

  const comprobarDemo = () => {
    if (!demoActual?.apartado.pasosDemostracion) return;
    const esperados = demoActual.apartado.pasosDemostracion.pasosOrdenados;
    const ok =
      pasosConstruidos.length === esperados.length &&
      pasosConstruidos.every((p, idx) => p === esperados[idx]);
    setResultadoDemo(ok ? 'correcto' : 'incorrecto');
    if (ok) {
      onActualizarProgreso((prev) => ({
        ...prev,
        demostracionesCompletadas: Array.from(
          new Set([...prev.demostracionesCompletadas, demoActual.apartado.id])
        ),
      }));
    }
  };

  const preguntaVFActual = useMemo(() => {
    if (preguntasVF.length === 0) return null;
    const idActual = ordenVF[vfIdx % ordenVF.length];
    return preguntasVF.find((p) => p.id === idActual) ?? preguntasVF[0];
  }, [preguntasVF, ordenVF, vfIdx]);

  const responderVF = (valor: boolean) => {
    if (!preguntaVFActual || vfFeedback) return;
    const correcta = preguntaVFActual.respuestaCorrecta === valor;
    setVfFeedback({ elegida: valor, correcta });
    onRegistrarRespuestaPool(preguntaVFActual.id, correcta);
    onActualizarProgreso((prev) => {
      const nuevaRacha = correcta ? prev.rachaActualVF + 1 : 0;
      return {
        ...prev,
        rachaActualVF: nuevaRacha,
        mejorRachaVF: Math.max(prev.mejorRachaVF, nuevaRacha),
      };
    });
  };

  const siguienteVF = () => {
    setVfFeedback(null);
    if (vfIdx + 1 >= ordenVF.length) {
      setOrdenVF(barajarArray(preguntasVF.map((p) => p.id)));
      setVfIdx(0);
    } else {
      setVfIdx((i) => i + 1);
    }
  };

  const cardActual = cards[cardIdx];

  const handleFlipCard = useCallback(() => {
    if (!cardActual) return;
    setVolteada((v) => !v);
    onActualizarProgreso((prev) => ({
      ...prev,
      flashcardsRevisadas: Array.from(
        new Set([...prev.flashcardsRevisadas, cardActual.id])
      ),
    }));
  }, [cardActual, onActualizarProgreso]);

  const handlePrevCard = useCallback(() => {
    setCardIdx((i) => (i - 1 + cards.length) % cards.length);
    setVolteada(false);
  }, [cards.length]);

  const handleNextCard = useCallback(() => {
    setCardIdx((i) => (i + 1) % cards.length);
    setVolteada(false);
  }, [cards.length]);

  const handleShuffleCards = useCallback(() => {
    setCards(barajarArray(flashcardsBase));
    setCardIdx(0);
    setVolteada(false);
  }, [flashcardsBase]);

  // Referencia de teoría usada para confirmar disponibilidad
  const tieneTeoria = unidadesActivas.some((u) => Boolean(TEORIA_POR_UNIDAD[u]));

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Cabecera */}
      <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Práctica lúdica sin cronómetro</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Mejor racha V/F: {progreso.mejorRachaVF}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Demostraciones completadas:{' '}
            {demostraciones.filter((d) => progreso.demostracionesCompletadas.includes(d.apartado.id)).length}
            /{demostraciones.length}
          </span>
        </div>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Juegos de repaso
        </h1>

        {/* Selector de unidades */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Unidades:
          </span>
          {TEMARIO.unidades.map((u) => {
            const seleccionada = unidadesActivas.includes(u.id);
            return (
              <button
                key={u.id}
                type="button"
                disabled={!u.disponible}
                onClick={() => u.disponible && toggleUnidad(u.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                  !u.disponible
                    ? 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : seleccionada
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600 cursor-pointer'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer'
                }`}
              >
                <span>Unidad {u.numero}</span>
                {!u.disponible && <Lock className="w-3 h-3" />}
              </button>
            );
          })}
        </div>

        {/* Selector de los 4 juegos */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
          {[
            { id: 'flashcards' as const, label: 'Flashcards' },
            { id: 'racha_vf' as const, label: 'Racha V/F' },
            { id: 'emparejar' as const, label: 'Emparejar' },
            { id: 'demostraciones' as const, label: 'Constructor de Demostraciones' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setJuegoActivo(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                juegoActivo === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= 1. FLASHCARDS ================= */}
      {juegoActivo === 'flashcards' && tieneTeoria && cardActual && (
        <FlashcardDeck
          cards={cards}
          cardIdx={cardIdx}
          volteada={volteada}
          revisadas={progreso.flashcardsRevisadas}
          onFlip={handleFlipCard}
          onPrev={handlePrevCard}
          onNext={handleNextCard}
          onShuffle={handleShuffleCards}
        />
      )}

      {/* ================= 2. RACHA VERDADERO / FALSO ================= */}
      {juegoActivo === 'racha_vf' && preguntaVFActual && (
        <div className="space-y-6 max-w-2xl mx-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Racha actual</p>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                {progreso.rachaActualVF}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Mejor racha histórica</p>
              <p className="font-mono text-2xl font-semibold text-sky-700 dark:text-sky-400 tabular-nums mt-1">
                {progreso.mejorRachaVF}
              </p>
            </div>
          </div>

          <div
            className={`rounded-xl border bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6 ${
              preguntaVFActual.importante
                ? 'border-amber-400/90 dark:border-amber-600/80'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {preguntaVFActual.importante && (
                <ImportanteBadge referencia={preguntaVFActual.ejercicioImportanteRef} />
              )}
              <span>{preguntaVFActual.subtema}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">Nivel {preguntaVFActual.dificultad}</span>
            </div>

            <div className="text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
              <MathText text={preguntaVFActual.enunciado} block />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Verdadero', valor: true },
                { label: 'Falso', valor: false },
              ].map((op) => {
                const elegida = vfFeedback?.elegida === op.valor;
                const esCorrecta = preguntaVFActual.respuestaCorrecta === op.valor;
                let estilo =
                  'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800';
                if (vfFeedback) {
                  if (esCorrecta) {
                    estilo =
                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                  } else if (elegida && !esCorrecta) {
                    estilo =
                      'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                  } else {
                    estilo = 'border-slate-200 dark:border-slate-800 opacity-60';
                  }
                }
                return (
                  <button
                    key={op.label}
                    type="button"
                    disabled={Boolean(vfFeedback)}
                    onClick={() => responderVF(op.valor)}
                    className={`py-3.5 px-4 text-sm font-semibold rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${estilo}`}
                  >
                    {op.label}
                  </button>
                );
              })}
            </div>

            {vfFeedback && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div
                  className={`flex items-center gap-2 text-sm font-semibold ${
                    vfFeedback.correcta
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {vfFeedback.correcta ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Correcto — racha aumentada</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      <span>Incorrecto — racha reiniciada a 0</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <MathText text={preguntaVFActual.explicacion} />
                </p>
                <button
                  type="button"
                  onClick={siguienteVF}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
                >
                  Siguiente afirmación
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= 3. EMPAREJAR ================= */}
      {juegoActivo === 'emparejar' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
              {tablerosDisponibles.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => cambiarModoEmparejar(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    tableroActual.id === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                Emparejados: {emparejados.length}/{paresBase.length} · Intentos: {intentosEmparejar}
              </span>
              <button
                type="button"
                onClick={() => cambiarModoEmparejar(modoEmparejar)}
                className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          {errorEmparejar && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-400">{errorEmparejar}</p>
          )}

          {emparejados.length === paresBase.length && (
            <div className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Tablero completado en {intentosEmparejar} intentos sin presión de reloj.
                </span>
              </div>
              <button
                type="button"
                onClick={() => cambiarModoEmparejar(modoEmparejar)}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-700 text-white cursor-pointer whitespace-nowrap"
              >
                Jugar de nuevo
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                1. Selecciona un concepto
              </p>
              {paresBase.map((p) => {
                const hecho = emparejados.includes(p.id);
                const activo = selIzq === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={hecho}
                    onClick={() => {
                      setSelIzq(p.id);
                      setErrorEmparejar(null);
                    }}
                    className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors ${
                      hecho
                        ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 cursor-default'
                        : activo
                          ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-slate-900 dark:text-slate-100 cursor-pointer'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-400 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">
                        <MathText text={p.izquierda} disableGlossaryRefs />
                      </span>
                      {hecho && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                2. Haz clic en su pareja correspondiente
              </p>
              {derechaBarajada.map((p) => {
                const hecho = emparejados.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={hecho || !selIzq}
                    onClick={() => intentarEmparejar(p.id)}
                    className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors ${
                      hecho
                        ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 cursor-default'
                        : selIzq
                          ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500 cursor-pointer'
                          : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <MathText text={p.derecha} disableGlossaryRefs />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= 4. CONSTRUCTOR DE DEMOSTRACIONES ================= */}
      {juegoActivo === 'demostraciones' && demoActual?.apartado.pasosDemostracion && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {demostraciones.map((d) => {
              const completada = progreso.demostracionesCompletadas.includes(d.apartado.id);
              const activa = d.apartado.id === demoActual.apartado.id;
              return (
                <button
                  key={d.apartado.id}
                  type="button"
                  onClick={() => seleccionarDemo(d.apartado.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    activa
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>
                    U{d.unidadNumero} · Ej. {d.ejercicioNumero}
                    {d.apartado.letra}
                  </span>
                  {d.importante && <ImportanteBadge size="xs" />}
                  {completada && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          <div
            className={`rounded-xl border bg-white dark:bg-slate-900 p-5 md:p-6 space-y-5 ${
              demoActual.importante
                ? 'border-amber-400/90 dark:border-amber-600/80'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {demoActual.apartado.pasosDemostracion.tipo === 'demostracion'
                    ? 'Demostración formal'
                    : 'Refutación por contraejemplo'}{' '}
                  · Unidad {demoActual.unidadNumero} · Ejercicio {demoActual.ejercicioNumero}
                  {demoActual.apartado.letra}
                </span>
                {demoActual.importante && <ImportanteBadge />}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                <MathText text={demoActual.apartado.pasosDemostracion.titulo} />
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Banco de pasos desordenados */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Pasos disponibles (haz clic para añadir a tu demostración)
                </p>
                {pasosDisponibles.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 py-6 text-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
                    Todos los pasos están colocados. Comprueba el orden lógico.
                  </p>
                ) : (
                  pasosDisponibles.map((paso, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPasosConstruidos((prev) => [...prev, paso]);
                        setPasosDisponibles((prev) => prev.filter((_, i) => i !== idx));
                        setResultadoDemo(null);
                      }}
                      className="w-full text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 hover:border-sky-500 text-sm text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      <MathText text={paso} disableGlossaryRefs />
                    </button>
                  ))
                )}
              </div>

              {/* Secuencia construida por el estudiante */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Tu orden lógico ({pasosConstruidos.length}/
                    {demoActual.apartado.pasosDemostracion.pasosOrdenados.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => seleccionarDemo(demoActual.apartado.id)}
                    className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Reiniciar pasos
                  </button>
                </div>

                {pasosConstruidos.length === 0 ? (
                  <div className="py-10 text-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
                    Selecciona pasos de la izquierda para construir la secuencia ordenada.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {pasosConstruidos.map((paso, idx) => {
                      const pasoCorrecto =
                        resultadoDemo &&
                        demoActual.apartado.pasosDemostracion!.pasosOrdenados[idx] === paso;
                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg border text-sm flex items-start justify-between gap-3 ${
                            resultadoDemo
                              ? pasoCorrecto
                                ? 'border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/25'
                                : 'border-rose-400 bg-rose-50/60 dark:bg-rose-950/25'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                          }`}
                        >
                          <div className="flex gap-2.5">
                            <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 mt-0.5 tabular-nums">
                              {idx + 1}.
                            </span>
                            <span className="text-slate-800 dark:text-slate-200 leading-relaxed">
                              <MathText text={paso} />
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label="Subir paso"
                              onClick={() => moverPaso(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Bajar paso"
                              onClick={() => moverPaso(idx, 1)}
                              disabled={idx === pasosConstruidos.length - 1}
                              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Quitar paso"
                              onClick={() => {
                                setPasosDisponibles((prev) => [...prev, paso]);
                                setPasosConstruidos((prev) => prev.filter((_, i) => i !== idx));
                                setResultadoDemo(null);
                              }}
                              className="p-1 text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={pasosDisponibles.length > 0}
                    onClick={comprobarDemo}
                    className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Comprobar demostración
                  </button>

                  {resultadoDemo === 'correcto' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Demostración lógicamente correcta
                    </span>
                  )}
                  {resultadoDemo === 'incorrecto' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                      <XCircle className="w-4 h-4" />
                      Algún paso está fuera de orden (revisa los marcados en rojo)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nota silenciosa para referencia de MathFormula si se necesitara */}
      <span className="sr-only">
        <MathFormula formula="A \subseteq B" />
      </span>
    </div>
  );
};
