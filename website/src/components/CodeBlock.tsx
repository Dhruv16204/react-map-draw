import { useState, type ReactNode } from 'react'
import { CheckIcon, CopyIcon } from './Icons'

type CodeBlockProps = {
  code: string
  title?: string
  language?: string
  maxHeight?: number
}

const TOKEN_REGEX =
  /(\/\/[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|<\/?[A-Z][A-Za-z0-9]*|\b(?:import|from|export|type|const|let|return|if|else|await|function|true|false|null|console)\b|\b\d+(?:\.\d+)?\b)/g

function highlightLine(line: string): ReactNode[] {
  const parts: ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  TOKEN_REGEX.lastIndex = 0
  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index))
    }
    const token = match[0]
    let cls = 'tok-kw'
    if (token.startsWith('//')) cls = 'tok-com'
    else if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) cls = 'tok-str'
    else if (token.startsWith('<')) cls = 'tok-tag'
    else if (/^\d/.test(token)) cls = 'tok-num'

    parts.push(
      <span key={match.index} className={cls}>
        {token}
      </span>
    )
    lastIndex = match.index + token.length
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex))
  }
  return parts.length > 0 ? parts : ['\u00A0']
}

export function CodeBlock({ code, title, language = 'tsx', maxHeight }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  const lines = code.split('\n')

  return (
    <div className="code-card">
      <div className="code-card-header">
        <div className="code-card-meta">
          <span className="code-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="code-card-title">{title ?? language}</span>
        </div>
        <button className="copy-btn" onClick={handleCopy} type="button">
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="code-pre" style={maxHeight ? { maxHeight } : undefined}>
        <code className="code-pre-inner">
          {lines.map((line, i) => (
            <div className="code-line" key={i}>
              {highlightLine(line)}
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}
