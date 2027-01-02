import { FlashcardItem, JuegosAsignaturaData, TableroEmparejar } from '../../../types';

const FLASHCARDS: FlashcardItem[] = [
  {
    "id": "hp-fc-u1-1",
    "unidadId": "unidad-1",
    "categoria": "Fundamentos",
    "frente": "¿Cuáles son los 3 elementos que componen una presentación y qué elemento es siempre el más importante?",
    "reverso": "Los 3 elementos son: **1) Storytelling** (qué historia contamos), **2) Diseño de la presentación** (formato del material de apoyo) y **3) Lenguaje no verbal** (cómo lo transmitimos). Lo más importante es siempre **la persona que presenta**; el soporte visual es solo una ayuda."
  },
  {
    "id": "hp-fc-u1-2",
    "unidadId": "unidad-1",
    "categoria": "Storytelling",
    "frente": "¿Qué es el Storytelling y por qué funciona mejor que el estilo tradicional?",
    "reverso": "Es **el arte de contar historias con un propósito**. Tiene una base emocional y cognitiva que genera empatía y conexión; a diferencia del estilo tradicional (frío, centrado en datos y fácil de olvidar), el storytelling es cercano, centrado en personas y conflicto, se recuerda y genera acción.",
    "ejemplo": "Contar la historia de Laura conduciendo sola cada mañana antes de presentar una app para compartir coche."
  },
  {
    "id": "hp-fc-u1-3",
    "unidadId": "unidad-1",
    "categoria": "Storytelling",
    "frente": "¿Qué 3 grandes cosas le interesan realmente a una audiencia?",
    "reverso": "1) **Las personas**, 2) **La incertidumbre** y 3) **Las historias**."
  },
  {
    "id": "hp-fc-u1-4",
    "unidadId": "unidad-1",
    "categoria": "Storytelling",
    "frente": "¿Cuál es el tiempo promedio de captación de atención según Microsoft y qué recursos sirven para abrir con gancho?",
    "reverso": "El promedio es de **8,25 segundos** (y conviene generar interés en los primeros **30 segundos**). Recursos de apertura: presentar un conflicto o problema relevante, resultados impactantes, pregunta retórica, anécdota relacionada, cita célebre o foto con gancho."
  },
  {
    "id": "hp-fc-u1-5",
    "unidadId": "unidad-1",
    "categoria": "Storytelling",
    "frente": "¿Qué errores comunes deben evitarse al planificar el storytelling?",
    "reverso": "1) Hacer primero la presentación visual y después los mensajes clave. 2) Poner el foco en lo no importante. 3) Elaborar las diapositivas de forma estrictamente secuencial."
  },
  {
    "id": "hp-fc-u1-6",
    "unidadId": "unidad-1",
    "categoria": "Storytelling",
    "frente": "¿Cómo deben diseñarse el cierre y el título de una presentación?",
    "reverso": "El **cierre** debe incluir un giro argumental o sorpresa en las conclusiones, impactar con resultados y terminar con una **llamada a la acción** clara. El **título** se elige **siempre al final** y debe ser inspirador, con gancho y generar curiosidad y urgencia."
  },
  {
    "id": "hp-fc-u1-7",
    "unidadId": "unidad-1",
    "categoria": "Diseño de presentaciones",
    "frente": "¿Qué 3 requisitos debe cumplir una buena presentación según el bloque de diseño?",
    "reverso": "1) **Claridad** (se entiende rápido), 2) **Coherencia visual** (todo sigue una lógica) y 3) **Impacto** (genera atención y recuerdo). Según Harvard, el **79 %** de las presentaciones corporativas no logran transmitir su mensaje principal."
  },
  {
    "id": "hp-fc-u1-8",
    "unidadId": "unidad-1",
    "categoria": "Diseño de presentaciones",
    "frente": "¿Qué significa el acrónimo CRAP en el diseño visual?",
    "reverso": "**C – Contraste** (resaltar lo importante por diferencia visual), **R – Repetición** (crear coherencia e identidad visual), **A – Alineación** (establecer orden visual) y **P – Proximidad** (agrupar lo relacionado y separar el resto)."
  },
  {
    "id": "hp-fc-u1-9",
    "unidadId": "unidad-1",
    "categoria": "Diseño de presentaciones",
    "frente": "¿Cuáles son las 6 estructuras básicas de contenido en diseño de presentaciones?",
    "reverso": "1) **Secuencial o cronológica** (fases/pasos), 2) **Espacial** (organigramas/composiciones), 3) **Problema / Solución**, 4) **Jerárquica** (agrupación lógica), 5) **Comparación / Contraste** y 6) **Enumerativa**."
  },
  {
    "id": "hp-fc-u1-10",
    "unidadId": "unidad-1",
    "categoria": "Diseño de presentaciones",
    "frente": "¿Qué tipo de gráfico conviene usar para comparar valores, mostrar evolución temporal, partes de un todo o relación entre variables?",
    "reverso": "- **Barras**: comparación relativa de valores entre categorías.\n- **Líneas**: evolución de un mismo concepto en el tiempo.\n- **Tarta**: partes de un todo (porcentajes que suman 100 %, sin demasiados valores).\n- **Dispersión / Burbujas**: relación entre variables."
  },
  {
    "id": "hp-fc-u1-11",
    "unidadId": "unidad-1",
    "categoria": "Diseño de presentaciones",
    "frente": "¿Cuáles son las reglas clave sobre texto, tipografía y animaciones?",
    "reverso": "**Economía de texto** (*si la audiencia lee, no escucha*), fuentes legibles **sin serifas**, máximo **2 o 3 fuentes**, uso limitado de mayúsculas/negritas/cursivas, viñetas para clasificar, revisar ortografía y **limitar animaciones y transiciones** solo a las que aporten comprensión."
  },
  {
    "id": "hp-fc-u1-12",
    "unidadId": "unidad-1",
    "categoria": "Lenguaje no verbal",
    "frente": "¿En qué consiste la regla 55-38-7 de Albert Mehrabian y cuál es su matiz principal?",
    "reverso": "Asigna **55 %** al lenguaje corporal, **38 %** al paraverbal (tono de voz) y **7 %** a las palabras (93 % no verbal). **Matiz clave**: procede de un estudio de laboratorio sobre **comunicación emocional y mensajes contradictorios**; en comunicaciones de contenido técnico, las palabras tienen mucho mayor peso."
  },
  {
    "id": "hp-fc-u1-13",
    "unidadId": "unidad-1",
    "categoria": "Lenguaje no verbal",
    "frente": "¿Cuáles son las 7 emociones básicas que interpretamos en la cara según Paul Ekman?",
    "reverso": "**Felicidad, miedo, sorpresa, tristeza, desprecio, asco y enfado**."
  },
  {
    "id": "hp-fc-u1-14",
    "unidadId": "unidad-1",
    "categoria": "Lenguaje no verbal",
    "frente": "¿Qué debemos hacer y qué debemos evitar con las manos al exponer?",
    "reverso": "**Sí**: peso muerto al inicio hasta coger confianza, uso natural para reforzar el mensaje, abiertas hacia el público y **mostrar siempre las palmas**. **No**: bolsillos, cruzar brazos, jugar con objetos, entrelazarlas, tocarse cara/pelo/nariz, ajustarse la ropa repetidamente o señalar a la audiencia."
  },
  {
    "id": "hp-fc-u1-15",
    "unidadId": "unidad-1",
    "categoria": "Lenguaje no verbal",
    "frente": "¿Cuáles son las 4 cualidades de la voz a controlar y los 3 pilares contra el pánico escénico?",
    "reverso": "**4 cualidades de la voz**: Intensidad (alta sin gritar), Tono (grave más persuasivo, evitar monotonía), Timbre (amplitud abierta abriendo bien la boca) y Duración (velocidad tendente a rápida, ralentizando lo más importante). **Pánico escénico**: Experiencia, Ensaya y No te excedas."
  },
  {
    "id": "hp-fc-u2-1",
    "unidadId": "unidad-2",
    "categoria": "Conflictos",
    "frente": "¿Cuáles son los 3 elementos de todo conflicto y sobre cuál conviene actuar para resolverlo?",
    "reverso": "Vínculo/Relación, Problema y Contexto/Comunicación. Conviene actuar cambiando el contexto (comunicación y percepción), ya que romper el vínculo no resuelve el problema y centrarse solo en el problema lo perpetúa."
  },
  {
    "id": "hp-fc-u2-2",
    "unidadId": "unidad-2",
    "categoria": "Comunicación",
    "frente": "¿Cómo se diferencian pasividad, agresividad y asertividad ante un conflicto?",
    "reverso": "Pasividad: prevalecen las necesidades del otro (el conflicto crece). Agresividad: prevalecen las propias (abre brecha y bloquea el diálogo). Asertividad: ambas importan igual; habla y escucha para abrir la comunicación."
  },
  {
    "id": "hp-fc-u2-3",
    "unidadId": "unidad-2",
    "categoria": "Conflictos",
    "frente": "¿Cuáles son los 4 pasos del proceso de re-etiquetado para cambiar la percepción sobre alguien?",
    "reverso": "1) Percepción (identificar la etiqueta actual), 2) Analizar (describir comportamientos observables, no interpretaciones), 3) Identificar (empatía para hallar su intención positiva), 4) Re-etiquetar (definir una nueva etiqueta)."
  },
  {
    "id": "hp-fc-u2-4",
    "unidadId": "unidad-2",
    "categoria": "Conflictos",
    "frente": "¿Qué 4 tipos de conflicto laboral existen según las partes intervinientes?",
    "reverso": "Intrapersonal (con uno mismo), Interpersonal (entre dos o más personas), Intragrupal (dentro de un equipo) e Intergrupal (entre dos departamentos o grupos).",
    "ejemplo": "Marketing vs. IT por fechas de lanzamiento = conflicto intergrupal."
  },
  {
    "id": "hp-fc-u2-5",
    "unidadId": "unidad-2",
    "categoria": "Conflictos",
    "frente": "¿Cuáles son las 5 causas de conflictos organizativos del círculo de Moore?",
    "reverso": "Conflicto de Información, Conflicto de Relación, Conflicto de Intereses, Conflictos estructurales y Conflictos de valores."
  },
  {
    "id": "hp-fc-u2-6",
    "unidadId": "unidad-2",
    "categoria": "Mediación",
    "frente": "¿Qué caracteriza a un mediador y cuáles son las 5 fases de la mediación?",
    "reverso": "El mediador es imparcial, tolerante, observador, creativo, asertivo y comunicativo. Fases: 1) Recogida de información, 2) Temas a tratar, 3) Sesión individual (confidencial), 4) Ideación y 5) Negociación (sin regateo)."
  },
  {
    "id": "hp-fc-u2-7",
    "unidadId": "unidad-2",
    "categoria": "Gestión del cambio",
    "frente": "¿Qué 7 pasos debe impulsar una organización en la gestión del cambio?",
    "reverso": "1) Informar con claridad, 2) Mostrar evidencias reales, 3) Escuchar preocupaciones e identificar el origen del miedo, 4) Facilitar aprendizaje y soporte, 5) Consolidar hábitos e incorporar sugerencias, 6) Impulsar la mejora, 7) Difundir casos de éxito."
  },
  {
    "id": "hp-fc-u2-8",
    "unidadId": "unidad-2",
    "categoria": "Negociación",
    "frente": "¿En qué se diferencian la negociación inmediata, la progresiva y la situacional?",
    "reverso": "Inmediata: rápida e impersonal sin pensar en relaciones futuras (compra-venta). Progresiva: construye confianza poco a poco (cliente-proveedor a largo plazo). Situacional: punto intermedio adaptado a cada acuerdo."
  },
  {
    "id": "hp-fc-u2-9",
    "unidadId": "unidad-2",
    "categoria": "Negociación",
    "frente": "¿Cuáles son las 4 estrategias de negociación según la relación entre las partes?",
    "reverso": "Acomodativa (asumir pérdida actual por objetivos a medio/largo plazo), Competitiva (máximo beneficio propio sin cuidar la relación), Colaborativa (beneficio mutuo compartiendo información) y Evitativa (posponer o evitar al no haber beneficio)."
  },
  {
    "id": "hp-fc-u2-10",
    "unidadId": "unidad-2",
    "categoria": "Negociación",
    "frente": "¿Qué distingue al negociador inteligente del negociador blando y del duro?",
    "reverso": "El blando negocia con miedo y cede fácil; el duro mantiene posiciones extremas y daña la relación; el inteligente busca beneficios mutuos, usa criterios objetivos y aplica flexibilidad."
  },
  {
    "id": "hp-fc-u2-11",
    "unidadId": "unidad-2",
    "categoria": "Preparación",
    "frente": "¿Qué 3 niveles de objetivo debes fijar en la fase de preparación?",
    "reverso": "1) El resultado ideal, 2) El resultado aceptable y 3) El resultado mínimo aceptable (límite antes de abandonar la negociación)."
  },
  {
    "id": "hp-fc-u2-12",
    "unidadId": "unidad-2",
    "categoria": "Preparación",
    "frente": "¿Qué es una variable mágica y qué es el soporte en una negociación?",
    "reverso": "Variable mágica: coste muy bajo para una parte y valor percibido muy alto para la otra. Soporte: posición de partida que da margen de maniobra para conceder sin pérdidas ni perder credibilidad."
  },
  {
    "id": "hp-fc-u2-13",
    "unidadId": "unidad-2",
    "categoria": "Influencia",
    "frente": "¿Cuáles son las 7 leyes de la influencia útiles en la fase de intercambio?",
    "reverso": "Reciprocidad, Contraste, Consistencia o compromiso, Consenso o prueba social, Asociación, Autoridad y Escasez."
  },
  {
    "id": "hp-fc-u2-14",
    "unidadId": "unidad-2",
    "categoria": "Concesiones",
    "frente": "¿Qué 4 reglas clave rigen las concesiones en la negociación?",
    "reverso": "Cuantificar la cesión y mostrar su valor, no regalar (pedir siempre algo a cambio), ceder de más a menos para indicar cierre, negociar paquetes multivariables y tratar variables incómodas al principio."
  },
  {
    "id": "hp-fc-u2-15",
    "unidadId": "unidad-2",
    "categoria": "Cierre",
    "frente": "¿Cómo se gestionan el cierre del acuerdo y el miedo en la negociación?",
    "reverso": "Cierre: evitar prisas, mantener continuidad con lo pactado, revisar antes de firmar, rechazar peticiones gratuitas de última hora y levantar actas. Miedo: preparación, detectarlo en el otro y experiencia."
  },
  {
    "id": "hp-fc-u3-1",
    "unidadId": "unidad-3",
    "categoria": "Planificación y gestión del tiempo",
    "frente": "¿Cuáles son los cuatro cuadrantes de la Matriz de Eisenhower y qué acción corresponde a cada uno?",
    "reverso": "1) Urgente e importante: Hacer.\n2) No urgente e importante: Programar.\n3) Urgente y no importante: Delegar.\n4) No urgente y no importante: Eliminar.",
    "ejemplo": "La formación continua y definir estrategias de futuro son importantes pero no urgentes: deben programarse."
  },
  {
    "id": "hp-fc-u3-2",
    "unidadId": "unidad-3",
    "categoria": "Planificación y gestión del tiempo",
    "frente": "¿Qué es el efecto Zeigarnik y cómo se mitiga en el trabajo diario?",
    "reverso": "Es la tendencia a recordar más las tareas inacabadas o interrumpidas que las terminadas, lo que genera estrés e incertidumbre. Se evita dividiendo macrotareas en microtareas y fijando objetivos diarios para ellas."
  },
  {
    "id": "hp-fc-u3-3",
    "unidadId": "unidad-3",
    "categoria": "Planificación y gestión del tiempo",
    "frente": "¿Cómo debe negociarse la estimación de duración de una tarea entre ejecutor y responsable?",
    "reverso": "Nunca imponiendo plazos: el ejecutor propone la estimación y el responsable busca un equilibrio con las necesidades mediante una negociación basada en criterios objetivos (complejidad, necesidades, tecnología), nunca un regateo."
  },
  {
    "id": "hp-fc-u3-4",
    "unidadId": "unidad-3",
    "categoria": "Planificación y gestión del tiempo",
    "frente": "¿Qué hábitos protegen el foco y el calendario en la jornada laboral?",
    "reverso": "Desactivar notificaciones y revisar correo/chat periódicamente, evitar multitarea y microhuecos, reservar tiempo para tareas, preparación de reuniones, comidas y descanso, decir «no» y proteger las horas más productivas."
  },
  {
    "id": "hp-fc-u3-5",
    "unidadId": "unidad-3",
    "categoria": "Gestión de equipos y feedback",
    "frente": "¿Dónde y cuándo debe darse el feedback constructivo frente al positivo?",
    "reverso": "El feedback constructivo se da siempre en privado; el positivo puede darse en público cuidando los egos y apoyado en hechos objetivos. Nunca debe darse «en caliente», pero tampoco tras dejar pasar demasiado tiempo."
  },
  {
    "id": "hp-fc-u3-6",
    "unidadId": "unidad-3",
    "categoria": "Gestión de equipos y feedback",
    "frente": "¿En qué se diferencian los modelos de feedback SBI, COIN y Feedforward?",
    "reverso": "SBI (Situation, Behavior, Impact) es ideal para feedback rápido y objetivo; COIN (Context, Observation, Impact, Next Step) añade próximos pasos para feedback profundo; Feedforward mira al futuro sin analizar fallos pasados para reducir la defensividad."
  },
  {
    "id": "hp-fc-u3-7",
    "unidadId": "unidad-3",
    "categoria": "Gestión de equipos y feedback",
    "frente": "¿Cuáles son los cinco consejos clave en la gestión de equipos?",
    "reverso": "1) Transparencia, 2) Comunicación asertiva, abierta y fluida, 3) Definición clara de objetivos y funciones, 4) Confianza con el líder y entre compañeros, y 5) Retroalimentación constructiva y objetiva con pasos para mejorar."
  },
  {
    "id": "hp-fc-u3-8",
    "unidadId": "unidad-3",
    "categoria": "Gestión de reuniones",
    "frente": "¿Cuáles son las tres fases y los cinco elementos clave de una reunión laboral?",
    "reverso": "Fases: Inicio, Desarrollo y Cierre.\nElementos clave: Objetivo/Agenda, Participantes, Materiales, Acciones/Acuerdos y Seguimiento."
  },
  {
    "id": "hp-fc-u3-9",
    "unidadId": "unidad-3",
    "categoria": "Gestión de reuniones",
    "frente": "¿Qué estructura debe tener el acta de una reunión?",
    "reverso": "1) Encabezado (lugar, fecha, asistentes con organización/cargo, tema), 2) Cuerpo (un párrafo por tema y resumen de argumentos con autoría), 3) Conclusión (resultados, tareas, responsables, pendientes y próximos pasos) y 4) Anexos (material usado o referenciado)."
  },
  {
    "id": "hp-fc-u3-10",
    "unidadId": "unidad-3",
    "categoria": "Gestión de reuniones",
    "frente": "¿Qué requisito es obligatorio al usar inteligencia artificial en reuniones y qué utilidades ofrece?",
    "reverso": "Requiere el consentimiento de todos los asistentes. Permite generar agendas y analizar documentos (antes), transcribir, extraer tareas y moderar tiempos (durante) y crear actas, repositorios y automatizar tareas (después)."
  },
  {
    "id": "hp-fc-u3-11",
    "unidadId": "unidad-3",
    "categoria": "Reuniones presenciales y online",
    "frente": "¿Qué normas básicas rigen el protocolo en reuniones presenciales en oficinas de cliente?",
    "reverso": "Esperar de pie sin ocupar asientos ni soltar material, saludar dando la mano con respeto y confianza, esperar al anfitrión y respetar jerarquías al sentarse, retirar objetos personales de la mesa, no usar el móvil y usar el portátil solo para tomar notas."
  },
  {
    "id": "hp-fc-u3-12",
    "unidadId": "unidad-3",
    "categoria": "Reuniones presenciales y online",
    "frente": "¿Qué buenas prácticas aplican a las reuniones online y a las reuniones mixtas?",
    "reverso": "Online: asunto con objetivo, resumen de puntos, enlace, 5 minutos de cortesía al final, cámara encendida con fondo adecuado y cuidado al compartir pantalla y chatear. Mixtas: evitarlas si es posible; si no, garantizar que los asistentes en remoto participen."
  },
  {
    "id": "hp-fc-u3-13",
    "unidadId": "unidad-3",
    "categoria": "Carta de presentación y CV",
    "frente": "¿Cuál es la longitud recomendada de una carta de presentación y qué error clave debe evitarse?",
    "reverso": "Entre media página y una página (no más de 4–5 párrafos). Debe explicar por qué te interesa el puesto y tu encaje sin repetir literalmente la información que ya figura en el CV."
  },
  {
    "id": "hp-fc-u3-14",
    "unidadId": "unidad-3",
    "categoria": "Carta de presentación y CV",
    "frente": "¿Qué datos personales deben incluirse y cuáles evitarse en un CV?",
    "reverso": "Incluir: nombre completo, ciudad y país, email profesional, teléfono y LinkedIn. Evitar: DNI, estado civil, fecha de nacimiento, direcciones completas innecesarias y correos informales.",
    "ejemplo": "Un 71 % de reclutadores descartaría un CV sin correo de contacto y un 79 % lo descartaría por faltas de ortografía."
  },
  {
    "id": "hp-fc-u3-15",
    "unidadId": "unidad-3",
    "categoria": "Entrevista de trabajo",
    "frente": "¿Cómo se estructura una buena respuesta sobre defectos en una entrevista y qué frases evitar?",
    "reverso": "Tres pasos: 1) compartir una debilidad real no imprescindible para el puesto, 2) explicar qué haces para mejorarla y 3) compartir los resultados. Evitar: «impuntualidad», «soy demasiado perfeccionista», «adicto al trabajo» o «no tengo puntos débiles»."
  }
];

const TABLEROS_EMPAREJAR: TableroEmparejar[] = [
  {
    "id": "hp-emp-u1-1",
    "unidadId": "unidad-1",
    "label": "U1 · Storytelling y Estructura",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Storytelling",
        "derecha": "Arte de contar historias con un propósito"
      },
      {
        "id": "p2",
        "izquierda": "8,25 segundos",
        "derecha": "Promedio de captación de atención según Microsoft"
      },
      {
        "id": "p3",
        "izquierda": "Título de la presentación",
        "derecha": "Se elige siempre al final, con gancho y urgencia"
      },
      {
        "id": "p4",
        "izquierda": "Cierre de impacto",
        "derecha": "Giro argumental, resultados y llamada a la acción"
      },
      {
        "id": "p5",
        "izquierda": "Desarrollo narrativo",
        "derecha": "Cambios de ritmo/registro y huir de la secuencialidad"
      },
      {
        "id": "p6",
        "izquierda": "Elemento más importante",
        "derecha": "La persona que presenta (el soporte es solo ayuda)"
      }
    ]
  },
  {
    "id": "hp-emp-u1-2",
    "unidadId": "unidad-1",
    "label": "U1 · Diseño Visual (CRAP) y Gráficos",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Contraste (C)",
        "derecha": "Resaltar lo importante mediante diferencia visual"
      },
      {
        "id": "p2",
        "izquierda": "Repetición (R)",
        "derecha": "Crear coherencia e identidad visual"
      },
      {
        "id": "p3",
        "izquierda": "Alineación (A)",
        "derecha": "Establecer orden visual respecto a ejes y márgenes"
      },
      {
        "id": "p4",
        "izquierda": "Proximidad (P)",
        "derecha": "Agrupar elementos relacionados y separar el resto"
      },
      {
        "id": "p5",
        "izquierda": "Gráfico de barras",
        "derecha": "Comparación relativa de valores entre categorías"
      },
      {
        "id": "p6",
        "izquierda": "Gráfico de líneas",
        "derecha": "Evolución de un mismo concepto en el tiempo"
      },
      {
        "id": "p7",
        "izquierda": "Gráfico de tarta",
        "derecha": "Partes de un todo (porcentajes que suman 100 %)"
      },
      {
        "id": "p8",
        "izquierda": "Gráfico de burbujas",
        "derecha": "Relación entre variables"
      }
    ]
  },
  {
    "id": "hp-emp-u1-3",
    "unidadId": "unidad-1",
    "label": "U1 · Lenguaje No Verbal y Voz",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Regla 55-38-7",
        "derecha": "55 % corporal, 38 % paraverbal, 7 % palabras"
      },
      {
        "id": "p2",
        "izquierda": "Lenguaje paraverbal",
        "derecha": "Velocidad, tono, intensidad y timbre de voz"
      },
      {
        "id": "p3",
        "izquierda": "Cruzar los brazos",
        "derecha": "Posición defensiva durante la comunicación"
      },
      {
        "id": "p4",
        "izquierda": "Palmas abiertas",
        "derecha": "Apertura y disposición a comunicarse"
      },
      {
        "id": "p5",
        "izquierda": "Ajustarse la ropa varias veces",
        "derecha": "Señal de nerviosismo e inseguridad"
      },
      {
        "id": "p6",
        "izquierda": "Paul Ekman",
        "derecha": "Microgestos y 7 emociones básicas faciales"
      },
      {
        "id": "p7",
        "izquierda": "Tono grave",
        "derecha": "Percibido como más atractivo y persuasivo"
      },
      {
        "id": "p8",
        "izquierda": "Timbre (amplitud abierta)",
        "derecha": "Abrir bien la boca al hablar para mayor credibilidad"
      }
    ]
  },
  {
    "id": "hp-emp-u2-1",
    "unidadId": "unidad-2",
    "label": "U2 · Conflictos, causas y mediación",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Conflicto intrapersonal",
        "derecha": "Dilema con uno mismo (ej. aceptar una promoción)"
      },
      {
        "id": "p2",
        "izquierda": "Conflicto intergrupal",
        "derecha": "Discrepancia entre dos departamentos"
      },
      {
        "id": "p3",
        "izquierda": "Conflicto de información",
        "derecha": "Métricas o interpretaciones diferentes de los datos"
      },
      {
        "id": "p4",
        "izquierda": "Conflicto estructural",
        "derecha": "Desigualdad de poder, recursos limitados o normas confusas"
      },
      {
        "id": "p5",
        "izquierda": "Re-etiquetado",
        "derecha": "Percepción → Analizar → Identificar → Re-etiquetar"
      },
      {
        "id": "p6",
        "izquierda": "Sesión individual (mediación)",
        "derecha": "Información confidencial que no pasa a la sesión colectiva"
      },
      {
        "id": "p7",
        "izquierda": "Asertividad",
        "derecha": "Hablar y escuchar dando igual peso a ambas partes"
      }
    ]
  },
  {
    "id": "hp-emp-u2-2",
    "unidadId": "unidad-2",
    "label": "U2 · Estilos, estrategias y preparación",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Negociación inmediata",
        "derecha": "Rápida e impersonal, sin mirar relaciones futuras"
      },
      {
        "id": "p2",
        "izquierda": "Negociación progresiva",
        "derecha": "Construye confianza poco a poco a largo plazo"
      },
      {
        "id": "p3",
        "izquierda": "Estrategia acomodativa",
        "derecha": "Asume pérdida parcial o total pensando en el medio/largo plazo"
      },
      {
        "id": "p4",
        "izquierda": "Estrategia evitativa",
        "derecha": "Pospone la negociación al saber que no habrá beneficios"
      },
      {
        "id": "p5",
        "izquierda": "Negociador inteligente",
        "derecha": "Criterios objetivos, flexibilidad y beneficio mutuo"
      },
      {
        "id": "p6",
        "izquierda": "Variable mágica",
        "derecha": "Coste muy bajo para uno y valor percibido muy alto para el otro"
      },
      {
        "id": "p7",
        "izquierda": "Soporte",
        "derecha": "Posición de partida con margen de maniobra y credibilidad"
      }
    ]
  },
  {
    "id": "hp-emp-u2-3",
    "unidadId": "unidad-2",
    "label": "U2 · Leyes de la influencia y cierre",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Reciprocidad",
        "derecha": "Conceder algo genera sensación de deuda en el otro"
      },
      {
        "id": "p2",
        "izquierda": "Contraste",
        "derecha": "Nada es caro o barato sin una referencia previa"
      },
      {
        "id": "p3",
        "izquierda": "Consistencia o compromiso",
        "derecha": "Tras comprometerse, se decide en coherencia con ello"
      },
      {
        "id": "p4",
        "izquierda": "Consenso o prueba social",
        "derecha": "Efecto rebaño: lo correcto es lo que hace la mayoría"
      },
      {
        "id": "p5",
        "izquierda": "Guerra psicológica",
        "derecha": "Ultimátum, amenazas, ataques personales o socio bueno/malo"
      },
      {
        "id": "p6",
        "izquierda": "Cesiones de más a menos",
        "derecha": "Transmiten sensación de acercamiento al cierre"
      },
      {
        "id": "p7",
        "izquierda": "Actas de cada sesión",
        "derecha": "Evitan riesgos de última hora y refuerzan tu posición de poder"
      }
    ]
  },
  {
    "id": "hp-emp-u3-1",
    "unidadId": "unidad-3",
    "label": "U3 · Planificación y Feedback",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Urgente e importante",
        "derecha": "Hacer de inmediato"
      },
      {
        "id": "p2",
        "izquierda": "No urgente e importante",
        "derecha": "Programar para el éxito a largo plazo"
      },
      {
        "id": "p3",
        "izquierda": "Urgente y no importante",
        "derecha": "Delegar en otra persona"
      },
      {
        "id": "p4",
        "izquierda": "Efecto Zeigarnik",
        "derecha": "Las tareas inacabadas ocupan atención y generan estrés"
      },
      {
        "id": "p5",
        "izquierda": "Modelo SBI",
        "derecha": "Situation, Behavior, Impact (feedback rápido)"
      },
      {
        "id": "p6",
        "izquierda": "Modelo COIN",
        "derecha": "Incluye Next Step para feedback orientado a acción"
      },
      {
        "id": "p7",
        "izquierda": "Modelo Feedforward",
        "derecha": "Mira al futuro sin revisar errores pasados"
      }
    ]
  },
  {
    "id": "hp-emp-u3-2",
    "unidadId": "unidad-3",
    "label": "U3 · Gestión de Reuniones",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Inicio de la reunión",
        "derecha": "Quien convoca contextualiza y refresca la agenda"
      },
      {
        "id": "p2",
        "izquierda": "Encabezado del acta",
        "derecha": "Lugar, fecha, asistentes y tema"
      },
      {
        "id": "p3",
        "izquierda": "Conclusión del acta",
        "derecha": "Resultados, tareas, responsables y próximos pasos"
      },
      {
        "id": "p4",
        "izquierda": "Mejor momento semanal",
        "derecha": "Principio de semana (evitar viernes y hora de comer)"
      },
      {
        "id": "p5",
        "izquierda": "Uso de IA en reuniones",
        "derecha": "Requiere consentimiento de todos los asistentes"
      },
      {
        "id": "p6",
        "izquierda": "Convocatoria online",
        "derecha": "Dejar 5 minutos de cortesía al final"
      },
      {
        "id": "p7",
        "izquierda": "Reuniones mixtas",
        "derecha": "Evitarlas; si no es posible, asegurar voz a quienes están en remoto"
      }
    ]
  },
  {
    "id": "hp-emp-u3-3",
    "unidadId": "unidad-3",
    "label": "U3 · CV, Carta y Entrevista",
    "pares": [
      {
        "id": "p1",
        "izquierda": "Carta de presentación",
        "derecha": "Entre media página y una página (4–5 párrafos)"
      },
      {
        "id": "p2",
        "izquierda": "Experiencia en el CV",
        "derecha": "Orden cronológico inverso con empleos recientes y relevantes"
      },
      {
        "id": "p3",
        "izquierda": "Perfil sin experiencia",
        "derecha": "Destacar proyectos académicos/personales, formación e idiomas"
      },
      {
        "id": "p4",
        "izquierda": "Datos a evitar en el CV",
        "derecha": "DNI, estado civil y fecha de nacimiento"
      },
      {
        "id": "p5",
        "izquierda": "Pregunta recomendada en 1.ª entrevista",
        "derecha": "Cómo es el equipo, el periodo de integración y un día normal"
      },
      {
        "id": "p6",
        "izquierda": "Pregunta a evitar en 1.ª entrevista",
        "derecha": "Salario, vacaciones, promociones o a qué se dedican"
      },
      {
        "id": "p7",
        "izquierda": "Seguimiento post-entrevista",
        "derecha": "Definir próximos pasos, conectar en LinkedIn y enviar email"
      }
    ]
  }
];

export const JUEGOS_HABILIDADES_PROFESIONALES: JuegosAsignaturaData = {
  flashcards: FLASHCARDS,
  tablerosEmparejar: TABLEROS_EMPAREJAR,
};
