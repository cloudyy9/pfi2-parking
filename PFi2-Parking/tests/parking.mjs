import {test} from 'node:test'
import assert from 'node:assert/strict'
import {availability,sample} from '../src/parking.ts'
const now=1800000000000
const read=(occupied,updatedAt=now,capacity=40)=>availability({A:{occupied,updatedAt,capacity}},now)[0]
test('counts and thresholds',()=>{
 assert.equal(read(0).free,40)
 assert.equal(read(32).state,'Limited')
 assert.equal(read(40).state,'Full')
 assert.equal(read(40,now,60).free,20)
 assert.equal(availability(sample(now),now).reduce((n,l)=>n+l.free,0),185)
})
test('exclude stale, missing, future and invalid counts',()=>{
 assert.equal(availability({},now)[0].free,null)
 for(const value of [-1,41,1.5,'2',NaN])assert.equal(read(value).free,null)
 assert.equal(read(1,now-120001).state,'Stale')
 assert.equal(read(1,now+60000).free,null)
 assert.equal(read(1,now/1000).free,39)
})
