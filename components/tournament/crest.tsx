// Teams have no logos, so the public themes show a monogram "crest" instead.
// Each theme shapes it differently (hexagon, shield, circle, square) in CSS.

const HUES = [4, 28, 48, 150, 172, 200, 222, 262, 292, 330]

export function initials(name?: string | null): string {
  if (!name) return '?'
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, '').trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

function hueFor(name: string): number {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return HUES[h % HUES.length]
}

export function Crest({ name }: { name?: string | null }) {
  return (
    <span
      className="tk-crest"
      style={{ '--tk-crest-h': hueFor(name ?? '') } as React.CSSProperties}
      aria-hidden="true"
    >
      <span>{initials(name)}</span>
    </span>
  )
}
