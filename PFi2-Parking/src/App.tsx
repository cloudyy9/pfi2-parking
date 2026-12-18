import {useDemoPages} from './useDemoPages'
import {DemoPage} from './DemoPage'
import {sample} from './parking'
import {pages,pageList,visiblePage,roles,roleView,type Page,type Role} from './roles'
import {useEffect,useRef,useState} from 'react'
import {availability,lots} from './parking'
import {demo,signIn,useParking,type Session} from './feed'

const paths={
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 5 0 0 1 16 0v2',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
 star:'M12 2l3 6.6 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1z',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 close:'M5 5l14 14M5 19 19 5',
 car:'M3 17v-5l3-7h12l3 7v5zM3 11h18M6 14h2m8 0h2M5 17v3m14-3v3',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
}
function Icon({name}:{name:keyof typeof paths}){
 return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
const clock=(t:number)=>new Date(t).toLocaleTimeString('en-MY',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Kuala_Lumpur'})
type Lot=ReturnType<typeof availability>[number]
function State({lot}:{lot:Lot}){
 return <small className={lot.state}><i/>{lot.state}</small>
}
export default function App(){
 const [dark,theme]=useState(()=>localStorage.theme==='dark'||(!localStorage.theme&&matchMedia('(prefers-color-scheme:dark)').matches))
 const [fav,save]=useState<string>(localStorage.favorite||'')
 const [id,select]=useState<string>(lots.find(l=>l.id===fav)?.id??'A')
 const [requested,show]=useState<Page>('overview')
 const [session,set]=useState<Session>()
 const [error,message]=useState('')
 const [busy,wait]=useState(false)
 const login=useRef<HTMLDialogElement>(null)
 const full=useRef<HTMLDialogElement>(null)
 const [preview,choose]=useState<Role>()
 const data=useDemoPages()
 const page=visiblePage(requested,preview,data.permissions)
 const monitor=page==='monitor'
 const {role,sampleHistory,readHistory}=roleView(session?.role,preview,monitor)
 function switchRole(next?:Role){
  show(visiblePage(page,next,data.permissions))
  choose(next)
  message('')
  login.current?.close()
 }
 const {feed,now,error:offline,log}=useParking(readHistory?session?.token:undefined)
 useEffect(()=>{
  if(!session)return
  const timeout=setTimeout(()=>{set(undefined);choose(undefined);show('overview')},session.expires-Date.now())
  return ()=>clearTimeout(timeout)
 },[session])
 const [started]=useState(Date.now)
 const example=sample(now||started)
 const rows=availability(preview?Object.fromEntries(lots.map((l,i)=>[l.id,{
  ...example[l.id],capacity:data.capacities[i],occupied:Math.min(data.capacities[i],example[l.id].occupied)
 }])):feed,now||started)
 const lot=rows.find(l=>l.id===id)!
 const reporting=rows.filter(l=>l.free!==null)
 const total=reporting.reduce((n,l)=>n+Number(l.free),0)
 const capacity=rows.reduce((n,l)=>n+l.capacity,0)
 const best=reporting.filter(l=>Number(l.free)>0).sort((a,b)=>Number(b.free)-Number(a.free))[0]
 const plan=<div className="plan"><img src="/campus.jpeg" alt="PFi2 parking plan. Main gate below Lot A, B on the left, C at the rear and D on the right."/>
 {rows.map(l=><button key={l.id} style={{left:l.x+'%',top:l.y+'%',background:l.color}} aria-label={'Select Lot '+l.id} aria-pressed={id===l.id} onClick={()=>select(l.id)}>Lot {l.id}</button>)}
 <b>↑ Main gate</b></div>
 return <div className={dark?'app dark':'app'}>
 <header><div className="wrap bar">
 <strong className="brand"><img src="/favicon.svg" width="38" alt=""/>PFi2 Parking</strong>
 <nav className={preview?"previewNav":""}>{preview?pageList.filter(p=>data.permissions[preview].includes(p)).map(p=><button key={p} aria-pressed={page===p} onClick={()=>show(p)}>{pages[p]}</button>):[false,true].map(m=><button key={String(m)} aria-pressed={monitor===m} onClick={()=>show(m?'monitor':'overview')}><Icon name={m?'pulse':'grid'}/>{m?'Monitor':'Overview'}</button>)}</nav>
 <button className="square" aria-label={dark?'Light theme':'Dark theme'} onClick={()=>{localStorage.theme=dark?'light':'dark';theme(!dark)}}><Icon name={dark?'sun':'moon'}/></button>
 <button aria-haspopup="dialog" className="account" onClick={()=>{message('');login.current?.showModal()}}><Icon name="user"/>{role} <span>⌄</span></button>
 </div></header>
 <main className="wrap">
 {preview&&<div className="preview" role="status"><strong>Demo · {data.names[preview].trim()||roles[preview]}</strong><button onClick={()=>switchRole()}>Exit preview</button></div>}
 <section className="intro"><div><h1>{monitor?'Sensor monitor':page==='overview'?'Parking availability':pages[page]}</h1>
 <p><Icon name="pin"/>UniMAP · PFi2 Hostel</p></div>
 {preview?<small className="Limited">Sample data · Resets on reload</small>:<div role="status" className="sync"><small className={demo?'Limited':reporting.length?'Available':''}><i/>{demo?'Demo data':reporting.length?'Live updates':now?'Offline':'Connecting'}</small>{now>0&&!offline&&<span>Checked {clock(now)} MYT</span>}</div>}</section>
 {!preview&&offline&&<p className="warning">{offline}</p>}
 {preview&&page!=='monitor'&&page!=='overview'?<DemoPage key={page} role={preview} page={page} data={data} account={()=>login.current?.showModal()}/>:monitor?<section className="panel monitoring"><h2><Icon name="pulse"/>Sensor health</h2>
 {rows.map(l=><div className="line" key={l.id}><strong>Lot {l.id}</strong><State lot={l}/><span>{l.free===null?'—':l.capacity-l.free} occupied</span><span>{Number.isFinite(l.time)?new Date(l.time).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur'}):'Awaiting sensor'}</span></div>)}
 <p>Malaysia time · Readings expire after two minutes.</p>
 <h2>Recent gate activity</h2>
 {sampleHistory?<div>
 <small className="Limited">Sample events · Demo only</small>
 {['A','D','C'].map((gate,i)=><div key={gate} className="line"><strong>Lot {gate}</strong><span>{i===1?'exit':'entry'}</span><span>{i+1} min ago</span></div>)}
 </div>:!readHistory?<button className="primary" onClick={()=>login.current?.showModal()}>{demo||preview?'Switch demo role':'Staff or admin sign in'}</button>:!log?'Loading…':log.error||(!log.events.length?'No gate events yet.':log.events.map((e,i)=><div key={i} className="line"><strong>{e.gate}</strong><span>{e.type}</span>{new Date(e.timestamp).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur'})}</div>))}
 </section>:<>
 <section className="cards">{rows.map(l=><button key={l.id} aria-pressed={id===l.id} onClick={()=>select(l.id)}>
 <div><b style={{background:l.color}}>{l.id}</b><strong>{l.name} lot</strong>{fav===l.id&&<Icon name="star"/>}</div>
 <div className="count">{l.free??'—'} <span>/ {l.capacity} free</span></div>
 <div className="track"><div style={{width:(Number(l.free)/l.capacity*100)+'%',background:l.color}}/></div>
 <State lot={l}/></button>)}</section>
 <section className="lower">
 <article className="panel"><div className="head"><h2><Icon name="map"/>Parking map</h2><button className="square" aria-label="Expand map" onClick={()=>full.current?.showModal()}><Icon name="expand"/></button></div>{plan}
 <div className="summary"><Icon name="car"/>{reporting.length===4?<span><strong>{total} free</strong> of {capacity} spaces</span>:<span>{reporting.length} of 4 lots reporting</span>}
 {best&&<button onClick={()=>select(best.id)}>Most free · Lot {best.id} <Icon name="arrow"/></button>}</div></article>
 <aside className="panel"><div className="head"><h2>Lot {id} · {lot.name}</h2><button className="square" aria-label="Save as default lot" aria-pressed={fav===id} onClick={()=>{localStorage.favorite=fav===id?'':id;save(localStorage.favorite)}}><Icon name="star"/></button></div>
 <div className="details"><State lot={lot}/><div className="stats"><div><strong>{lot.free??'—'}</strong>Free</div><div><strong>{lot.free===null?'—':lot.capacity-lot.free}</strong>Occupied</div><div><strong>{lot.capacity}</strong>{lot.estimated?'Est. total':'Total'}</div></div>
 <h3><Icon name="pin"/>From the main gate</h3><p>{lot.route}</p>
 <button className="primary" onClick={()=>full.current?.showModal()}><Icon name="map"/>View Lot {id} on map</button></div></aside>
 </section><footer>Capacities for A, B and D are estimates. Follow posted signs and permit restrictions.</footer></>}
 </main>
 <dialog ref={full} className="large"><div className="head"><h2>Lot {id} · {lot.name}</h2><button className="square" aria-label="Close map" onClick={()=>full.current?.close()}><Icon name="close"/></button></div><div className="scroll">{plan}</div><p>{lot.route}</p></dialog>
 <dialog ref={login} aria-label="Account and demo roles"><div className="head"><h2>Account</h2><button className="square" aria-label="Close account" onClick={()=>login.current?.close()}><Icon name="close"/></button></div>
 {(demo||import.meta.env.VITE_ROLE_PREVIEW!=='false')&&<section className="switcher">
 <h3>Switch demo role</h3>
 <p>Your account stays the same. Each role opens its own pages with sample data.</p>
 <div>{(Object.keys(roles) as Role[]).map(key=><button key={key} disabled={busy} aria-pressed={preview===key} onClick={()=>switchRole(key)}>{roles[key]}</button>)}</div>
 {preview&&<button disabled={busy} onClick={()=>switchRole()}>Return to {session?.role||'guest'} view</button>}
 </section>}
 {session?<button className="primary" onClick={()=>{set(undefined);choose(undefined);show('overview');login.current?.close()}}>Sign out</button>:demo?null:preview?null:<form onSubmit={async e=>{
 e.preventDefault()
 const form=e.currentTarget
 const fields=new FormData(form)
 wait(true);message('')
 try{const user=await signIn(String(fields.get('email')),String(fields.get('password')));choose(undefined);set(user);form.reset();login.current?.close()}
 catch(err){message(err instanceof Error?err.message:'Unable to sign in')}
 finally{wait(false)}
 }}>
 <p>Students, campus staff and administrators can use their Firebase email account. Guests can check availability without signing in.</p>
 <label>Email<input name="email" autoComplete="username" required type="email"/></label><label>Password<input name="password" autoComplete="current-password" required type="password"/></label>
 {error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form>}</dialog>
 </div>
}
