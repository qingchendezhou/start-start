{
 const color='#b8ef91'
 function dawn(){
  bg('#4c538b','#ee9a99','#ffe6ab')
  glow(556,169,274,'#ffe497df');dot(556,169,86,'#fff3ca')
  const rng=random(808)
  for(let i=0;i<24;i++){
   const x=rng()*800,y=rng()*198+68
   for(let j=0;j<4;j++)oval(x-60+rng()*120,y+rng()*12,rng()*105,rng()*11,'#fff7ce1c')
  }
  for(let j=0;j<3;j++){
   const pts=[[0,540]]
   for(let i=0;i<=40;i++)pts.push([20*i,270+j*77+45*sin(i*.276+j)+rng()*48])
   pts.push([800,540]);line(pts,null,1,['#95588980','#745382','#464574'][j])
  }
  for(let j=0;j<18;j++){const x=rng()*800,y=rng()*66+359;oval(x,y,130,3,'#ffdebd49')}
 }
 function island(x,y,size){
  at(x,y,size)
  path('M-149 0 Q-142 29 -87 44 L-42 96 -19 77 7 128 49 69 91 52 106 19 148 -4Z',grad(0,0,0,112,'#392a46','#644060','#d77772'))
  path('M-81 24L-40 90 -23 42 7 127 13 16M63 2L37 73 64 45 116 9Z','#33244085')
  oval(0,-5,151,25,'#152e47');oval(0,-12,145,21,grad(0,-31,0,11,'#c9f999','#489c71','#205966'))
  const rng=random(717)
  for(let j=0;j<60;j++){
   const x=rng()*270-135,y=-1+rng()*22-8*(x/145)**2
   dot(x,y,4+rng()*10,['#397164','#64a36d','#1e4a53','#99c470'][j%4])
   if(j%7===0){line([[x,y],[x+3,y+32]],'#275740',2);oval(x,y+27,5,9,'#689c58')}
  }
  end()
 }
 function leaf(x,y,s,a,col){
  at(x,y,s,a);path('M0 0Q-15 -19 0 -33Q16 -21 0 0',col);line([[0,0],[0,-26]],'#ffffff40',1.4);end()
 }
 const greens=['#154e51','#287060','#369566','#55ad66','#9ecd67','#d6ec79']
 function fruit(x,y,s=1){
  at(x,y,s)
  glow(0,0,39,'#ffed70cc');dot(0,0,13,rad(-3,-6,20,'#fffedd','#ffdd45','#ff8c45'),'#fff6a7',1.5)
  leaf(1,-10,.55,1.12,'#80be58');dot(-4,-5,3,'#fffbd3');end()
 }
 function poster(){
  dawn();island(411,330,1.54)
  const rng=random(2049)
  function crown(x,y,w,h){
   for(let i=0;i<180;i++){
    const a=rng()*tau,r=sqrt(rng()),xx=x+w*cos(a)*r,yy=y+h*sin(a)*r
    dot(xx,yy,rng()*14+4,greens[clamp(floor(2+2*(y-yy)/h+rng()*2),0,5)])
   }
   for(let i=0;i<110;i++){
    const a=rng()*tau,r=sqrt(rng());leaf(x+w*cos(a)*r,y+h*sin(a)*r,rng()*.64+.18,a+1.2,greens[clamp(floor(2.6-2*sin(a)*r+rng()*1.9),1,5)])
   }
  }
  for(const p of [[248,172,102,52],[510,146,157,74],[357,110,125,56],[400,81,100,61]])crown(...p)
  path('M274 325Q428 290 363 215Q230 215 249 132Q284 209 345 192Q317 120 368 94Q342 144 395 195Q499 151 464 90Q520 139 442 193Q527 197 573 136Q571 201 421 218Q457 282 396 297Q476 312 532 331Q416 312 323 333L381 305Z',grad(306,147,443,260,'#372c41','#4e3032','#ab5d44'))
  path('M373 300Q442 256 381 201 M404 211Q521 191 536 181',null,'#d88a4e',4)
  crown(335,69,98,33);crown(513,94,110,37)
  for(const [x,y,s] of [[211,220,1],[324,143,.8],[490,213,1.1],[410,103,.9],[602,178,.7],[567,109,.7],[271,159,.7]])fruit(x,y,s)
  sparkles(48,61,800,375,'#ffffa8')
 }
 const entries=()=>Object.entries(S.nodes),tips=()=>entries().filter(([k,v])=>v==='bud'),bearing=()=>entries().filter(([k,v])=>v==='fruit').length
 const depth=id=>floor(Math.log2(+id)),fac=()=>mult()*(1+.34*(tips().length+bearing())+.6*S.level)
 const forkCost=id=>4+2*depth(id),blossomCost=id=>3+depth(id)
 const won=()=>bearing()>=8&&S.harvest>=45
 function treeMap(){
  const out={}
  function branch(id,left,right,d){
   const x=(left+right)/2,y=[432,341,258,181,105][d]+(id===1?0:sin(id*16)*13)
   out[id]={x,y,d,k:S.nodes[id]}
   if(S.nodes[id]==='fork'){
    branch(id*2,left,x,d+1);branch(id*2+1,x,right,d+1)
   }
  }
  branch(1,16,784,0);return out
 }
 function focusNext(){
  const all=tips().map(a=>+a[0]);if(!all.length)return
  S.pick=all[(all.indexOf(S.pick)+1)%all.length]
 }
 function tick(dt){
  S.sap+=fac()*dt
  if(!bearing())return
  S.cycle+=dt/(6-S.level)
  if(S.cycle>=1){S.cycle-=1;S.harvest+=bearing();S.sap+=bearing()*mult();pop(395,417,'收获 '+bearing()+' 枚','#ffe377');ping(7)}
 }
 function act(a){
  const i=S.pick,depthI=depth(i),p=treeMap()[i]
  if(a==='sun'){S.sap+=mult()*2;pop(552,161,'+'+mult()*2)}
  if(a==='next')focusNext()
  if(a.startsWith('tip')){S.pick=+a.slice(3);return}
  if(a==='fork'&&S.nodes[i]==='bud'&&depthI<4&&S.sap>=forkCost(i)){
   S.sap-=forkCost(i);S.nodes[i]='fork';S.nodes[i*2]=S.nodes[i*2+1]='bud'
   const choices=tips().map(([k])=>+k).sort((a,b)=>depth(a)-depth(b))
   S.pick=choices[0];pop(p.x,p.y,'分枝');ping(8)
  }
  if(a==='fruit'&&S.nodes[i]==='bud'&&S.sap>=blossomCost(i)){
   S.sap-=blossomCost(i);S.nodes[i]='fruit';pop(p.x,p.y,'结果');focusNext()
  }
  if(a==='prune'&&S.nodes[i]==='fruit'){S.nodes[i]='bud';S.sap+=2;pop(p.x,p.y,'回收 +2')}
  if(a==='boost'&&S.harvest>=6+S.level*4&&S.level<3){S.level++;tip('丰收周期缩短到 '+(6-S.level)+' 秒')}
 }
 function ui(){
  const i=S.pick,d=depth(i),isFruit=S.nodes[i]==='fruit',n=bearing(),need=6+S.level*4
  let hint='点枝头选中，消耗阳光让它分叉或结果。点太阳可加速收集阳光。'
  if(d===4)hint='这根枝条已达最长，可以结果。选择较低的嫩芽，可继续向两侧分枝。'
  if(!tips().length&&n<8)hint='嫩芽都结果了。点一颗较低的果实，修剪回嫩芽，再分叉。'
  if(n>=8)hint='果实会自动收获。升级成熟速度可以加快成熟，也能继续扩大树冠。'
  return {stats:[['阳光',fmt(S.sap)],['每秒生长','+'+fac().toFixed(1)],['收获',S.harvest+' 枚']],hint,
   body:goal(n<8?'长出八根果枝':'收获 45 枚金果',n<8?n:min(45,S.harvest),n<8?8:45)+
    btn('sun','采集阳光','也可以点击天空','+'+2*mult(),true,'primary')+
    '<div class="row"><b>枝头 '+i+' · '+(isFruit?'金果':'嫩芽')+'</b><span class="small">第 '+(d+1)+' 层 / 5</span></div>'+
    (isFruit?btn('prune','修剪金果','恢复为可分枝的嫩芽','+2 阳光'):
      btn('fork','分出两枝',d===4?'已达最长，试试结果':'长出两个可以嫁接的嫩芽',forkCost(i)+' 阳光',d<4&&S.sap>=forkCost(i))+
      btn('fruit','嫁接金果','每季产果，附送阳光',blossomCost(i)+' 阳光',S.sap>=blossomCost(i)))+
    tiles(tile('next','选择下一颗嫩芽',false,tips().length>0))+
    desc('果枝 '+n+' 根 · '+(n?'距丰收 '+((6-S.level)*(1-S.cycle)).toFixed(1)+' 秒':'还没有可收获的果实'))+
    (S.level<3?btn('boost','加快成熟','每季用时减少 1 秒',need+' 枚解锁',S.harvest>=need):'')}
 }
 function draw(){
  layer('forest',()=>{dawn();island(405,505,1.18);island(109,425,.36);island(721,396,.44)})
  dust(T,62,'#fff6b2');const map=treeMap()
  for(const [key,p] of Object.entries(map)){
   if(p.k==='fork')continue
   const rng=random(7821*key)
   for(let i=0;i<(p.k==='fruit'?47:16);i++){
    const u=rng()*tau,v=sqrt(rng()),x=p.x+v*cos(u)*(p.k==='fruit'?54:29),y=p.y+v*sin(u)*(p.k==='fruit'?38:19)
    const shade=clamp(floor(1.5-sin(u)*v*2+rng()*2),0,5)
    dot(x,y,5+rng()*12,greens[shade])
   }
  }
  path('M334 501 Q402 478 386 429 H411 Q403 479 464 501 Q417 487 334 501','#5c3940')
  for(const [key,p] of Object.entries(map)){
   const {x,y,d}=p,start=map[floor(+key/2)]||{x:400,y:498},dir=x>start.x?1:-1
   const width=23-4.6*d,bend=15*dir
   for(const [w,col] of [[width+3,'#403044'],[width,'#804539'],[width*.4,'#ab6947']]){
    c.beginPath();c.moveTo(start.x,start.y)
    c.bezierCurveTo(start.x-bend,start.y-35,x-bend,y+48,x,y);paint(null,col,w)
   }
   if(p.k==='fork')dot(x,y,width*.54,'#884c39')
   const rng=random(+key*484)
   for(let j=0;j<(p.k==='fork'?5:13);j++){
    const a=j*2.399963+sin(T+j+x)*.12
    const r=7+rng()*(21-d*3)
    leaf(x+r*cos(a),y+r*sin(a),(.52+rng()*.58)*(1-.095*d),a+1.57,greens[1+floor(rng()*5)])
   }
  }
  for(const [key,{x,y,d,k}] of Object.entries(map)){
   if(k==='fork')continue
   if(S.pick===+key){dot(x,y,22+2*sin(T*3),'#31372477','#fffaca',3);star(x,y-32,7)}
   if(k==='bud'){dot(x,y,13,'#205446','#faffd3',2);txt('+',x,y-1,21,'#daff9e')}
   else fruit(x,y,.96+.2*S.cycle)
  }
  if(Object.keys(map).length===1)tag('选择分枝或结果',400,371,'#edffc4',156)
  star(556,169,17+4*sin(T),'#fff')
 }
 function locate(p){
  let id=0,minD=37
  for(const [k,q] of Object.entries(treeMap())){const d=hypot(q.x-p.x,q.y-p.y);if(q.k!=='fork'&&d<minD){id=+k;minD=d}}
  return id
 }
 register({id:5,title:'万物之树',color,sub:'分形生长 · 嫁接果实',end:'摘下世界之果',perk:'阳光产量',key:'sun',
  help:'点击树上的加号选择嫩芽。分枝能扩大采光面积，也会创造两个新的生长位置。嫁接金果可按季收获，收获不会消耗果枝。|如果所有嫩芽都结果了，点金果并修剪，便能重新分枝。最顶层只能结果。|拥有至少 8 根果枝并累计收获 45 枚金果，就能在果核中培育下一棵树。',
  init:()=>({nodes:{1:'bud'},sap:4,harvest:0,cycle:0,pick:1,level:0}),tick,act,ui,draw,poster,won,hit(p){const k=locate(p);return k?'tip'+k:'sun'},emblem:r=>{leaf(400,290,r*.027,-.5,'#38855d');leaf(400,290,r*.021,.8,'#9fec69')}})
}
