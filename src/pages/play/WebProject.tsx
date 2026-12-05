import { useState } from 'react'
import { PlayShell, Stage } from './PlayShell'
import { UI, useT, type L } from '../../lib/i18n'

const SITES: Record<string, { url: string; context: { title: L; body: L }[] }> = {
  abraxas: {
    url: 'https://abraxas-cop.vercel.app/',
    context: [
      {
        title: { en: 'Project', es: 'Proyecto' },
        body: {
          en: 'A web museum that recovers the work of the artist Abraxas Aguilar, built as a set of rooms by different teams.',
          es: 'Un museo web que recupera la obra del artista Abraxas Aguilar, construido como un conjunto de salas por distintos equipos.',
        },
      },
      {
        title: { en: 'My part', es: 'Mi parte' },
        body: { en: 'I designed and developed Room 4.', es: 'Diseñé y desarrollé la Sala 4.' },
      },
      {
        title: { en: 'Stack', es: 'Stack' },
        body: { en: 'React, deployed on Vercel. Code on my GitHub.', es: 'React, desplegado en Vercel. Código en mi GitHub.' },
      },
    ],
  },
  pelotonsync: {
    url: 'https://pelotonsync.vercel.app/',
    context: [
      {
        title: { en: 'Project', es: 'Proyecto' },
        body: {
          en: 'A digital platform to manage cycling teams and riders.',
          es: 'Una plataforma digital para gestionar equipos y corredores de ciclismo.',
        },
      },
      {
        title: { en: 'Why', es: 'Por qué' },
        body: {
          en: 'It grew out of my work with cycling: posters for races led to tools for the teams behind them.',
          es: 'Nació de mi trabajo con el ciclismo: de hacer pósters de carreras pasé a hacer herramientas para los equipos.',
        },
      },
      {
        title: { en: 'Stack', es: 'Stack' },
        body: { en: 'React, deployed on Vercel. Code on my GitHub.', es: 'React, desplegado en Vercel. Código en mi GitHub.' },
      },
    ],
  },
}

/** Live preview in a browser frame. Some sites refuse to be framed, so the link is always there. */
export default function WebProject({ slug }: { slug: 'abraxas' | 'pelotonsync' }) {
  const t = useT()
  const site = SITES[slug]
  const [load, setLoad] = useState(false)
  return (
    <PlayShell slug={slug} context={site.context}>
      <Stage className="flex flex-col">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
          <span className="label ml-3 truncate text-muted">{site.url.replace('https://', '')}</span>
          <a href={site.url} target="_blank" rel="noreferrer" className="label ml-auto rounded-full bg-accent px-3 py-1 text-on-accent">
            {t(UI.visitSite)} ↗
          </a>
        </div>
        <div className="relative aspect-[16/10] w-full bg-bg">
          {load ? (
            <iframe src={site.url} title={slug} className="absolute inset-0 h-full w-full" loading="lazy" />
          ) : (
            <button onClick={() => setLoad(true)} className="absolute inset-0 grid place-items-center">
              <span className="rounded-full border border-line px-6 py-3 hover:bg-fg hover:text-bg">▶ {t(UI.open)} preview</span>
            </button>
          )}
        </div>
      </Stage>
    </PlayShell>
  )
}
