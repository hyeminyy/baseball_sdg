import ReactMarkdown from 'react-markdown';
import Image from 'next/image';

interface MarkdownBodyProps {
  content: string;
}

export default function MarkdownBody({ content }: MarkdownBodyProps) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h1 className="text-[28px] font-bold leading-tight tracking-tight text-primary mt-10 mb-4 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-[22px] font-bold leading-snug text-primary mt-8 mb-3 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[18px] font-bold text-primary mt-6 mb-2">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-[17px] text-on-surface-variant leading-[1.85] mb-5">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-primary">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-secondary">{children}</em>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-outside pl-6 mb-5 space-y-1.5 text-[17px] text-on-surface-variant leading-[1.85]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside pl-6 mb-5 space-y-1.5 text-[17px] text-on-surface-variant leading-[1.85]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li>{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-[3px] border-primary/20 pl-5 my-6 text-secondary italic">
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr className="border-none border-t border-surface-container my-10" />
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline underline-offset-2 hover:opacity-70 transition-opacity"
            >
              {children}
            </a>
          ),
          img: ({ src, alt }) =>
            typeof src === 'string' && src ? (
              <span className="block my-6 rounded-lg overflow-hidden">
                <Image
                  src={src}
                  alt={alt ?? ''}
                  width={800}
                  height={500}
                  className="w-full object-cover rounded-lg"
                  unoptimized={src.endsWith('.svg')}
                />
              </span>
            ) : null,
          code: ({ children }) => (
            <code className="bg-surface-container-low px-1.5 py-0.5 rounded text-[14px] font-mono text-primary">
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="bg-surface-container-low rounded-lg p-4 overflow-x-auto mb-5 text-[14px]">
              {children}
            </pre>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
