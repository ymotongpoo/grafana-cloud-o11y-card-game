// Seedable PRNG (mulberry32). State is a plain number kept in GameState so
// every game is reproducible from its seed.

export function nextFloat(state: number): [value: number, nextState: number] {
  const s = (state + 0x6d2b79f5) | 0
  let t = s
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296
  return [value, s]
}

export function nextInt(state: number, maxExclusive: number): [value: number, nextState: number] {
  const [v, s] = nextFloat(state)
  return [Math.floor(v * maxExclusive), s]
}

export function shuffled<T>(arr: readonly T[], state: number): [shuffled: T[], nextState: number] {
  const out = [...arr]
  let s = state
  for (let i = out.length - 1; i > 0; i--) {
    let j: number
    ;[j, s] = nextInt(s, i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return [out, s]
}
