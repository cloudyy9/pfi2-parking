import {test} from 'node:test'
import assert from 'node:assert/strict'
import {roles,roleView} from '../src/roles.ts'

test('every preview suppresses real gate history regardless of account',()=>{
  for(const account of [undefined,...Object.keys(roles)]){
    for(const preview of Object.keys(roles)){
      const view=roleView(account,preview,true)
      assert.equal(view.role,preview)
      assert.equal(view.readHistory,false)
      assert.equal(view.sampleHistory,['admin','staff'].includes(preview))
    }
    assert.equal(roleView(account,undefined,true).readHistory,['admin','staff'].includes(account))
    assert.equal(roleView(account,undefined,false).readHistory,false)
  }
})
import {visiblePage,grants,pageList} from '../src/roles.ts'
test('preview navigation respects default grants and revokes inaccessible pages',()=>{
 for(const role of Object.keys(roles)){
  const expected=role==='admin'?pageList:role==='guest'?['overview','profile']:['overview','monitor','peaks','calendar','profile']
  assert.deepEqual(pageList.filter(p=>visiblePage(p,role)===p),expected)
 }
 assert.equal(visiblePage('users',undefined),'overview')
 assert.equal(visiblePage('calendar','guest',{...grants,guest:['overview','calendar']}),'calendar')
})
