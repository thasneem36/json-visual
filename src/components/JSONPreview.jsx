import { useMemo } from 'react'

const C = {
  key:   '#8b8fa8',
  str:   '#7dd3a8',
  num:   '#7dd3fc',
  bool:  '#f0abfc',
  null:  '#f0abfc',
  punct: '#4a4a5e',
  ws:    '#e8e8ea',
}

function tokenize(line) {
  const tokens = []
  const re = /("(?:[^"\\]|\\.)*")\s*:|("(?:[^"\\]|\\.)*")|(\btrue\b|\bfalse\b|\bnull\b)|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}\[\],])/g
  let last = 0
  let m

  while ((m = re.exec(line)) !== null) {
    if (m.index > last) tokens.push({ t: line.slice(last, m.index), c: C.ws })

    if (m[1] != null) {
      tokens.push({ t: m[1], c: C.key })
      tokens.push({ t: line.slice(m.index + m[1].length, re.lastIndex), c: C.punct })
    } else if (m[2] != null) {
      tokens.push({ t: m[2], c: C.str })
    } else if (m[3] != null) {
      tokens.push({ t: m[3], c: m[3] === 'null' ? C.null : C.bool })
    } else if (m[4] != null) {
      tokens.push({ t: m[4], c: C.num })
    } else {
      tokens.push({ t: m[5], c: C.punct })
    }

    last = re.lastIndex
  }

  if (last < line.length) tokens.push({ t: line.slice(last), c: C.ws })
  return tokens
}

export default function JSONPreview({ data }) {
  const lines = useMemo(() => JSON.stringify(data, null, 2).split('\n'), [data])

  return (
    <div className="json-preview">
      {lines.map((line, i) => (
        <div key={i} className="json-line">
          <span className="ln">{i + 1}</span>
          <span className="lc">
            {tokenize(line).map((tok, j) => (
              <span key={j} style={{ color: tok.c }}>{tok.t}</span>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
