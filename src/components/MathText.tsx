import React, { useMemo } from 'react';
import katex from 'katex';
import { useGlossaryNavigation } from '../context/GlossaryContext';
import { GlossaryIndex, useOptionalSubject } from '../context/SubjectContext';

interface MathTextProps {
  text: string;
  className?: string;
  block?: boolean;
  disableGlossaryRefs?: boolean;
  excludeGlossaryId?: string;
}

interface Segment {
  type: 'text' | 'bold' | 'inline-code' | 'inline-math' | 'display-math';
  content: string;
}

function findClosingBold(input: string, from: number): number {
  let i = from;
  let inMath = false;
  let inCode = false;
  while (i < input.length) {
    if (!inMath && input[i] === '`') {
      inCode = !inCode;
      i += 1;
      continue;
    }
    if (inCode) {
      i += 1;
      continue;
    }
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
    if (input[i] === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1 && end > i + 1) {
        flushText();
        segments.push({
          type: 'inline-code',
          content: input.slice(i + 1, end),
        });
        i = end + 1;
        continue;
      }
    }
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
  glossaryIndex: GlossaryIndex | null,
  excludeGlossaryId?: string
): React.ReactNode[] {
  if (!irAGlosario || !glossaryIndex?.regexSource) {
    return [<React.Fragment key={keyPrefix}>{plain}</React.Fragment>];
  }

  const glossaryRegex = new RegExp(glossaryIndex.regexSource, 'gi');
  const out: React.ReactNode[] = [];
  let lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = glossaryRegex.exec(plain)) !== null) {
    const matchedText = match[0];
    const start = match.index;
    const entrada = glossaryIndex.aliasMap.get(matchedText.toLowerCase());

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
  glossaryIndex: GlossaryIndex | null,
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
            glossaryIndex,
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
          glossaryIndex,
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
  const subject = useOptionalSubject();
  const glossaryIndex = subject?.glossaryIndex ?? null;
  const segments = useMemo(() => parseMathSegments(text), [text]);
  const irAGlosario = disableGlossaryRefs ? null : glossaryNav?.irAGlosario ?? null;

  const Wrapper = block ? 'div' : 'span';
  const seenIds = new Set<string>();

  return (
    <Wrapper className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'inline-code') {
          return (
            <code
              key={idx}
              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 font-mono text-[0.875em] text-slate-900 dark:text-slate-100 break-words"
            >
              {seg.content}
            </code>
          );
        }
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
                inner.type === 'inline-code' ? (
                  <code
                    key={innerIdx}
                    className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 font-mono text-[0.875em] font-medium text-slate-900 dark:text-slate-100 break-words"
                  >
                    {inner.content}
                  </code>
                ) : inner.type === 'inline-math' ? (
                  <MathFormula key={innerIdx} formula={inner.content} />
                ) : (
                  <React.Fragment key={innerIdx}>
                    {annotateProseWithGlossary(
                      inner.content,
                      `${idx}-bi-${innerIdx}`,
                      seenIds,
                      irAGlosario,
                      glossaryIndex,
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
            {renderBoldAndGlossaryProse(
              seg.content,
              idx,
              seenIds,
              irAGlosario,
              glossaryIndex,
              excludeGlossaryId
            )}
          </React.Fragment>
        );
      })}
    </Wrapper>
  );
};
