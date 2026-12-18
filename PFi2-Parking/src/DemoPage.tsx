import type {useDemoPages} from './useDemoPages'
import {useState} from 'react'
import {grants,pageList,pages,roles,roleList,type Page,type Role} from './roles'
import {lots} from './parking'

const events = [
 ['A','Entry','09:24'],['D','Exit','09:23'],['C','Entry','09:22'],
 ['B','Exit','09:18'],['A','Exit','09:16'],['D','Entry','09:12']
]
type Props={page:Page,role:Role,data:ReturnType<typeof useDemoPages>,account:()=>void}

export function DemoPage({page,role,data,account}:Props){
 const [filter,select]=useState('All')
 const [weekend,toggle]=useState(false)
 const {permissions,grant,users,assign,names,rename,capacities,configure,calendar,update}=data
 const admin=role==='admin'
 const content=()=>{
  switch(page){
   case 'profile':return <>
    <h2>{roles[role]}</h2>
    <label>Demo display name<input maxLength={32} value={names[role]} onChange={e=>rename({...names,[role]:e.target.value})}/></label>
    <p>{permissions[role].length} pages available to this role</p>
    <button className="primary" onClick={account}>Switch role</button>
   </>
   case 'peaks':return <>
    <div className="choices">{['Weekdays','Weekends'].map((label,i)=><button key={label} aria-pressed={weekend===!!i} onClick={()=>toggle(!!i)}>{label}</button>)}</div>
    <h2>Average occupancy · All lots</h2>
    {(weekend?[36,45,68,81,75,69,72,88]:[66,91,79,62,71,84,93,82]).map((v,i)=>
     <div className="hour" key={i}><span>{String(6+i*2).padStart(2,'0')}:00</span><div className="track"><div style={{width:v+'%',background:'var(--blue)'}}/></div><strong>{v}%</strong></div>)}
   </>
   case 'calendar':return <>
    <h2>Campus events</h2>
    {calendar.length===0&&<p>No events scheduled.</p>}
    {calendar.map((item,i)=><div className="record" key={i}><time>{item.date}</time><strong>{item.title}</strong>{admin&&<button onClick={()=>update(calendar.filter((_,j)=>i!==j))}>Remove</button>}</div>)}
    {admin&&<form onSubmit={e=>{
     e.preventDefault()
     const form=new FormData(e.currentTarget)
     const title=String(form.get('title')).trim()
     if(!title)return
     update([...calendar,{title,date:String(form.get('date'))}].sort((a,b)=>a.date.localeCompare(b.date)))
     e.currentTarget.reset()
    }}><label>Event name<input name="title" maxLength={80} required/></label><label>Date<input name="date" type="date" required/></label><button className="primary">Add event</button></form>}
   </>
   case 'events':return <>
    <div className="choices">{['All','A','B','C','D'].map(id=><button key={id} aria-pressed={filter===id} onClick={()=>select(id)}>{id}</button>)}</div>
    {events.filter(([id])=>filter==='All'||id===filter).map(([id,type,time])=><div className="record" key={time}><strong>Lot {id}</strong><span>{type}</span><time>{time} MYT</time></div>)}
   </>
   case 'users':return <>
    <p>Assign roles to sample users. Your own preview stays active.</p>
    {users.map((u,i)=><label key={u.name} className="record">{u.name}<select value={u.role} onChange={e=>assign(users.map((user,j)=>j===i?{...user,role:e.target.value}:user))}>{roleList.map(r=><option key={r} value={r}>{roles[r]}</option>)}</select></label>)}
   </>
   case 'access':return <>
    <p>Choose which pages appear when you switch roles. Admin keeps all pages.</p>
    <div className="permissions">{roleList.filter(r=>r!=='admin').map(r=><fieldset key={r}><legend>{roles[r]}</legend>
     {pageList.map(p=><label key={p}><input type="checkbox" checked={permissions[r].includes(p)} disabled={p==='overview'||p==='profile'} onChange={e=>grant({...permissions,[r]:e.target.checked?[...permissions[r],p]:permissions[r].filter(id=>id!==p)})}/>{pages[p]}</label>)}
    </fieldset>)}</div>
    <button className="primary" onClick={()=>grant(grants)}>Restore default pages</button>
   </>
   case 'settings':return <>
    <p>Adjust the sample capacities used on Overview and Monitor in role previews.</p>
    <form key={capacities.join(',')} onSubmit={e=>{
     e.preventDefault()
     const form=new FormData(e.currentTarget)
     configure(lots.map(l=>Number(form.get(l.id))))
    }}>{lots.map((l,i)=><label key={l.id}>Lot {l.id} · {l.name}<input required type="number" min="1" max="9999" name={l.id} defaultValue={capacities[i]}/></label>)}
    <button className="primary">Apply capacities</button></form>
    <p role="status">Current total · {capacities.reduce((sum,n)=>sum+n,0)} spaces</p>
   </>
  }
 }
 return <section className="panel demoPage">{content()}</section>
}
