// A short synthesised drum hit for scene changes (no audio file needed).
let ctx: AudioContext | null = null

export function dhol(strong = false) {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const hit = (at: number, freq: number, gain: number) => {
      const osc = ctx!.createOscillator()
      const amp = ctx!.createGain()
      osc.frequency.setValueAtTime(freq, at)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.4, at + 0.22)
      amp.gain.setValueAtTime(gain, at)
      amp.gain.exponentialRampToValueAtTime(0.001, at + 0.28)
      osc.connect(amp).connect(ctx!.destination)
      osc.start(at)
      osc.stop(at + 0.3)
    }
    const now = ctx.currentTime
    hit(now, 160, 0.5)
    if (strong) { hit(now + 0.16, 240, 0.3); hit(now + 0.3, 160, 0.55) }
  } catch { /* no Web Audio: the story simply plays without drums */ }
}
