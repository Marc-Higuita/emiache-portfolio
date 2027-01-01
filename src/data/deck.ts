export type Cat = 'actuar' | 'escribir' | 'dibujar' | 'reto'
export const CATS: Cat[] = ['actuar', 'escribir', 'dibujar', 'reto']

export const BACK: Record<Cat, string> = {
  actuar: '/comuni/cards/back-01.webp',
  escribir: '/comuni/cards/back-02.webp',
  dibujar: '/comuni/cards/back-05.webp',
  reto: '/comuni/cards/back-04.webp',
}
