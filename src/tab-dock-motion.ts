const DURATION_MS = 480
const STEPS = 32
const SPRING = 9

/** 選択中のピルの見た目の中心。移動中なら、その時点の位置を返す。 */
export function measureDockPill(root: ParentNode): number | null {
  const rect = root.querySelector('.tab-dock__pill')?.getBoundingClientRect()
  return rect && rect.width > 0 ? rect.left + rect.width / 2 : null
}

/** 直前に見えていた位置から、選択中のタブの位置までピルを動かす。 */
export function animateDockPill(root: ParentNode, previousCenter: number | null): void {
  const pill = root.querySelector<HTMLElement>('.tab-dock__pill')
  const labels = root.querySelector<HTMLElement>('.tab-dock__pill-labels')
  if (!pill || !labels || typeof pill.animate !== 'function') return

  // 移動中に次のタブが押されたときは、前の動きを止めてから測り直す。
  for (const element of [pill, labels]) {
    element.getAnimations().forEach((animation) => animation.cancel())
  }

  const center = measureDockPill(root)
  if (previousCenter === null || center === null) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const distance = previousCenter - center
  if (Math.abs(distance) < 1) return

  const maxStretch = Math.min(Math.abs(distance) / 1000, 0.24)
  const pillFrames: Keyframe[] = []
  const labelFrames: Keyframe[] = []
  for (let step = 0; step <= STEPS; step += 1) {
    const time = step / STEPS
    const remaining = distance * (springRemaining(time) - springRemaining(1) * time)
    // 速いほど横へ伸び、止まるときに少しだけ揺り戻す。
    const speed = SPRING * time * Math.exp(1 - SPRING * time)
    const rebound = time > 0.45 ? Math.sin((Math.PI * (time - 0.45)) / 0.55) : 0
    const last = step === STEPS
    const x = last ? 0 : remaining
    const scaleX = last ? 1 : 1 + maxStretch * speed - 0.03 * rebound
    const scaleY = last ? 1 : 1 - 0.1 * speed + 0.03 * rebound

    pillFrames.push({ transform: `translateX(${x}px) scale(${scaleX}, ${scaleY})` })
    // ピルの中の文字は逆向きに動かし、画面上では元の文字と同じ位置に留める。
    labelFrames.push({ transform: `scale(${1 / scaleX}, ${1 / scaleY}) translateX(${-x}px)` })
  }

  pill.animate(pillFrames, DURATION_MS)
  labels.animate(labelFrames, DURATION_MS)
}

/** ゆっくり動き出し、行き過ぎずに止まるばねの、残り距離の割合。 */
function springRemaining(time: number): number {
  return (1 + SPRING * time) * Math.exp(-SPRING * time)
}
