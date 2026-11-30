import React from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const isSafeHref = (href = '') => {
  const trimmed = String(href).trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:';
  } catch {
    return false;
  }
};

/**
 * Reusable GitHub-Flavored Markdown viewer styled for the ZSW Watches design system.
 * Supports GFM tables, task lists, strikethrough, blockquotes, and code blocks without raw HTML injection.
 */
const MarkdownViewer = ({ content = '', className = '' }) => {
  if (!content || typeof content !== 'string') return null;

  return (
    <div className={`text-sm text-[#222222] leading-relaxed space-y-3 ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-caslon text-2xl sm:text-3xl text-[#111111] font-normal border-b border-[#EAEAEA] pb-2 mt-4 mb-3">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-caslon text-xl sm:text-2xl text-[#111111] font-normal border-b border-[#F0EFEA] pb-1.5 mt-4 mb-2">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-caslon text-lg text-[#111111] font-semibold mt-3 mb-1.5">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="font-sans text-xs uppercase tracking-[0.14em] font-bold text-[#8B5A2B] mt-3 mb-1">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="text-[#333333] leading-relaxed">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1.5 text-[#333333]">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1.5 text-[#333333]">{children}</ol>,
          li: ({ children, className: liClass = '' }) => (
            <li className={liClass.includes('task-list-item') ? 'list-none -ml-5 flex items-start gap-2' : 'pl-0.5'}>
              {children}
            </li>
          ),
          input: ({ checked, ...props }) => (
            <input
              type="checkbox"
              checked={Boolean(checked)}
              readOnly
              className="mt-1 accent-[#111827] rounded-xs cursor-default"
              {...props}
            />
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#8B5A2B] bg-[#FAF9F8] pl-4 pr-3 py-2.5 italic text-[#444444] rounded-r-[2px]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="border-t border-[#E5E5E5] my-4" />,
          table: ({ children }) => (
            <div className="w-full overflow-x-auto border border-[#E5E5E5] rounded-[2px] my-3">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-[#F8F8F7] border-b border-[#E5E5E5] text-[#111111]">{children}</thead>,
          th: ({ children }) => <th className="px-3 py-2 font-semibold uppercase tracking-wider text-[11px]">{children}</th>,
          td: ({ children }) => <td className="px-3 py-2 border-t border-[#F0EFEA] text-[#333333]">{children}</td>,
          code: ({ inline, className: codeClass, children }) =>
            inline || !codeClass ? (
              <code className="px-1.5 py-0.5 bg-[#F4F2EE] border border-[#E5E5E5] rounded-[2px] font-mono text-[12px] text-[#111111]">
                {children}
              </code>
            ) : (
              <pre className="p-3 bg-[#111827] text-[#F8F8F7] rounded-[2px] overflow-x-auto font-mono text-xs leading-relaxed">
                <code className={codeClass}>{children}</code>
              </pre>
            ),
          a: ({ href = '', children }) => {
            if (!isSafeHref(href)) {
              return <span className="text-[#595959] underline">{children}</span>;
            }
            if (href.startsWith('/')) {
              return (
                <Link to={href} className="text-[#8B5A2B] hover:text-[#111111] underline underline-offset-4 font-medium">
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8B5A2B] hover:text-[#111111] underline underline-offset-4 font-medium"
              >
                {children}
              </a>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownViewer;
