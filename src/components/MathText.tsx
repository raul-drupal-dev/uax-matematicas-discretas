import React, { useMemo } from 'react';
import katex from 'katex';
import { GLOSARIO } from '../data';
import { EntradaGlosario } from '../types';
import { useGlossaryNavigation } from '../context/GlossaryContext';

interface MathTextProps {
  text: string;
  className?: string;
  block?: boolean;
  disableGlossaryRefs?: boolean;
  excludeGlossaryId?: string;
}

interface Segment {
  type: 'text' | 'bold' | 'inline-math' | 'display-math';
  content: string;
}

interface AliasEntry {
  alias: string;
  entrada: EntradaGlosario;
}

const ALIAS_MAP: Map<string, EntradaGlosario> = new Map();
const SORTED_ALIASES: AliasEntry[] = [];

for (const entrada of GLOSARIO.entradas) {
  for (const alias of entrada.aliases) {
    const key = alias.toLowerCase();
    if (!ALIAS_MAP.has(key)) {
      ALIAS_MAP.set(key, entrada);
      SORTED_ALIASES.push({ alias: key, entrada });
    }
  }
}

SORTED_ALIASES.sort((a, b) => b.alias.length - a.alias.length);

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const GLOSSARY_REGEX =
  SORTED_ALIASES.length > 0
    ? new RegExp(
        `(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])(${SORTED_ALIASES.map((a) => escapeRegex(a.alias)).join('|')})(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])`,
        'gi'
      )
    : null;

function findClosingBold(input: string, from: number): number {
  let i = from;
  let inMath = false;
  while (i < input.length) {
    if (input[i] === '$' && input[i + 1] === '$') {
      return -1; // No cruzar bloques display-math
    }
    if (input[i] === '$') {
      inMath = !inMath;
      i += 1;
      continue;
    }
    if (!inMath && input[i] === '*' && input[i + 1] === '*') {
      return i;
    }
    i += 1;
  }
  return -1;
}

function parseMathSegments(input: string, allowBold = true): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  let buffer = '';

  const flushText = () => {
    if (buffer) {
      segments.push({ type: 'text', content: buffer });
      buffer = '';
    }
  };

  while (i < input.length) {
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({
          type: 'display-math',
          content: input.slice(i + 2, end).trim(),
        });
        i = end + 2;
        continue;
      }
    }
    if (input[i] === '$' && input[i + 1] !== '$') {
      const end = input.indexOf('$', i + 1);
      if (end !== -1) {
        flushText();
        segments.push({
          type: 'inline-math',
          content: input.slice(i + 1, end),
        });
        i = end + 1;
        continue;
      }
    }
    if (allowBold && input[i] === '*' && input[i + 1] === '*') {
      const end = findClosingBold(input, i + 2);
      if (end !== -1 && end > i + 2) {
        flushText();
        segments.push({
          type: 'bold',
          content: input.slice(i + 2, end),
        });
        i = end + 2;
        continue;
      }
    }
    buffer += input[i];
    i += 1;
  }

  flushText();
  return segments;
}

function annotateProseWithGlossary(
  plain: string,
  keyPrefix: string,
  seenIds: Set<string>,
  irAGlosario: ((id: string) => void) | null,
  excludeGlossaryId?: string
): React.ReactNode[] {
  if (!irAGlosario || !GLOSSARY_REGEX) {
    return [<React.Fragment key={keyPrefix}>{plain}</React.Fragment>];
  }

  const out: React.ReactNode[] = [];
  let lastIndex = 0;
  GLOSSARY_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = GLOSSARY_REGEX.exec(plain)) !== null) {
    const matchedText = match[0];
    const start = match.index;
    const entrada = ALIAS_MAP.get(matchedText.toLowerCase());

    if (!entrada || entrada.id === excludeGlossaryId || seenIds.has(entrada.id)) {
      continue;
    }

    if (start > lastIndex) {
      out.push(
        <React.Fragment key={`${keyPrefix}-t-${lastIndex}`}>
          {plain.slice(lastIndex, start)}
        </React.Fragment>
      );
    }

    seenIds.add(entrada.id);
    out.push(
      <React.Fragment key={`${keyPrefix}-g-${start}`}>
        {matchedText}
        <sup className="ml-0.5 align-super">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              irAGlosario(entrada.id);
            }}
            title={`Ver definición en el Glosario [${entrada.numero}]: ${entrada.termino.replace(/\$[^$]*\$/g, '').trim()}`}
            aria-label={`Referencia de glosario ${entrada.numero}: ${entrada.termino}`}
            className="font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-200 hover:underline px-0.5 cursor-pointer tabular-nums"
          >
            [{entrada.numero}]
          </button>
        </sup>
      </React.Fragment>
    );

    lastIndex = start + matchedText.length;
  }

  if (lastIndex < plain.length) {
    out.push(
      <React.Fragment key={`${keyPrefix}-tail`}>{plain.slice(lastIndex)}</React.Fragment>
    );
  }

  return out;
}

function renderBoldAndGlossaryProse(
  text: string,
  segIdx: number,
  seenIds: Set<string>,
  irAGlosario: ((id: string) => void) | null,
  excludeGlossaryId?: string
): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      return (
        <strong key={`${segIdx}-b-${idx}`} className="font-semibold text-slate-900 dark:text-slate-50">
          {annotateProseWithGlossary(
            inner,
            `${segIdx}-bi-${idx}`,
            seenIds,
            irAGlosario,
            excludeGlossaryId
          )}
        </strong>
      );
    }
    return (
      <React.Fragment key={`${segIdx}-p-${idx}`}>
        {annotateProseWithGlossary(
          part,
          `${segIdx}-pi-${idx}`,
          seenIds,
          irAGlosario,
          excludeGlossaryId
        )}
      </React.Fragment>
    );
  });
}

export const MathFormula: React.FC<{ formula: string; display?: boolean; className?: string }> = ({
  formula,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return formula;
    }
  }, [formula, display]);

  if (display) {
    return (
      <div
        className={`my-2 overflow-x-auto ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

export const MathText: React.FC<MathTextProps> = ({
  text,
  className = '',
  block = false,
  disableGlossaryRefs = false,
  excludeGlossaryId,
}) => {
  const glossaryNav = useGlossaryNavigation();
  const segments = useMemo(() => parseMathSegments(text), [text]);
  const irAGlosario = disableGlossaryRefs ? null : glossaryNav?.irAGlosario ?? null;

  const Wrapper = block ? 'div' : 'span';
  const seenIds = new Set<string>();

  return (
    <Wrapper className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'display-math') {
          return <MathFormula key={idx} formula={seg.content} display />;
        }
        if (seg.type === 'inline-math') {
          return <MathFormula key={idx} formula={seg.content} />;
        }
        if (seg.type === 'bold') {
          const innerSegments = parseMathSegments(seg.content, false);
          return (
            <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-50">
              {innerSegments.map((inner, innerIdx) =>
                inner.type === 'inline-math' ? (
                  <MathFormula key={innerIdx} formula={inner.content} />
                ) : (
                  <React.Fragment key={innerIdx}>
                    {annotateProseWithGlossary(
                      inner.content,
                      `${idx}-bi-${innerIdx}`,
                      seenIds,
                      irAGlosario,
                      excludeGlossaryId
                    )}
                  </React.Fragment>
                )
              )}
            </strong>
          );
        }
        return (
          <React.Fragment key={idx}>
            {renderBoldAndGlossaryProse(seg.content, idx, seenIds, irAGlosario, excludeGlossaryId)}
          </React.Fragment>
        );
      })}
    </Wrapper>
  );
};
