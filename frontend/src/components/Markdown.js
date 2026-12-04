"use client";

import { memo, useState, isValidElement } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Check, Copy } from "./Icons";

function textOf(node) {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) return textOf(node.props.children);
  return "";
}

function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);
  const child = Array.isArray(children) ? children[0] : children;
  const lang = /language-([\w-]+)/.exec(child?.props?.className || "")?.[1] || "code";
  async function copy() {
    try {
      await navigator.clipboard.writeText(textOf(child?.props?.children).replace(/\n$/, ""));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard blocked */ }
  }
  return (
    <div className="code-wrap">
      <div className="code-bar">
        <span>{lang}</span>
        <button onClick={copy} className="flex items-center gap-1.5 rounded-md px-2 py-1 transition hover:bg-white/10 hover:text-white">
          {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
        </button>
      </div>
      <pre>{children}</pre>
    </div>
  );
}

const components = {
  pre: CodeBlock,
  a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />
};

function Markdown({ children, streaming = false }) {
  return (
    <div className={`md ${streaming ? "stream-caret" : ""}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[[rehypeHighlight, { detect: true, ignoreMissing: true }]]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
export default memo(Markdown);
