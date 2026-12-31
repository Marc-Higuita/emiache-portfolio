/** Nothing stays blank because one request failed: pictures, sequences and models are asked for again. */
const WAIT = [600, 2000, 5000]
const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function again<T>(ask: () => Promise<T>): Promise<T> {
  for (const ms of WAIT) {
    try {
      return await ask()
    } catch {
      await rest(ms)
    }
  }
  return ask()
}

export const picture = (src: string) =>
  again(async () => {
    const i = new Image()
    i.src = src
    await i.decode()
    return i
  })

const tries = new WeakMap<Element, number>()
function renew(img: HTMLImageElement) {
  if (img.srcset) img.srcset = img.getAttribute('srcset')!
  else img.src = img.getAttribute('src')!
}

/** Once, before the page is drawn. */
export function mend() {
  document.addEventListener(
    'error',
    (e) => {
      const img = e.target
      if (!(img instanceof HTMLImageElement) || !img.getAttribute('src')) return
      const n = tries.get(img) ?? 0
      if (n >= WAIT.length) return
      tries.set(img, n + 1)
      setTimeout(() => img.isConnected && renew(img), WAIT[n])
    },
    true,
  )
  // the line came back: whatever was given up gets a new chance
  addEventListener('online', () => {
    for (const img of document.images) if (img.complete && !img.naturalWidth && img.getAttribute('src')) renew(img)
  })
  // three.js asks for models with fetch and remembers a failure for good, so it only ever sees whole files
  const plain = window.fetch.bind(window)
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (!url.includes('/models/')) return plain(input, init)
    return again(async () => {
      const r = await plain(url, init)
      if (r.status >= 500) throw new Error(String(r.status))
      return new Response(await r.arrayBuffer(), { status: r.status, headers: r.headers })
    })
  }
}
