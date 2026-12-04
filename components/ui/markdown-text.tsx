import type { ReactNode } from "react";

interface MarkdownTextProps {
  content: string;
  className?: string;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokenPattern =
    /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\n]+\*|_([^_\n]+)_|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\))/g;
  const nodes: ReactNode[] = [];
  let start = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > start) nodes.push(text.slice(start, match.index));
    const token = match[0];
    if (token.startsWith("**") || token.startsWith("__")) {
      nodes.push(<strong key={match.index}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      nodes.push(<code key={match.index}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("[")) {
      nodes.push(
        <a
          key={match.index}
          href={match[4]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          {match[3]}
        </a>
      );
    } else {
      nodes.push(<em key={match.index}>{token.slice(1, -1)}</em>);
    }
    start = tokenPattern.lastIndex;
  }

  if (start < text.length) nodes.push(text.slice(start));
  return nodes;
}

export function MarkdownText({ content, className }: MarkdownTextProps) {
  const blocks = content.trim().split(/\n\s*\n/);

  return (
    <div className={className}>
      {blocks.map((block, index) => {
        const lines = block.split("\n");
        const heading = /^(#{1,6})\s+(.+)$/.exec(lines[0]);
        if (heading) {
          const Heading = `h${heading[1].length}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
          return (
            <Heading key={index} className="font-semibold">
              {renderInlineMarkdown(heading[2])}
            </Heading>
          );
        }

        if (lines.every((line) => /^\s*[-*]\s+/.test(line))) {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {renderInlineMarkdown(line.replace(/^\s*[-*]\s+/, ""))}
                </li>
              ))}
            </ul>
          );
        }

        if (lines.every((line) => /^\s*\d+[.)]\s+/.test(line))) {
          return (
            <ol key={index} className="list-decimal space-y-1 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {renderInlineMarkdown(line.replace(/^\s*\d+[.)]\s+/, ""))}
                </li>
              ))}
            </ol>
          );
        }

        if (block.startsWith("```") && block.endsWith("```")) {
          return (
            <pre key={index} className="overflow-x-auto">
              <code>{block.replace(/^```[^\n]*\n?/, "").replace(/\n?```$/, "")}</code>
            </pre>
          );
        }

        return (
          <p key={index} className="whitespace-pre-wrap">
            {renderInlineMarkdown(block)}
          </p>
        );
      })}
    </div>
  );
}
