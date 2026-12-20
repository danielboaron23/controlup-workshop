// Read-only script source: line numbers and light syntax colouring.
// The colouring is a few regular expressions per language, enough for a design demo.
import './code-view.css'

export type CodeLanguage = 'powershell' | 'cmd'

type Rule = [kind: string, pattern: RegExp]

const RULES: Record<CodeLanguage, Rule[]> = {
  powershell: [
    ['com', /^#.*/],
    ['str', /^"(?:[^"`]|`.)*"|^'[^']*'/],
    ['type', /^\[[A-Za-z][\w.]*\]/],
    ['var', /^\$[A-Za-z_][\w:]*/],
    ['par', /^-[A-Za-z]+/],
    ['cmd', /^[A-Z][a-z]+-[A-Z][A-Za-z]+/],
    ['num', /^\d+/],
  ],
  cmd: [
    ['com', /^REM\b.*/i],
    ['str', /^"[^"]*"/],
    ['var', /^%[^%\s"]+%|^%~?\d/],
    ['par', /^\/[A-Za-z]\b/],
    ['cmd', /^(?:echo|setlocal|endlocal|taskkill|set|if|exist|rd|del|goto|exit)\b/i],
    ['num', /^\d+/],
  ],
}

interface Token {
  className: string
  text: string
}

function tokenize(line: string, language: CodeLanguage): Token[] {
  const tokens: Token[] = []
  let rest = line
  while (rest.length) {
    let className = 'plain'
    let text = rest[0]
    for (const [kind, pattern] of RULES[language]) {
      const match = rest.match(pattern)
      if (match && match[0].length) {
        className = `tk-${kind}`
        text = match[0]
        break
      }
    }
    const last = tokens[tokens.length - 1]
    if (className === 'plain' && last?.className === 'plain') last.text += text
    else tokens.push({ className, text })
    rest = rest.slice(text.length)
  }
  return tokens.length ? tokens : [{ className: 'plain', text: ' ' }]
}

export function CodeView({ lines, language, className, label }: { lines: string[]; language: CodeLanguage; className?: string; label: string }) {
  return (
    <div className={className} tabIndex={0} role="region" aria-label={label}>
      {lines.map((line, index) => (
        <div className="code-line" key={index}>
          <span className="code-line-number" aria-hidden="true">
            {index + 1}
          </span>
          <span className="code-line-source">
            {tokenize(line, language).map((token, i) => (
              <span className={token.className} key={i}>
                {token.text}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
