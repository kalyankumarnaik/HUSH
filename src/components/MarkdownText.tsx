"use client";

import React from "react";

interface MarkdownTextProps {
  content: string;
  className?: string;
}

const TOKEN_REGEX =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|https?:\/\/[^\s<>)\]]+)/g;

function renderInlineTokens(text: string): React.ReactNode[] {
  const parts = text.split(TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[12.5px] text-blue-700"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\//i.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue-700 underline decoration-blue-600/40 underline-offset-2 transition-colors hover:text-blue-800"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownText({ content, className = "" }: MarkdownTextProps) {
  const lines = content.split("\n");

  return (
    <div className={`space-y-1 text-[14px] leading-relaxed text-slate-800 ${className}`}>
      {lines.map((line, lineIdx) => {
        const trimmed = line.trimStart();

        if (trimmed.startsWith("> ")) {
          return (
            <blockquote
              key={lineIdx}
              className="border-l-2 border-blue-400 pl-2.5 italic text-slate-600"
            >
              {renderInlineTokens(trimmed.slice(2))}
            </blockquote>
          );
        }

        if (/^[-*]\s+/.test(trimmed)) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
              <span className="break-words">
                {renderInlineTokens(trimmed.replace(/^[-*]\s+/, ""))}
              </span>
            </div>
          );
        }

        return (
          <p key={lineIdx} className="break-words">
            {renderInlineTokens(line)}
          </p>
        );
      })}
    </div>
  );
}
