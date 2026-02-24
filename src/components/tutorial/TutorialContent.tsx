'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useEffect, useState } from 'react';

interface TutorialContentProps {
  content: string;
}

export function TutorialContent({ content }: TutorialContentProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none prose-sm sm:prose-base">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match;

            if (isInline) {
              return (
                <code
                  className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-sm font-mono"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <div className="rounded-xl overflow-hidden my-4 border border-neutral-200 dark:border-neutral-700 shadow-sm">
                <div className="flex items-center justify-between px-4 py-2 bg-neutral-100 dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700">
                  <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
                    {match[1]}
                  </span>
                </div>
                <SyntaxHighlighter
                  style={isDark ? oneDark : oneLight}
                  language={match[1]}
                  PreTag="div"
                  customStyle={{
                    margin: 0,
                    borderRadius: 0,
                    fontSize: '0.875rem',
                    lineHeight: '1.6',
                  }}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              </div>
            );
          },
          h2({ children }) {
            return (
              <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 mt-6 mb-3 flex items-center gap-2">
                {children}
              </h2>
            );
          },
          ul({ children }) {
            return (
              <ul className="space-y-1.5 my-3 pl-4">
                {children}
              </ul>
            );
          },
          li({ children }) {
            return (
              <li className="text-neutral-700 dark:text-neutral-300 flex items-start gap-2 text-sm">
                <span className="text-blue-500 mt-1 flex-shrink-0">•</span>
                <span>{children}</span>
              </li>
            );
          },
          ol({ children }) {
            return (
              <ol className="space-y-2 my-3 pl-2 list-decimal list-inside">
                {children}
              </ol>
            );
          },
          p({ children }) {
            return (
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed text-sm my-2">
                {children}
              </p>
            );
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
