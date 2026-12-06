import { useState } from 'react'
import LogoLoop from './LogoLoop'
import { useLang } from '../lib/i18n'

const folders=[
  {es:'Trazo',en:'Drawing',icon:'lapiz',apps:['Illustrator','Photoshop','Procreate']},
  {es:'Volumen',en:'Volume',icon:'cubo-3d',apps:['Blender','Maya','ZBrush','Substance']},
  {es:'Movimiento',en:'Motion',icon:'video',apps:['After Effects','Premiere','TouchDesigner']},
  {es:'Interacción',en:'Interaction',icon:'control',apps:['Figma','Unity','p5.js','Three.js','React']},
]
const appIcons:Record<string,string>={Illustrator:'illustrator',Photoshop:'photoshop',Blender:'blender',Maya:'maya','After Effects':'after-effects',Premiere:'premiere',TouchDesigner:'touchdesigner',Figma:'figma',Unity:'unity'}
export function Toolshelf(){
  const [selected,select]=useState(0)
  const es=useLang()==='es'
  return <section id="apps" className="toolshelf"><div className="os-heading"><span className="micro">@emiache / apps</span><h2>{es?'Mi escritorio':'My desktop'}</h2></div>
    <div className="folder-row">{folders.map((folder,i)=><button key={folder.icon} aria-pressed={selected===i} onClick={()=>select(i)}>
      <span className="folder-form"><i/><img src={'/kit/pixel-'+folder.icon+'.png'} alt=""/></span>{folder[es?'es':'en']}
    </button>)}</div>
    <LogoLoop key={selected} logos={folders[selected].apps.map(name=>({node:<span className="app-logotype"><img alt="" src={'/kit/app-pixel-'+(appIcons[name]??'code')+'.png'}/>{name}</span>,title:name}))} speed={24} logoHeight={30} gap={42} pauseOnHover ariaLabel={es?'Aplicaciones':'Applications'}/>
  </section>
}
