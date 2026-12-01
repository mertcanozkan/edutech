import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/** Renders trusted-format Markdown safely (raw HTML is not rendered). */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        "prose prose-slate max-w-none dark:prose-invert",
        "prose-headings:font-display prose-headings:tracking-tight prose-a:text-link",
        "prose-pre:rounded-2xl prose-pre:border prose-pre:border-line prose-pre:bg-ink-950 prose-pre:text-ink-100",
        "prose-code:before:content-none prose-code:after:content-none",
        "prose-blockquote:border-l-brand-500 prose-blockquote:bg-brand-50/60 prose-blockquote:py-1 prose-blockquote:not-italic dark:prose-blockquote:bg-brand-950/40",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children, ...props }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} {...props} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {children}
                {external && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            );
          },
          pre: ({ children, ...props }) => (
            // Scrollable code blocks must be keyboard-focusable (WCAG 2.1.1).
            <pre tabIndex={0} {...props}>
              {children}
            </pre>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
