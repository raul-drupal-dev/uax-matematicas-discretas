import type { FlashcardVisualId } from './components/FlashcardVisual';

export type ModuloActivo = 'temario' | 'ejercicios' | 'juegos' | 'tests' | 'glosario';

export type CursoNumero = 1 | 2 | 3 | 4;

export interface CursoInfo {
  numero: CursoNumero;
  nombre: string;
  etiquetaCorta: string;
  descripcion: string;
}

export interface FlashcardItem {
  id: string;
  unidadId: string;
  categoria: string;
  frente: string;
  reverso: string;
  ejemplo?: string;
  visual?: FlashcardVisualId;
}

export interface ParEmparejar {
  id: string;
  izquierda: string;
  derecha: string;
}

export interface TableroEmparejar {
  id: string;
  unidadId: string;
  label: string;
  pares: ParEmparejar[];
}

export interface JuegosAsignaturaData {
  flashcards: FlashcardItem[];
  tablerosEmparejar: TableroEmparejar[];
}

export type AcentoAsignatura = 'sky' | 'emerald' | 'indigo' | 'amber' | 'rose' | 'violet';

export interface AsignaturaMeta {
  id: string;
  curso: CursoNumero;
  cuatrimestre?: 1 | 2;
  nombre: string;
  nombreMarca: string;
  descripcion: string;
  grado: string;
  universidad: string;
  profesor: string;
  storageKey: string;
  acento: AcentoAsignatura;
  modulosActivos: ModuloActivo[];
}

export interface AsignaturaData {
  meta: AsignaturaMeta;
  temario: TemarioData;
  glosario: GlosarioData;
  teoriaPorUnidad: Record<string, UnidadTeoriaData>;
  ejerciciosPorUnidad: Record<string, UnidadEjerciciosData>;
  poolPorUnidad: Record<string, UnidadPoolData>;
  juegos: JuegosAsignaturaData;
}

export interface ConfigExamen {
  duracionMinutos: number;
  preguntasTest: number;
  preguntasPorUnidad: number;
  ejerciciosPracticos: number;
  criterioDominioAciertosSeguidos: number;
}

export interface UnidadIndice {
  id: string;
  numero: number;
  titulo: string;
  subtitulo: string;
  disponible: boolean;
  estado: string;
  totalDiapositivas?: number;
  totalEjercicios?: number;
}

export interface TemarioData {
  asignatura: string;
  grado: string;
  universidad: string;
  profesor: string;
  fechaMaterial: string;
  configExamen: ConfigExamen;
  unidades: UnidadIndice[];
}

export type TipoBloqueTeoria =
  | 'definicion'
  | 'teorema'
  | 'ejemplo'
  | 'nota'
  | 'tabla'
  | 'leyes'
  | 'diagrama';

export interface SubEjemploResuelto {
  etiqueta: string;
  enunciado: string;
  pasos: string[];
  resultado: string;
}

export interface LeyItem {
  numero: number;
  nombre: string;
  formulas: string[];
}

export interface TablaFila {
  celdas: string[];
}

export type TheoryGraphDiagramId =
  | 'grafo-vs-digrafo'
  | 'tipos-grafos'
  | 'conexo-vs-disconexo'
  | 'euler-ejemplo-subgrafos'
  | 'planos-k5-k33';

export type ExerciseGraphDiagramId =
  | 'u6-ej1-a'
  | 'u6-ej1-b'
  | 'u6-ej1-c'
  | 'u6-ej2'
  | 'u6-ej4'
  | 'u6-ej7'
  | 'u6-ej9-a'
  | 'u6-ej9-b'
  | 'u6-ej10-sol';

export interface BloqueTeoria {
  id: string;
  tipo: TipoBloqueTeoria;
  diapositiva: number;
  titulo: string;
  fueraDeExamen?: boolean;
  contenido?: string;
  lista?: string[];
  formulaDestacada?: string;
  referenciaEjercicio?: string;
  solucionOculta?: boolean;
  subEjemplos?: SubEjemploResuelto[];
  tabla?: {
    encabezados: string[];
    filas: TablaFila[];
    compacta?: boolean;
  };
  leyes?: LeyItem[];
  diagramaId?:
    | 'mapeo-funciones'
    | 'venn-teoria-2'
    | 'venn-teoria-3'
    | 'arbol-combinatoria'
    | TheoryGraphDiagramId;
  gridCartesiano?: {
    filas: string[];
    columnas: string[];
  };
}

export interface SeccionTeoria {
  id: string;
  titulo: string;
  diapositivas: string;
  resumen: string;
  bloques: BloqueTeoria[];
}

export interface UnidadTeoriaData {
  unidadId: string;
  titulo: string;
  profesor: string;
  fecha: string;
  totalDiapositivas: number;
  secciones: SeccionTeoria[];
}

export interface ExamenMeta {
  probabilidadEstimada: number | null;
  tipoExamen: 'practico' | 'test';
}

export type TipoEvaluacionApartado =
  | 'booleano'
  | 'numero'
  | 'numeros_multiples'
  | 'conjunto_finito'
  | 'tuplas'
  | 'expresion'
  | 'tabla_verdad'
  | 'propiedades_multiples'
  | 'autoevaluacion';

export interface EvaluacionApartado {
  tipo: TipoEvaluacionApartado;
  respuestaBooleana?: boolean;
  etiquetaTrue?: string;
  etiquetaFalse?: string;
  respuestaNumero?: number;
  unidadTexto?: string;
  camposNumericos?: Array<{
    etiqueta: string;
    valorCorrecto: number;
  }>;
  elementosCorrectos?: string[];
  universoOpciones?: string[];
  aliasAceptados?: Record<string, string[]>;
  tuplasCorrectas?: string[][];
  simbolosRapidos?: string[];
  expresionesAceptadas?: string[];
  simbolosExpresion?: string[];
  tablaVerdad?: {
    encabezadosEntrada: string[];
    filasEntrada: boolean[][];
    columnasPasos: Array<{
      encabezado: string;
      valoresCorrectos: boolean[];
    }>;
  };
  propiedades?: Array<{
    etiqueta: string;
    valorCorrecto: boolean;
  }>;
  clasificacionCombinatoria?: ClasificacionCombinatoria;
  placeholder?: string;
}

export interface ClasificacionCombinatoria {
  usanTodos: boolean;
  importaOrden: boolean;
  hayRepeticion: boolean;
  formulaEsperada?: string;
  notaAclaratoria?: string;
}

export interface ApartadoEjercicio {
  id: string;
  letra: string;
  enunciado: string;
  pista: string;
  solucionPasos: string[];
  tablaSolucion?: {
    encabezados: string[];
    filas: string[][];
  };
  resultadoFinal: string;
  notaErrata?: string;
  noHacer?: boolean;
  diagramaGrafoId?: ExerciseGraphDiagramId;
  diagramaGrafoSolucionId?: ExerciseGraphDiagramId;
  examenMeta: ExamenMeta;
  evaluacion?: EvaluacionApartado;
  pasosDemostracion?: {
    titulo: string;
    tipo: 'demostracion' | 'contraejemplo';
    pasosOrdenados: string[];
  };
}

export interface DatoEnunciadoItem {
  clave: string;
  valor: string;
  tono?: 'verdadero' | 'falso' | 'neutro';
}

export interface DatosEnunciado {
  titulo?: string;
  disposicion?: 'tarjetas' | 'lista';
  items: DatoEnunciadoItem[];
}

export interface EjercicioClase {
  id: string;
  numero: number;
  titulo: string;
  enunciadoGeneral: string;
  datosEnunciado?: DatosEnunciado;
  desglosePrevio?: string[];
  diagramaVennId?: 'ej4-estudiantes' | 'ej5-streaming';
  diagramaGrafoId?: ExerciseGraphDiagramId;
  notaErrataGeneral?: string;
  importante?: boolean;
  notaImportante?: string;
  noHacer?: boolean;
  examenMeta: ExamenMeta;
  apartados: ApartadoEjercicio[];
}

export interface UnidadEjerciciosData {
  unidadId: string;
  titulo: string;
  ejercicios: EjercicioClase[];
}

export type DificultadPregunta = 'basico' | 'medio' | 'trampa';
export type TipoPregunta = 'multiple' | 'verdadero_falso' | 'respuesta_corta';

export interface PreguntaPool {
  id: string;
  unidadId: string;
  subtema: string;
  dificultad: DificultadPregunta;
  tipo: TipoPregunta;
  enunciado: string;
  opciones?: string[];
  respuestaCorrecta: string | boolean;
  respuestasAceptadas?: string[];
  explicacion: string;
  explicacionesOpciones?: Record<string, string>;
  importante?: boolean;
  ejercicioImportanteRef?: string;
  generada?: boolean;
}

export interface UnidadPoolData {
  unidadId: string;
  preguntas: PreguntaPool[];
}

export type EstadoApartado = 'pendiente' | 'me_cuesta' | 'dominado';

export interface ProgresoPregunta {
  aciertosSeguidos: number;
  totalAciertos: number;
  totalFallos: number;
  dominada: boolean;
  ultimoResultado: 'acierto' | 'fallo' | null;
  ultimaVezRespondida?: string;
}

export interface DesgloseUnidadTest {
  unidadId: string;
  unidadNumero: number;
  unidadTitulo: string;
  aciertos: number;
  total: number;
}

export interface HistorialTest {
  id: string;
  fecha: string;
  tipo: 'personalizado' | 'simulacro';
  aciertos: number;
  total: number;
  nota: number;
  desgloseUnidades: DesgloseUnidadTest[];
}

export interface HistorialApartadoExamen {
  intentos: number;
  aciertos: number;
  fallos: number;
  ultimoResultado: 'acierto' | 'fallo';
  ultimaFecha: string;
  autoevaluado: boolean;
}

export interface SesionExamenEjercicios {
  fecha: string;
  unidadLabel: string;
  aciertos: number;
  fallos: number;
  total: number;
}

export interface HistorialSimulacro {
  fecha: string;
  aciertosTest: number;
  totalTest: number;
  ejerciciosAutoevaluados: number;
  totalEjercicios: number;
  tiempoUsadoSegundos: number | null;
}

export interface ProgresoUsuario {
  version: number;
  asignaturaId?: string;
  tema: 'claro' | 'oscuro';
  ejerciciosEstado: Record<string, EstadoApartado>;
  ejerciciosExamenHistorial: Record<string, HistorialApartadoExamen>;
  historialExamenesEjercicios: SesionExamenEjercicios[];
  preguntasEstado: Record<string, ProgresoPregunta>;
  historialTests: HistorialTest[];
  preguntasGeneradas: PreguntaPool[];
  mejorRachaVF: number;
  rachaActualVF: number;
  flashcardsRevisadas: string[];
  demostracionesCompletadas: string[];
  emparejarCompletados: string[];
  historialSimulacros: HistorialSimulacro[];
  actualizadoEn: string;
}

export interface EntradaGlosario {
  id: string;
  numero: number;
  unidadId: string;
  unidadTitulo: string;
  temaId: string;
  temaTitulo: string;
  diapositiva: number;
  seccionId: string;
  bloqueId: string;
  termino: string;
  aliases: string[];
  definicion: string;
  ejemploCorto?: string;
  fueraDeExamen?: boolean;
}

export interface GlosarioData {
  entradas: EntradaGlosario[];
}
