import {useState} from 'react'
import {grants,roles} from './roles'
import {lots} from './parking'

const people = [
 {name:'Aina Rahman',role:'student'}, {name:'Daniel Tan',role:'staff'}, {name:'Priya Devi',role:'admin'}
]
export function useDemoPages(){
 const [permissions,grant]=useState(grants)
 const [users,assign]=useState(people)
 const [names,rename]=useState({...roles})
 const [capacities,configure]=useState(lots.map(l=>l.capacity))
 const [calendar,update]=useState(()=>[{date:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kuala_Lumpur'}),title:'Residence open day'}])
 return {permissions,grant,users,assign,names,rename,capacities,configure,calendar,update}
}
