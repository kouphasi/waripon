const DURATION_MS = 460

/** 選択中のピルの見た目の中心。移動中なら、その時点の位置を返す。 */
export function measureDockPill(root: ParentNode): number | null {
  const rect = root.querySelector('.tab-dock__pill')?.getBoundingClientRect()
  return rect && rect.width > 0 ? rect.left + rect.width / 2 : null
}

/**
 * 画面全体を描き直すとCSSトランジションが働かないため、
 * 描き直す前の位置から新しい位置まで動かして見せる。
 */
export function animateDockPill(root: ParentNode, previousCenter: number | null): void {
  const pill = root.querySelector<HTMLElement>('.tab-dock__pill')
  const center = measureDockPill(root)
  if (!pill || previousCenter === null || center === null) return
  if (typeof pill.animate !== 'function') return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const distance = previousCenter - center
  if (Math.abs(distance) < 1) return

  pill.animate(
    { translate: [`${distance}px 0`, '0 0'] },
    { duration: DURATION_MS, easing: 'cubic-bezier(0.3, 0.9, 0.3, 1)' },
  )

  // 移動中は水滴のように横へ伸び、止まるときに少しだけ揺り戻す。
  const stretch = 1 + Math.min(Math.abs(distance) / 1000, 0.24)
  pill.animate(
    {
      scale: ['1 1', `${stretch} 0.9`, '0.97 1.04', '1 1'],
      offset: [0, 0.3, 0.72, 1],
    },
    { duration: DURATION_MS, easing: 'ease-out' },
  )

  // ピルが着く前に選択中の文字色へ変わると背景に埋もれるため、到着に合わせて変える。
  const selected = root.querySelector<HTMLElement>('.tab-dock__button[aria-current="page"]')
  const idle = root.querySelector<HTMLElement>('.tab-dock__button:not([aria-current="page"])')
  if (selected && idle) {
    selected.animate(
      { color: [getComputedStyle(idle).color, getComputedStyle(selected).color] },
      { duration: DURATION_MS * 0.4, easing: 'ease-in' },
    )
  }
}
