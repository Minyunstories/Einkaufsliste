/** A copy with one entry moved up (-1) or down (1). */
export function moved<T>(list: T[], index: number, by: number): T[] {
  const next = [...list]
  const [entry] = next.splice(index, 1)
  next.splice(index + by, 0, entry)
  return next
}
