import { QUE } from '../data/que.js'

export function drawQue(rng, lastId = null) {
  const pool = QUE.filter((q) => q.id !== lastId)
  return pool[Math.floor(rng() * pool.length)]
}
