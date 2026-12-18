import {useEffect,useState} from 'react'
import {sample,type Feed} from './parking'

export const demo=import.meta.env.MODE==='demo' && import.meta.env.DEV
const base='https://hostel-parking-default-rtdb.asia-southeast1.firebasedatabase.app'
const key='AIzaSyBwyQqIH4wajxg312V_UU_v3Opt2f5LRsY'
export async function signIn(email:string,password:string){
 const res=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+key,{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true}),signal:AbortSignal.timeout(10000)
 })
 if(!res.ok) throw Error('Sign-in failed. Check your email and password.')
 const {idToken}=await res.json()
 const claims=JSON.parse(atob(idToken.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))
 if(!['staff','admin','student'].includes(claims.role)) throw Error('No campus role assigned. Contact your administrator.')
 return {token:String(idToken),role:String(claims.role),expires:Number(claims.exp)*1000}
}
export type Session=Awaited<ReturnType<typeof signIn>>
export type Gate={gate:string,type:string,timestamp:number}
export function useParking(token?:string){
 const [data,set]=useState<{feed:Feed,now:number,error:string}>({feed:{},now:0,error:''})
 const [log,save]=useState<{token:string,events:Gate[],error:string}>()
 useEffect(()=>{
  let active=true
  async function read(){
   try{
    let feed:Feed={}
    if(demo) feed=sample(Date.now())
    else{
     const res=await fetch(base+'/lots.json',{cache:'no-store',signal:AbortSignal.timeout(8000)})
     if(!res.ok)throw Error()
     feed=await res.json()??{}
    }
    if(active)set({feed,now:Date.now(),error:''})
   }catch{if(active)set({feed:{},now:Date.now(),error:'Connection unavailable. Retrying automatically.'})}
  }
  void read()
  const timer=setInterval(read,15000)
  return ()=>{active=false;clearInterval(timer)}
 },[])
 useEffect(()=>{
  if(!token)return
  const current=token
  let active=true
  async function read(){
   try{
    const res=await fetch(base+'/gate_events.json?orderBy=%22timestamp%22&limitToLast=25&auth='+encodeURIComponent(current),{cache:'no-store',signal:AbortSignal.timeout(8000)})
    if(!res.ok)throw Error()
    const events=Object.values<Gate>(await res.json()??{}).filter(e=>typeof e?.gate==='string'&&['entry','exit'].includes(e.type)&&Number.isFinite(e.timestamp)).sort((a,b)=>b.timestamp-a.timestamp)
    if(active)save({token:current,events,error:''})
   }catch{if(active)save({token:current,events:[],error:'Gate log unavailable. Check access and connection.'})}
  }
  void read()
  const timer=setInterval(read,15000)
  return ()=>{active=false;clearInterval(timer)}
 },[token])
 return {...data,log:token===log?.token?log:undefined}
}
