import React, { useEffect, useState } from 'react';
import { isInternalLinkHref, parseInlineMarkdownLinks } from '../../utils/internalLinks';
import { hasLatexDelimiters, loadKatex, parseLatexSegments } from '../../utils/latexRenderer';

export interface MathTextProps {
  text: string;
  onNavigateInternalLink?: (href: string) => void;
  disableLinks?: boolean;
}

const KatexSpan: React.FC<{ tex: string; display: boolean }> = ({ tex, display }) => {
  const [rendered, setRendered] = useState<{ html: string; error?: string } | null>(null);

  useEffect(() => {
    let active = true;
    loadKatex()
      .then((katex) => {
        if (!active) return;
        const api = katex.default || katex;
        try {
          const html = api.renderToString(tex, {
            displayMode: display,
            throwOnError: true,
            strict: 'ignore',
          });
          setRendered({ html });
        } catch (err) {
          setRendered({
            html: '',
            error: err instanceof Error ? err.message : 'Sintaxis LaTeX inválida',
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setRendered({ html: '', error: 'No se pudo cargar KaTeX' });
      });

    return () => {
      active = false;
    };
  }, [tex, display]);

  if (!rendered) {
    return (
      <span className="font-mono text-[0.9em] opacity-75">
        {display ? `$$${tex}$$` : `$${tex}$`}
      </span>
    );
  }

  if (rendered.error) {
    return (
      <span
        title={`Error LaTeX: ${rendered.error}`}
        className="inline-block px-1 py-0.5 rounded border border-amber-400/80 bg-amber-50/70 dark:bg-amber-950/40 font-mono text-[0.88em] text-amber-800 dark:text-amber-300"
      >
        {display ? `$$${tex}$$` : `$${tex}$`}
      </span>
    );
  }

  if (display) {
    return (
      <span
        className="block my-1 overflow-x-auto text-center"
        dangerouslySetInnerHTML={{ __html: rendered.html }}
      />
    );
  }

  return (
    <span
      className="inline-block align-middle mx-0.5"
      dangerouslySetInnerHTML={{ __html: rendered.html }}
    />
  );
};

const renderMathSegments = (value: string, keyPrefix: string) => {
  if (!hasLatexDelimiters(value)) return value;
  const parts = parseLatexSegments(value);
  return parts.map((part, idx) => {
    if (part.type === 'text') {
      return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part.value}</React.Fragment>;
    }
    return <KatexSpan key={`${keyPrefix}-m-${idx}`} tex={part.value} display={part.display} />;
  });
};

export const MathText: React.FC<MathTextProps> = ({
  text,
  onNavigateInternalLink,
  disableLinks = false,
}) => {
  if (!text) return null;

  if (disableLinks || !text.includes('](')) {
    return <>{renderMathSegments(text, 'plain')}</>;
  }

  const segments = parseInlineMarkdownLinks(text);
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return (
            <React.Fragment key={`seg-${idx}`}>
              {renderMathSegments(seg.value, `s-${idx}`)}
            </React.Fragment>
          );
        }
        const internal = isInternalLinkHref(seg.href);
        return (
          <a
            key={`lnk-${idx}`}
            href={seg.href}
            target={internal ? undefined : '_blank'}
            rel={internal ? undefined : 'noopener noreferrer'}
            onClick={(e) => {
              e.stopPropagation();
              if (internal && onNavigateInternalLink) {
                e.preventDefault();
                onNavigateInternalLink(seg.href);
              }
            }}
            className="underline decoration-blue-400/70 text-blue-600 dark:text-sky-300 hover:text-blue-800 dark:hover:text-sky-200 cursor-pointer"
          >
            {seg.label}
          </a>
        );
      })}
    </>
  );
};
