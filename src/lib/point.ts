/**
 * Where the visitor is pointing, whatever they point with. A mouse reports as it moves; a finger reports
 * from the moment it lands, also while it scrolls, and its place stays warm a little after it lifts,
 * so that a plain tap is enough to see the thing react.
 */
export function onPoint(host: Window | HTMLElement, move: (x: number, y: number) => void, out?: () => void) {
  let cool = 0
  const mouse = (e: Event) => (e as PointerEvent).pointerType === 'mouse' && move((e as PointerEvent).clientX, (e as PointerEvent).clientY)
  const left = (e: Event) => (e as PointerEvent).pointerType === 'mouse' && out?.()
  const touch = (e: Event) => {
    const f = (e as TouchEvent).touches[0]
    clearTimeout(cool)
    if (f) move(f.clientX, f.clientY)
  }
  const lift = () => {
    clearTimeout(cool)
    cool = window.setTimeout(() => out?.(), 1100)
  }
  const all: [string, (e: Event) => void][] = [['pointermove', mouse], ['pointerleave', left], ['touchstart', touch], ['touchmove', touch], ['touchend', lift], ['touchcancel', lift]]
  for (const [n, f] of all) host.addEventListener(n, f, { passive: true })
  return () => {
    clearTimeout(cool)
    for (const [n, f] of all) host.removeEventListener(n, f)
  }
}

/** Two quick taps in the same place. Browsers disagree on sending `dblclick` for fingers, so it is counted here. */
export function twice() {
  let at = 0
  let [x, y] = [0, 0]
  return (e: { clientX: number; clientY: number; timeStamp: number }) => {
    const pair = e.timeStamp - at < 340 && Math.hypot(e.clientX - x, e.clientY - y) < 30
    at = pair ? 0 : e.timeStamp
    ;[x, y] = [e.clientX, e.clientY]
    return pair
  }
}
