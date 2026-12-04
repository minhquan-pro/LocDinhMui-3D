let ctx = null
let noise = null
let resuming = null

function setup() {
  if (!window.AudioContext) return null
  if (!ctx) {
    ctx = new AudioContext()
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  return ctx
}

export function unlockBoom() {
  if (setup()?.state !== 'suspended' || resuming) return
  resuming = ctx.resume().finally(() => {
    resuming = null
  })
}

function burst(at, { freq, gain, decay, offset = 0 }) {
  const src = ctx.createBufferSource()
  src.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = freq
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0.0001, at)
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.008)
  amp.gain.exponentialRampToValueAtTime(0.0001, at + decay)
  src.connect(filter).connect(amp).connect(ctx.destination)
  src.start(at, offset)
  src.stop(at + decay + 0.05)
}

export function playBoom(delay = 0) {
  if (!setup()) return
  if (resuming) {
    resuming.then(() => playBoom(delay), () => {})
    return
  }
  if (ctx.state !== 'running') return
  const at = ctx.currentTime + delay
  burst(at, { freq: 180, gain: 0.9, decay: 0.9 })
  burst(at, { freq: 1800, gain: 0.25, decay: 0.25, offset: 0.5 })
  for (let i = 0; i < 9; i++) {
    burst(at + 0.25 + Math.random() * 0.7, { freq: 4000 + Math.random() * 3000, gain: 0.05 + Math.random() * 0.06, decay: 0.04, offset: Math.random() })
  }
}
