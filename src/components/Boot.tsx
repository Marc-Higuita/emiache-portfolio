import { useEffect, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'

export function Boot({onStart}:{onStart:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const es=useLang()==='es'
  const [ready,setReady]=useState(false)
  useEffect(()=>{
    const el=dialog.current!
    el.showModal()
    const timer=setTimeout(()=>setReady(true),450)
    return ()=>{ clearTimeout(timer);el.close() }
  },[])
  return <dialog className="boot login-shell" ref={dialog} onCancel={e=>e.preventDefault()} aria-labelledby="boot-title">
    <div className="win-bar"><span>emiache.net</span><img src="/kit/pixel-power.png" alt=""/></div>
    <div className="login-row"><div className="login-crt"><img src="/kit/ascii.png" alt=""/></div>
      <div><span className="micro">{es?'Perfil de jugador':'Player profile'}</span><h1 id="boot-title">Marco<br/><em>Emilio.</em></h1><span className="login-user">@emiache</span></div>
    </div>
    <button className="login-start" disabled={!ready} onClick={onStart}>{ready?'PRESS START':es?'Cargando…':'Loading…'} <span>▶</span></button>
  </dialog>
}
