import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import type { DificultadPregunta, PreguntaPool, TipoPregunta } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIFICULTADES_VALIDAS: DificultadPregunta[] = ['basico', 'medio', 'trampa'];
const TIPOS_VALIDOS: TipoPregunta[] = ['multiple', 'verdadero_falso', 'respuesta_corta'];
const ASIGNATURA_ID_REGEX = /^[a-z0-9-]+$/;

interface TemarioServidorRaw {
  asignatura: string;
  grado: string;
  universidad: string;
  profesor: string;
  unidades: Array<{
    id: string;
    disponible: boolean;
  }>;
}

interface TeoriaBloqueRaw {
  titulo?: string;
  tipo?: string;
  contenido?: string;
  fueraDeExamen?: boolean;
}

interface TeoriaSeccionRaw {
  titulo?: string;
  resumen?: string;
  bloques?: TeoriaBloqueRaw[];
}

interface TeoriaUnidadRaw {
  unidadId: string;
  titulo: string;
  secciones?: TeoriaSeccionRaw[];
}

const temarioServidorCache = new Map<string, TemarioServidorRaw>();
const resumenTemarioCache = new Map<string, string>();

function cargarTemarioAsignatura(asignaturaId: string): TemarioServidorRaw | null {
  if (!ASIGNATURA_ID_REGEX.test(asignaturaId)) return null;
  const cached = temarioServidorCache.get(asignaturaId);
  if (cached) return cached;

  const filePath = path.resolve(
    __dirname,
    'src',
    'data',
    'asignaturas',
    asignaturaId,
    'temario.json'
  );
  if (!fs.existsSync(filePath)) return null;

  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as TemarioServidorRaw;
    temarioServidorCache.set(asignaturaId, raw);
    return raw;
  } catch {
    return null;
  }
}

function cargarResumenUnidad(asignaturaId: string, unidadId: string): string {
  const cacheKey = `${asignaturaId}:${unidadId}`;
  const cached = resumenTemarioCache.get(cacheKey);
  if (cached) return cached;

  const filePath = path.resolve(
    __dirname,
    'src',
    'data',
    'asignaturas',
    asignaturaId,
    'unidades',
    `${unidadId}-teoria.json`
  );
  if (!fs.existsSync(filePath)) {
    const poolPath = path.resolve(
      __dirname,
      'src',
      'data',
      'asignaturas',
      asignaturaId,
      'pools',
      `${unidadId}-pool.json`
    );
    if (!fs.existsSync(poolPath)) return unidadId;
    try {
      const poolRaw = JSON.parse(fs.readFileSync(poolPath, 'utf-8')) as {
        preguntas?: Array<{ subtema?: string }>;
      };
      const subtemas = Array.from(
        new Set((poolRaw.preguntas ?? []).map((p) => p.subtema).filter(Boolean))
      );
      const texto = `### ${unidadId}\n- Subtemas oficiales del banco de examen: ${subtemas.join('; ')}`;
      resumenTemarioCache.set(cacheKey, texto);
      return texto;
    } catch {
      return unidadId;
    }
  }

  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as TeoriaUnidadRaw;
    const lineas: string[] = [`### ${raw.titulo} (id: ${raw.unidadId})`];
    for (const sec of raw.secciones ?? []) {
      const conceptos = (sec.bloques ?? [])
        .filter((b) => !b.fueraDeExamen && b.titulo)
        .map((b) => b.titulo)
        .slice(0, 10);
      lineas.push(`- ${sec.titulo ?? ''}: ${sec.resumen ?? ''}`);
      if (conceptos.length > 0) {
        lineas.push(`  Conceptos clave: ${conceptos.join('; ')}`);
      }
    }
    const texto = lineas.join('\n');
    resumenTemarioCache.set(cacheKey, texto);
    return texto;
  } catch {
    return unidadId;
  }
}

function esOpcionSoloNumerica(texto: string): boolean {
  const limpio = texto.replace(/\$/g, '').replace(/\s+/g, '').trim();
  return /^-?\d+([.,/]\d+)?%?$/.test(limpio);
}

function crearClienteGemini(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface OpcionDetalleRaw {
  texto: string;
  esCorrecta: boolean;
  explicacionSiIncorrecta: string;
}

interface PreguntaGeneradaRaw {
  unidadId: string;
  subtema: string;
  dificultad: DificultadPregunta;
  tipo: TipoPregunta;
  enunciado: string;
  opcionesDetalle?: OpcionDetalleRaw[];
  respuestaBooleana?: boolean;
  respuestaCorta?: string;
  respuestasAceptadas?: string[];
  explicacion: string;
}

function normalizarPreguntaGenerada(
  raw: PreguntaGeneradaRaw,
  unidadesPermitidas: Set<string>,
  dificultadesPermitidas: DificultadPregunta[],
  tiposPermitidos: TipoPregunta[],
  index: number
): PreguntaPool | null {
  if (!raw || typeof raw !== 'object') return null;

  const unidadId = unidadesPermitidas.has(raw.unidadId)
    ? raw.unidadId
    : Array.from(unidadesPermitidas)[index % unidadesPermitidas.size];

  const dificultad: DificultadPregunta = dificultadesPermitidas.includes(raw.dificultad)
    ? raw.dificultad
    : dificultadesPermitidas[index % dificultadesPermitidas.length];

  const tipo: TipoPregunta = tiposPermitidos.includes(raw.tipo)
    ? raw.tipo
    : tiposPermitidos[0];

  const enunciado = typeof raw.enunciado === 'string' ? raw.enunciado.trim() : '';
  const subtema = typeof raw.subtema === 'string' && raw.subtema.trim() ? raw.subtema.trim() : 'Temario oficial';
  const explicacion = typeof raw.explicacion === 'string' ? raw.explicacion.trim() : '';

  if (!enunciado || !explicacion) return null;

  const id = `gen-ai-${unidadId}-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 6)}`;

  if (tipo === 'multiple') {
    const detalle = Array.isArray(raw.opcionesDetalle) ? raw.opcionesDetalle : [];
    const opcionesLimpias: OpcionDetalleRaw[] = [];
    const textosVistos = new Set<string>();

    for (const item of detalle) {
      const texto = typeof item?.texto === 'string' ? item.texto.trim() : '';
      if (!texto || textosVistos.has(texto)) continue;
      textosVistos.add(texto);
      opcionesLimpias.push({
        texto,
        esCorrecta: Boolean(item.esCorrecta),
        explicacionSiIncorrecta:
          typeof item.explicacionSiIncorrecta === 'string'
            ? item.explicacionSiIncorrecta.trim()
            : '',
      });
    }

    const correctas = opcionesLimpias.filter((o) => o.esCorrecta);
    if (opcionesLimpias.length < 3 || correctas.length !== 1) return null;

    const correcta = correctas[0].texto;
    const opciones = opcionesLimpias.slice(0, 4).map((o) => o.texto);
    if (!opciones.includes(correcta)) {
      opciones[0] = correcta;
    }

    const todasNumericas = opciones.every(esOpcionSoloNumerica);
    const explicacionesOpciones: Record<string, string> = {};

    if (!todasNumericas) {
      for (const item of opcionesLimpias) {
        if (!item.esCorrecta && opciones.includes(item.texto) && item.explicacionSiIncorrecta) {
          explicacionesOpciones[item.texto] = item.explicacionSiIncorrecta;
        }
      }
    }

    return {
      id,
      unidadId,
      subtema,
      dificultad,
      tipo: 'multiple',
      enunciado,
      opciones,
      respuestaCorrecta: correcta,
      explicacion,
      ...(Object.keys(explicacionesOpciones).length > 0 ? { explicacionesOpciones } : {}),
      generada: true,
    };
  }

  if (tipo === 'verdadero_falso') {
    if (typeof raw.respuestaBooleana !== 'boolean') return null;
    return {
      id,
      unidadId,
      subtema,
      dificultad,
      tipo: 'verdadero_falso',
      enunciado,
      respuestaCorrecta: raw.respuestaBooleana,
      explicacion,
      generada: true,
    };
  }

  // respuesta_corta
  const respuestaCorta =
    typeof raw.respuestaCorta === 'string' ? raw.respuestaCorta.trim() : '';
  if (!respuestaCorta) return null;

  const aceptadasSet = new Set<string>([respuestaCorta]);
  if (Array.isArray(raw.respuestasAceptadas)) {
    for (const alt of raw.respuestasAceptadas) {
      if (typeof alt === 'string' && alt.trim()) {
        aceptadasSet.add(alt.trim());
      }
    }
  }

  return {
    id,
    unidadId,
    subtema,
    dificultad,
    tipo: 'respuesta_corta',
    enunciado,
    respuestaCorrecta: respuestaCorta,
    respuestasAceptadas: Array.from(aceptadasSet),
    explicacion,
    generada: true,
  };
}

function mapearErrorGemini(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403') || lower.includes('401')) {
    return {
      status: 403,
      message:
        'La clave de API de Gemini no es válida o no tiene permisos. Comprueba tu clave en el panel Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Se ha alcanzado el límite temporal de peticiones de la API de Gemini. Espera unos segundos e inténtalo de nuevo.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'El modelo solicitado no está disponible en este momento.',
    };
  }

  return {
    status: 500,
    message: `No se pudieron generar las preguntas en este momento: ${msg}`,
  };
}

const PREGUNTAS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    preguntas: {
      type: 'array',
      description: 'Lista de preguntas generadas para el test de Matemáticas Discretas.',
      items: {
        type: 'object',
        properties: {
          unidadId: {
            type: 'string',
            description: 'ID exacto de la unidad, por ejemplo unidad-1, unidad-2, ..., unidad-6.',
          },
          subtema: {
            type: 'string',
            description: 'Subtema concreto del temario oficial (máx. 6 palabras).',
          },
          dificultad: {
            type: 'string',
            enum: ['basico', 'medio', 'trampa'],
          },
          tipo: {
            type: 'string',
            enum: ['multiple', 'verdadero_falso', 'respuesta_corta'],
          },
          enunciado: {
            type: 'string',
            description: 'Enunciado claro en español usando LaTeX entre $...$ para fórmulas.',
          },
          opcionesDetalle: {
            type: 'array',
            description:
              'Obligatorio cuando tipo es multiple: exactamente 4 opciones, 1 con esCorrecta=true y 3 con esCorrecta=false. Vacío si tipo no es multiple.',
            items: {
              type: 'object',
              properties: {
                texto: { type: 'string' },
                esCorrecta: { type: 'boolean' },
                explicacionSiIncorrecta: {
                  type: 'string',
                  description:
                    'Si esCorrecta es false y las opciones no son meros números sueltos, explica en 1 frase concisa por qué esta opción es incorrecta. Si esCorrecta es true o todas las opciones son números simples, deja cadena vacía "".',
                },
              },
              required: ['texto', 'esCorrecta', 'explicacionSiIncorrecta'],
            },
          },
          respuestaBooleana: {
            type: 'boolean',
            description: 'Obligatorio cuando tipo es verdadero_falso.',
          },
          respuestaCorta: {
            type: 'string',
            description: 'Respuesta breve exacta (idealmente un número o expresión muy corta) cuando tipo es respuesta_corta.',
          },
          respuestasAceptadas: {
            type: 'array',
            items: { type: 'string' },
            description: 'Variantes equivalentes aceptadas para respuesta_corta.',
          },
          explicacion: {
            type: 'string',
            description: 'Explicación didáctica concisa de por qué la respuesta correcta es válida, con fórmulas en LaTeX $...$.',
          },
        },
        required: ['unidadId', 'subtema', 'dificultad', 'tipo', 'enunciado', 'explicacion'],
      },
    },
  },
  required: ['preguntas'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/generar-preguntas', async (req, res) => {
    const ai = crearClienteGemini();
    if (!ai) {
      res.status(503).json({
        error:
          'No hay una clave GEMINI_API_KEY configurada en el servidor. Revisa el panel Settings > Secrets para activar la generación personalizada.',
      });
      return;
    }

    const body = (req.body ?? {}) as {
      asignaturaId?: unknown;
      unidades?: unknown;
      dificultades?: unknown;
      cantidad?: unknown;
      tipos?: unknown;
      promptUsuario?: unknown;
      enunciadosExistentes?: unknown;
    };

    const asignaturaId =
      typeof body.asignaturaId === 'string' && body.asignaturaId.trim()
        ? body.asignaturaId.trim()
        : 'matematicas-discretas';

    const temarioAsignatura = cargarTemarioAsignatura(asignaturaId);
    if (!temarioAsignatura) {
      res.status(400).json({ error: 'Asignatura no válida o sin temario configurado.' });
      return;
    }

    const unidadesValidas = new Set(
      (temarioAsignatura.unidades ?? []).filter((u) => u.disponible).map((u) => u.id)
    );

    const unidades = Array.isArray(body.unidades)
      ? body.unidades.filter((u): u is string => typeof u === 'string' && unidadesValidas.has(u))
      : [];

    if (unidades.length === 0) {
      res.status(400).json({ error: 'Debes seleccionar al menos una unidad válida.' });
      return;
    }

    const dificultades = Array.isArray(body.dificultades)
      ? body.dificultades.filter(
          (d): d is DificultadPregunta =>
            typeof d === 'string' && DIFICULTADES_VALIDAS.includes(d as DificultadPregunta)
        )
      : [];

    const dificultadesFinales: DificultadPregunta[] =
      dificultades.length > 0 ? dificultades : ['basico', 'medio', 'trampa'];

    const tipos = Array.isArray(body.tipos)
      ? body.tipos.filter(
          (t): t is TipoPregunta =>
            typeof t === 'string' && TIPOS_VALIDOS.includes(t as TipoPregunta)
        )
      : [];

    const tiposFinales: TipoPregunta[] =
      tipos.length > 0 ? tipos : ['multiple', 'verdadero_falso', 'respuesta_corta'];

    const cantidadNum = Number(body.cantidad);
    const cantidad = Number.isFinite(cantidadNum)
      ? Math.max(1, Math.min(20, Math.round(cantidadNum)))
      : 8;

    const promptUsuario =
      typeof body.promptUsuario === 'string' ? body.promptUsuario.trim().slice(0, 600) : '';

    const enunciadosExistentes = Array.isArray(body.enunciadosExistentes)
      ? body.enunciadosExistentes
          .filter((e): e is string => typeof e === 'string' && e.trim().length > 0)
          .slice(0, 35)
      : [];

    const contextoTemario = unidades.map((u) => cargarResumenUnidad(asignaturaId, u)).join('\n\n');

    const systemInstruction = `Eres profesor universitario de ${temarioAsignatura.asignatura} (${temarioAsignatura.grado}, ${temarioAsignatura.universidad}, apuntes de ${temarioAsignatura.profesor}).
Tu tarea es redactar preguntas de examen rigurosas, originales y 100% verificadas en español.

REGLAS ESTRICTAS:
1. Ciñete exclusivamente a los contenidos del temario proporcionado. No introduzcas conceptos fuera de programa ni contenido externo.
2. Nunca menciones números de diapositivas, páginas ni referencias internas.
3. Verifica dos veces cada afirmación, definición o cálculo antes de fijar la respuesta correcta.
4. Si la pregunta incluye expresiones matemáticas, usa sintaxis LaTeX estándar delimitada por signos de dólar simples ($...$), escapando correctamente las barras invertidas en JSON.
5. Para preguntas de tipo "multiple":
   - Incluye exactamente 4 opciones distintas, con exactamente 1 opción con "esCorrecta": true y 3 con "esCorrecta": false.
   - Si las opciones son conceptuales, fórmulas o expresiones (no simples números sueltos), rellena obligatoriamente "explicacionSiIncorrecta" en las 3 opciones falsas explicando en 1 frase clara por qué esa opción concreta es errónea.
   - Si las 4 opciones son únicamente números sueltos (ej. "12", "24", "36", "48"), deja "explicacionSiIncorrecta" como "" y pon el cálculo completo en "explicacion".
6. Para preguntas de tipo "respuesta_corta", el enunciado debe pedir una respuesta breve e inequívoca, indicando el formato esperado entre paréntesis si procede.
7. Nivel de dificultad:
   - "basico": definición directa o aplicación inmediata en 1 paso.
   - "medio": aplicación en 2-3 pasos o clasificación con detalle.
   - "trampa": matices típicos de examen donde es fácil equivocarse.
8. Reparte las preguntas de forma equilibrada entre las unidades seleccionadas y respeta estrictamente las dificultades, tipos y el prompt personalizado del estudiante.`;

    const userInput = [
      `Genera exactamente ${cantidad} preguntas nuevas de ${temarioAsignatura.asignatura}.`,
      `Unidades permitidas (usa exactamente estos IDs en unidadId): ${unidades.join(', ')}.`,
      `Dificultades permitidas: ${dificultadesFinales.join(', ')}.`,
      `Tipos de pregunta permitidos: ${tiposFinales.join(', ')}.`,
      promptUsuario
        ? `Instrucciones específicas del estudiante (prioridad alta, respetando el temario): "${promptUsuario}"`
        : 'Sin instrucciones adicionales: combina variedad de subtemas representativos de examen.',
      '',
      'TEMARIO OFICIAL DE LAS UNIDADES SELECCIONADAS:',
      contextoTemario,
      enunciadosExistentes.length > 0
        ? `\nEVITA REPETIR O PARAFRASEAR ESTOS ENUNCIADOS YA EXISTENTES:\n${enunciadosExistentes.map((e) => `- ${e}`).join('\n')}`
        : '',
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userInput,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: PREGUNTAS_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'El modelo devolvió una respuesta vacía. Inténtalo de nuevo.',
        });
        return;
      }

      let parsed: { preguntas?: PreguntaGeneradaRaw[] };
      try {
        parsed = JSON.parse(rawText) as { preguntas?: PreguntaGeneradaRaw[] };
      } catch {
        res.status(502).json({
          error: 'La respuesta recibida no tuvo un formato JSON válido. Inténtalo de nuevo.',
        });
        return;
      }

      const listaRaw = Array.isArray(parsed.preguntas) ? parsed.preguntas : [];
      const unidadesSet = new Set(unidades);
      const vistos = new Set(enunciadosExistentes.map((e) => e.trim().toLowerCase()));
      const preguntasValidas: PreguntaPool[] = [];

      listaRaw.forEach((item, idx) => {
        const norm = normalizarPreguntaGenerada(
          item,
          unidadesSet,
          dificultadesFinales,
          tiposFinales,
          idx
        );
        if (!norm) return;
        const clave = norm.enunciado.trim().toLowerCase();
        if (vistos.has(clave)) return;
        vistos.add(clave);
        preguntasValidas.push(norm);
      });

      if (preguntasValidas.length === 0) {
        res.status(502).json({
          error:
            'No se pudieron validar preguntas nuevas con esos criterios. Prueba a ajustar las instrucciones e inténtalo de nuevo.',
        });
        return;
      }

      res.json({ preguntas: preguntasValidas });
    } catch (err) {
      const mapped = mapearErrorGemini(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
