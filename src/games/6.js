{
 const color='#ffabd0'
 const pal=[
  ['#ebffb3','#84ec68','#23b783','#11796e'],['#cffbff','#52d5ff','#5475ed','#3d429e'],
  ['#fff8b4','#ffdc55','#f78b3e','#c65354'],['#ffddff','#e095ff','#9654ed','#573393'],
  ['#ffdbb2','#ff8790','#f14968','#bb2755'],['#ffffff','#fffbea','#cad9ff','#7f93ba']
 ]
 const names=['青团','蓝镜','布丁','紫莓','红椒','白团'],prices=[0,18,38,75,120]
 function jelly(x,y,z,i,t,mood=0,squish=0){
  const a=pal[i]
  oval(x,y+3*z,86*z,14*z,'#45145838')
  at(x,y,z*(1+squish),sin(t*1.6+i)*.03,z*(1-squish))
  const form='M-88 -33 C-89 -78 -54 -145 -6 -145 C53 -145 91 -80 91 -36 Q93 -7 61 -3 Q-2 6 -66 -3 Q-88 -6 -88 -33Z'
  path(form,grad(0,-145,0,0,...a),a[3],4)
  path('M-79 -53 Q-56 -139 6 -131 Q60 -124 80 -56 Q-3 -106 -79 -53','#ffffff27')
  path('M-81 -35Q-63 -14 -38 -29Q6 -46 35 -27Q62 -17 85 -40Q88 -4 19 -7Q-81 -2 -81 -35',a[1]+'96')
  at(-34,-113,1,-.52);oval(0,0,19,9,'#ffffffed');end();dot(-56,-92,6,'#ffffffa6')
  arc(8,-65,67,-1.32,-.58,'#ffffff85',4)
  const ink='#302044'
  for(const d of [-1,1]){
   const x=31*d
   if(mood===1||t%4.8>4.64)path('M'+(x-10)+' -61 q9 -16 20 0',null,ink,6)
   else{oval(x,-64,7,mood===2?6:10,ink);dot(x-1,-68,2.7,'white')}
   oval(50*d,-46,12,6,'#fd6590a1')
  }
  if(mood===1)path('M-13 -54Q0 -50 13 -54Q10 -36 0 -36Q-10 -36 -13 -54',ink)
  else if(mood===2)oval(0,-48,6,8,ink)
  else path('M-15 -51 Q-6 -42 0 -52 Q6 -42 15 -51',null,ink,4)
  if(i===0||i===5){
   path('M0 -143Q-10 -180 -41 -163Q-26 -137 0 -143',a[2],a[3],3)
   path('M0 -143Q-2 -184 33 -183Q36 -149 0 -143',a[1],a[3],3)
  }
  if(i===2)star(30,-121,16,'#fffdef')
  if(i===3)dot(0,-134,12,'#ffcaff','#fff',4)
  if(i===1)path('M-9 -129L3 -144 16 -129 3 -116Z','#ddfaff')
  end()
 }
 function pastel(){
  bg('#7d73ed','#db9cfe','#ffe4cf');glow(401,204,361,'#ffe7ecc9')
  const r=random(59)
  for(let i=0;i<50;i++){
   let x=r()*800,y=r()*540,v=r()*24
   dot(x,y,v,'#ffffff0e','#ffffff41',2);arc(x,y,v*.8,3.4,4.65,'#ffffff87',2)
  }
  sparkles(404,58,800,540,'#fff5cf')
 }
 function poster(){
  pastel();oval(421,389,531,102,'#fff5f5ac')
  jelly(115,284,1.16,1,3,2);jelly(691,279,1.1,3,0,0)
  jelly(365,327,1.66,0,5,1,.04);jelly(548,355,1.02,2,3,0)
  for(let p of [[112,75,28],[231,154,17],[479,99,24],[716,57,12],[607,168,12]])star(...p)
 }
 const xy=i=>[139+(i%4)*174,172+floor(i/4)*144],find=p=>Array.from({length:12},(_,i)=>i).findIndex(i=>hypot(p.x-xy(i)[0],p.y-xy(i)[1]+43)<70)
 const adjacent=i=>[i-4,i+4,i%4?i-1:-1,i%4<3?i+1:-1].filter(j=>j>=0&&j<12)
 const jellyObj=(kind,level=1)=>({kind,level,birth:T})
 const raw=o=>!o?0:[1,0,0,[1,1,2,3,5,8,13][S.step],0,2][o.kind]*pow(3,o.level-1)
 function yieldAt(i){
  const o=S.field[i],friends=adjacent(i).map(j=>S.field[j])
  if(!o)return 0
  let v=o.kind===1?max(0,...friends.map(raw))*pow(2,o.level-1):raw(o)
  return v*friends.reduce((n,w)=>n*(w?.kind===2?1+w.level:1),1)*mult()
 }
 const income=()=>S.field.reduce((a,b,i)=>a+yieldAt(i),0)
 const canFuse=(a,b)=>a&&b&&a.kind===b.kind&&a.level===b.level&&a.level<6
 function pair(){
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)if(canFuse(S.field[i],S.field[j]))return [i,j]
 }
 const high=()=>max(...S.field.map(o=>o?.level||0)),won=()=>S.total>=3000&&S.best>=4
 function spawn(kind,natural=false){
  const empty=S.field.findIndex((o,i)=>!o&&(!natural||i!==S.pick))
  if(empty<0)return false
  const i=!natural&&S.pick>=0&&!S.field[S.pick]?S.pick:empty
  S.field[i]=jellyObj(kind);if(!natural)S.pick=-1;pop(...xy(i),'');return true
 }
 function change(a,b){
  if(a===b||a<0||b<0)return
  const f=S.field
  if(canFuse(f[a],f[b])){
   f[b]=jellyObj(f[a].kind,f[a].level+1);f[a]=null
   pop(...xy(b),'合成 Lv.'+f[b].level);S.best=max(S.best,high());ping(9,.22)
  }else{
   ;[f[b],f[a]]=[f[a],f[b]]
   for(const i of [a,b])if(f[i])f[i].birth=T-.12
  }
  S.pick=-1
 }
 function act(id){
  if(id==='nursery')S.stop=!S.stop
  if(id==='new'&&S.field.includes(null)){spawn(0);S.spawn=0}
  if(id==='fuse'&&pair())change(...pair())
  if(id==='release'&&S.pick>=0&&S.field[S.pick]){S.field[S.pick]=null;S.pick=-1}
  if(id.startsWith('tap')){
   const i=+id.slice(3)
   if(i===S.pick)S.pick=-1
   else if(S.pick<0)S.pick=i
   else change(S.pick,i)
  }
  if(id.startsWith('drag'))change(...id.slice(4).split('_').map(Number))
  if(id.startsWith('buy')){
   const k=+id[3],p=prices[k]
   if(S.candy<p)return
   if(k===4){
    const o=S.field[S.pick]
    if(!o||o.level>=6)return
    o.level++;o.birth=T;S.best=max(S.best,o.level)
    S.spicy={pos:S.pick,at:T};pop(...xy(S.pick),'升级');S.pick=-1
   }else if(!spawn(k))return
   S.candy-=p
  }
 }
 function tick(dt){
  if(!S.field.includes(null))S.spawn=0
  else if(!S.stop&&!drag){
   S.spawn=min(1,S.spawn+dt/4.5)
   if(S.spawn===1&&spawn(0,true))S.spawn=0
  }
  S.timer+=dt
  if(S.timer>=1){
   const gain=income()
   S.timer--;S.total+=gain;S.candy+=gain;S.step=(S.step+1)%7
   if(gain>0)pop(397,510,'+'+gain)
  }
 }
 function ui(){
  const blank=S.field.includes(null),a=S.pick,o=S.field[a],can=pair()
  let hint='拖动团子或依次点两个位置。同色同级会合并，其他情况会换位。'
  if(!blank)hint=can?'箱子满了，合并一对同级团子腾出位置。':'箱子满了。点选团子后可以放生，腾出空位。'
  if(o)hint=names[o.kind]+' Lv.'+o.level+' · 当前每秒 +'+yieldAt(a)+'。再点目标位置移动或合并。'
  if(a>=0&&!o)hint='已选中空位。召唤或购买的下一只会落在这里。'
  return {stats:[['糖果',fmt(S.candy)],['下秒产糖','+'+fmt(income())],['最高等级','Lv.'+S.best]],hint,
   body:goal(S.best<4?'合成一只 4 级团子':'收集 3000 颗糖果',min(3000,S.total),3000,'累计 '+fmt(S.total))+
   tiles(tile('new','召唤青团',false,blank),tile('fuse','合并一对',false,!!can),tile('nursery',S.stop?'恢复繁殖':'暂停繁殖',S.stop))+
   desc(!blank?'选中后可放生，腾出位置':S.stop?'自然繁殖已暂停，仍可手动召唤':S.spawn===1?'已为你预留选中的空格':'下一只青团 '+((1-S.spawn)*4.5).toFixed(1)+' 秒 · 同级同色可合并')+
   btn('buy1','蓝镜','复制相邻最高基础产糖','18 糖',blank&&S.candy>=18)+
   btn('buy2','布丁','上下左右的产糖量 ×2','38 糖',blank&&S.candy>=38)+
   btn('buy3','紫莓','按 1、1、2、3、5、8、13 产糖','75 糖',blank&&S.candy>=75)+
   btn('buy4','红椒','喂给选中的团子，升 1 级','120 糖',!!o&&o.level<6&&S.candy>=120)+
   tiles(tile('release',o?'放生选中的'+names[o.kind]:'选中团子后可放生',false,!!o))}
 }
 function draw(){
  layer('candy',()=>{
   pastel();box(29,82,742,438,42,'#512f9563','#ffe3ffbd',6)
   for(let i=0;i<12;i++){
    const [x,y]=xy(i)
    box(x-79,y-81,158,132,28,'#61286449','#ffebff59',2)
    oval(x,y+6,53,12,'#4214594c','#ffe4f63e');txt('+',x,y-27,33,'#fff4fb8e')
   }
  })
  const from=drag?.from??-1,active=from>=0&&S.field[from]&&hypot(drag.x-drag.start.x,drag.y-drag.start.y)>8
  for(let i=0;i<12;i++){
   const [x,y]=xy(i),o=S.field[i]
   if(i===S.pick||active&&find(drag)===i)box(x-79,y-81,158,132,28,'#fff0b530','#fff9ad',4)
   if(!o||(active&&i===from))continue
   const age=T-o.birth,bounce=age<.85?abs(cos(age*11))*49*pow(1-age/.85,2):0
   const z=.46+.04*o.level
   jelly(x,y+10-bounce,z,o.kind,T+i,o.level>=3?1:0,.033*sin(T*3+2*i)-bounce*.002)
   tag('Lv.'+o.level+'   +'+yieldAt(i),x,y+32,'#fff2ec',110,26,16)
  }
  if(active)jelly(drag.x,drag.y+34,.63-.03*cos(6*T),S.field[from].kind,T,1)
  if(S.spicy&&T-S.spicy.at<.46){
   const [x,y]=xy(S.spicy.pos),f=(T-S.spicy.at)/.46
   jelly(x+61*(1-f),y-89*(1-f),.46*(1-f),4,T,2)
  }
 }
 register({id:6,title:'一只两只三四亿',sub:'团子合成 · 邻居搭配',color,end:'变成一颗小奇点',perk:'糖果产量',key:'new',help:'点击召唤青团，空位每隔 4.5 秒也会自然长出青团。拖动或依次点两个格子，合并同色同级的团子，不同的会换位。|青团每升一级，基础产量变三倍。蓝镜复制相邻的最高基础产量，布丁增幅上下左右的邻居。紫莓每秒按数列产糖。升级上限为 6 级。|合成过一只 4 级团子并累计生产 3000 颗糖果，就能压缩培养箱。下轮会得到一只白团。',
 init(run){return {field:Array.from({length:12},(_,i)=>i===5?{kind:run?5:0,level:1,birth:0}:null),pick:-1,stop:false,spawn:0,step:0,timer:0,candy:0,best:1,total:0}},
 tick,act,ui,draw,poster,won,locate:find,hit(p,h){const k=find(p);if(k<0)return;if(h.from>=0&&h.from!==k)return 'drag'+h.from+'_'+k;return 'tap'+k},emblem(r){jelly(400,279,r*.0045,5,T,2)}
 })
}
