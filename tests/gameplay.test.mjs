import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// Run the same simulation functions used by the standalone builds, with sound and rendering omitted.
function world(id,run=0){
 const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8')
 return new Function('run',read('art.js')+'\n'+`
  let G,S,T=0,drag=null
  const register=g=>G=g, mult=()=>S.run+1, ping=()=>{},tip=()=>{},chime=()=>{},pop=()=>{}
  ${read('games/'+id+'.js')}
  S={run,...G.init(run)}
  return {s:S,act:G.act,won:G.won,advance(seconds){
   for(let i=0;i<Math.round(seconds*20);i++){T+=.05;G.tick(.05)}
  }}
 `)(run)
}
test('弹珠生产中换位不会改写在途批次，转生只改变入仓量',()=>{
 const {s,act,advance}=world(1,1)
 act('start');advance(3.95)
 assert.equal(s.coins,10)
 act('buy');advance(1.95)
 assert.equal(s.batch.x.at(-1),8)
 act('pick0');act('pick1')
 assert.equal(s.batch.x.at(-1),8)
 advance(1.95)
 assert.equal(s.batch.x.at(-1),5)
 const before=s.coins;advance(1.95)
 assert.equal(s.done,1);assert.equal(s.coins-before,10)
})
test('同伴复制时零号机独自生产，产线恢复时全员产出',()=>{
 const {s,act,advance}=world(2)
 advance(17);act('mate');act('copy')
 const balance=s.parts;advance(8.05)
 assert.equal(s.n,2);assert.ok(Math.abs(s.parts-balance-8.05)<.01)
 act('work');const parts=s.parts;advance(1)
 assert.ok(Math.abs(s.parts-parts-7)<.001)
})
test('自然繁殖得到斐波那契数列，储备模式只积攒营养',()=>{
 const {s,act,advance}=world(3)
 advance(18.1);assert.deepEqual(s.trail,[1,1,2,3,5,8])
 act('mode2');advance(20);assert.equal(s.gen,5);assert.ok(s.food>30)
 act('up2');assert.equal(s.shell,1)
 act('mode1');advance(4);assert.equal(s.gen,6)
})
test('星区满额后停止自动投放，未授权的区不被消耗',()=>{
 const {s,act,advance}=world(4)
 act('auto');advance(40)
 assert.deepEqual(s.stars,[5,0,0]);assert.equal(s.auto,false)
 act('sel2');act('send')
 assert.deepEqual(s.stars,[5,0,1])
})
test('单芽结果后仍可修剪回退、分枝和完成首轮',()=>{
 const {s,act,advance,won}=world(5)
 act('fruit');act('prune');assert.equal(s.nodes[1],'bud')
 advance(100)
 for(let i=0;i<7;i++)act('fork')
 for(let i=0;i<8;i++)act('fruit')
 advance(37);assert.ok(won())
})
test('团子合并、相邻增益和留空位',()=>{
 const {s,act,advance}=world(6)
 act('nursery');act('new');act('drag0_5')
 assert.equal(s.field[5].level,2);advance(14)
 act('tap1');act('buy2');const old=s.candy;advance(1)
 assert.equal(s.candy-old,6)
 act('tap0');act('nursery');advance(5)
 assert.equal(s.field[0],null);assert.equal(s.pick,0)
})
