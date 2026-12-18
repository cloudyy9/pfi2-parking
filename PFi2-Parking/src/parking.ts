export const lots = [
 {id:'A',name:'Front',capacity:40,color:'#119560',x:49,y:71,route:'Directly ahead of the main gate, between the two residence blocks.'},
 {id:'B',name:'West',capacity:140,color:'#e69516',x:5.5,y:42,route:'Turn left at the main gate and follow the perimeter road to the west side of the residence.'},
 {id:'C',name:'Rear',capacity:120,color:'#e15951',x:49,y:27,route:'Follow the perimeter road around either residence block. Look for the central lot behind the hall.'},
 {id:'D',name:'East',capacity:150,color:'#0b948f',x:94,y:39,route:'Turn right at the main gate and follow the perimeter road to the east side of the residence.'}
]
export type Reading = {occupied?:number, updatedAt?:number, capacity?:number}
export type Feed = Record<string,Reading>
export function availability(feed:Feed,now:number){
 return lots.map(lot=>{
  const row=feed[lot.id]
  const capacity=Number.isSafeInteger(row?.capacity)&&Number(row.capacity)>0?Number(row.capacity):lot.capacity
  const occupied=row?.occupied
  const stamp=Number(row?.updatedAt)
  const time=stamp<1e12?stamp*1000:stamp
  const valid=typeof occupied==='number'&&Number.isSafeInteger(occupied)&&occupied>=0&&occupied<=capacity&&Number.isFinite(time)&&time>0&&time<=now+30000
  const stale=valid&&now-time>120000
  const free=valid&&!stale?capacity-occupied:null
  const state=free===null?stale?'Stale':row?'Invalid':'No data':free===0?'Full':free/capacity<=.2?'Limited':'Available'
  return {...lot,capacity,time,free,state,estimated:lot.id!=='C'&&capacity===lot.capacity}
 })
}
export function sample(now:number){
 return Object.fromEntries(lots.map(({id},i)=>[id,{occupied:[12,84,111,58][i],updatedAt:now}]))
}
