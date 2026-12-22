{
 const color='#75f8cc'
 function sea(){
  bg('#022538','#075362','#081c38')
  const rng=random(394)
  glow(322,160,430,'#19b7a666');glow(780,15,330,'#1445a479')
  for(let j=0;j<88;j++){
   let x=rng()*800,y=rng()*540,r=4+rng()**3*50
   glow(x,y,r*2,'#5dfff528')
   dot(x,y,r,'#37dec313','#aefff62a',1.5)
   arc(x,y,r*.87,3.9,5,'#d4fffe55',r*.07)
  }
  sparkles(409,158,800,540,'#affdef')
 }
 function membrane(radius,t,fill,stroke,width){
  c.beginPath()
  for(let i=0;i<=64;i++){
   const a=i*tau/64,r=radius*(1+.039*sin(5*a+t*.9)+.02*cos(3*a+t*1.2))
   c.lineTo(r*cos(a),r*sin(a)*.93)
  }
  c.closePath();paint(fill,stroke,width)
 }
 function cell(x,y,r,t,mature=true,cilia=0,shell=0){
  const col=mature?'#86ffe2':'#a8dfff',nuc=mature?'#ffb4f3':'#ffe081'
  at(x,y,r/100,sin(t*.53)*.17)
  glow(0,0,141,col+'66')
  for(let j=0;j<cilia*12;j++){
   at(0,0,1,j*tau/(12*cilia))
   const z=112+sin(j+3*t)*6
   line([[95,0],[z,8]],col+'9e',1.8);dot(z,8,2.1,col);end()
  }
  if(shell)membrane(106,t,null,'#ffe4a4ac',1+shell)
  membrane(100,t,rad(-20,-39,152,'#6bfbd8d9','#1ca696cd','#055168ed','#377eca'),col,2)
  membrane(94,t,null,'#bbfff9a9',5)
  membrane(82,t,null,'#d2ffff61',1)
  const rng=random(711)
  for(let i=0;i<34;i++){
   const a=rng()*tau+t*.14,r=40+rng()*44,u=r*sin(a),v=r*cos(a)*.89
   if(i%5===0){at(u,v,.7,a);oval(0,0,15,7,'#144c70','#acfefe9b',2);path('M-10 1l5 -4 4 6 6 -6 3 5',null,'#cdfddfc2',2);end()}
   else dot(u,v,rng()*3+1,i%2?'#cefff5aa':'#155c7c8e')
  }
  at(5*cos(t*.77),4*sin(t*.66),1)
  glow(0,0,62,nuc+'70')
  dot(0,0,34,rad(-12,-12,50,'#fff4d9',nuc,mature?'#bc4eb7':'#dd8d4a','#2a529b'),nuc,2)
  dot(8,6,11,'#a2287967','#ffd1dd99',2)
  arc(0,0,28,3.6,4.9,'#fff2dbde',4);end()
  arc(-4,4,91,3.79,4.42,'#fbfffde6',6)
  end()
 }
 function poster(){
  sea()
  cell(100,282,65,1,false);cell(650,71,86,1,false,2);cell(715,352,105,9)
  cell(364,178,167,1.4,true,4,1);cell(173,22,38,11,false)
  star(224,101,17);star(496,294,11)
 }
 const count=()=>S.young+S.old,rate=()=>(1+S.absorb*2.1)*mult(),period=()=>3.6-S.speed*.44
 const costs=()=>[floor(6*1.9**S.absorb),floor(9*2**S.speed),floor(12*2.2**S.shell)]
 const limits=[5,4,3],parts=['absorb','speed','shell'],titles=['吸收绒毛','运输网络','保护膜'],info=['每秒多吸收 2.1 营养','每代缩短 0.44 秒','每代保护更多营养，降低消耗']
 const factor=()=>1+.55*S.shell,won=()=>count()>=233
 function tick(d){
  S.food+=rate()*d
  if(won()||S.mode===2)return
  S.cycle+=d/period()
  if(S.cycle>=1){
   const born=min(S.old,floor(S.food*factor()*(S.mode===1?.5:1)),233-count())
   S.cycle-=1;S.food=max(0,S.food-born/factor());S.old+=S.young;S.young=born;S.gen++
   S.trail.push(count());if(S.trail.length>7)S.trail.shift()
   S.last=T;pop(400,228,born?'+'+born:'成熟');ping(4)
   if(won()){chime();tip('显微镜正在拉远…')}
  }
 }
 function act(a){
  if(a.startsWith('mode'))S.mode=+a[4]
  if(a==='feed'){S.food+=2*mult();pop(407,286,'+'+2*mult())}
  if(a==='split'&&S.food>=3&&!won()){S.food-=3;S.young++;S.last=T;pop(405,270,'幼体 +1')}
  if(a.startsWith('up')){
   let i=+a[2],p=parts[i],cost=costs()[i]
   if(S[p]>=limits[i]||S.food<cost)return
   S.food-=cost;S[p]++;tip(titles[i]+'进化 · '+S[p]+' 级')
  }
 }
 function ui(){
  const value=count(),cap=min(S.old,233-value),need=cap/factor()
  let hint=S.gen===0?'第一代幼体会自行成熟。点培养皿补充营养，或花营养立即分裂。':'成体各繁殖 1 个幼体，原幼体同时成熟。营养充足时会长出斐波那契数列。'
  if(need>S.food+(1-S.cycle)*period()*rate())hint='全员繁殖会耗尽营养。切换到「只储存」攒够升级费，再恢复繁殖。'
  if(S.mode===1)hint='每次繁殖最多用一半营养。可以拿剩下的营养进化绒毛和保护膜。'
  if(S.mode===2)hint='正在储备升级用的营养。准备好后，点「全力繁殖」继续生长。'
  return {stats:[['细胞总数',value],['幼体 / 成体',S.young+' / '+S.old],['营养',fmt(S.food)],['每秒吸收','+'+rate().toFixed(1)]],
   hint:won()?'原来整片细胞群，只是深海生物的一只眼睛。':hint,
   body:goal(won()?'新的眼睛睁开了':'培育第一只眼睛',value,233)+desc('第 '+S.gen+' 代 · 生长记录')+
   '<div class="sequence">'+S.trail.map(n=>'<i>'+n+'</i>').join('')+'</div>'+
   (won()?note('组织发育完成 · 视神经已接通'):desc(S.mode===2?'繁殖暂停 · 持续吸收营养':'下一代 '+((1-S.cycle)*period()).toFixed(1)+' 秒　全员繁殖需 '+need.toFixed(1)+' 营养')+
   tiles(tile('mode0','全力繁殖',!S.mode),tile('mode1','留一半',S.mode===1),tile('mode2','只储存',S.mode===2))+
   tiles(tile('feed','投喂 +'+(2*mult())),tile('split','分裂 −3',false,S.food>=3))+
   parts.map((p,i)=>btn('up'+i,titles[i]+' · '+S[p]+'/'+limits[i],info[i],S[p]===limits[i]?'已满':costs()[i]+' 营养',S[p]<limits[i]&&S.food>=costs()[i])).join(''))}
 }
 function draw(){
  layer('micro',sea);dust(T,60,'#93fce2')
  const zoom=won()?clamp((T-S.last)/2):0,sz=1-zoom*.57
  if(zoom){
   at(400,278,.15+.85*zoom)
   path('M-346 0Q-268 -182 -22 -210Q236 -238 360 0Q180 209 -13 201Q-231 189 -346 0',grad(0,-209,0,207,'#102545','#28b69d','#113657'),'#83efea',5)
   for(let i=0;i<50;i++){const a=i*tau/50;line([[98*cos(a),98*sin(a)],[280*cos(a),146*sin(a)]],'#aaffdb69',3)}
   end()
  }
  at(400,281,sz)
  dot(0,0,215,'#00172d74','#abe9ec71',7)
  dot(0,0,206,null,'#9ad2d795',1)
  arc(0,0,215,-PI/2,tau*S.cycle-PI/2,color,6)
  for(let i=0;i<60;i++){at(0,0,1,tau*i/60);line([[0,225],[0,i%5?231:237]],'#ffffff5e',2);end()}
  const n=count(),r=min(120,150/sqrt(n)),a=(1-.5*clamp(1-(T-S.last)*2))
  for(let j=0;j<n;j++){
   const radius=n===1?0:pow((j+.25)/n,.56)*(198-r),theta=j*2.399963+T*.048
   const x=cos(theta)*radius,y=sin(theta)*radius
   const young=j>=S.old,z=r*(young?a:1)*(.94+.04*sin(T*2+j))
   if(n<44)cell(x,y,z,T+j,!young,S.absorb,S.shell)
   else{
    const col=young?'#8cdcff':'#69ffcc'
    dot(x,y,z,young?'#1c608a':'#148c7d',col,1.6)
    dot(x-1,y-1,z*.46,young?'#fbd183':'#f3a6dd');dot(x-z*.46,y-z*.36,1.6,'#fff')
   }
  }
  end()
  if(zoom>0){dot(400,281,49*zoom,'#091a35');dot(375,253,14*zoom,'#edfef9');star(423,290,9*zoom)}
  if(!won())tag('第 '+S.gen+' 代',400,510,'#adfff0',115,32)
 }
 register({id:3,title:'第一细胞',color,sub:'营养分配 · 生命演化',key:'feed',end:'播种新生命',perk:'营养吸收',
  help:'幼体一代成熟，成体每代孕育一个幼体。只要有足够营养，细胞群就会由 1、1、2、3、5、8 逐代生长。缺少营养只会减少本代新生数。|在培养皿上点一下即可投喂。立即分裂会额外产生幼体，也会改变数列。投资绒毛提高产量，运输缩短周期，保护膜降低每个幼体的营养需求。|长到 233 个细胞，拉远镜头观察它们变成了什么。',
  init:()=>({food:0,old:0,young:1,gen:0,speed:0,shell:0,absorb:0,mode:0,cycle:0,last:-10,trail:[1]}),act,tick,draw,poster,ui,won,hit:()=>'feed',emblem:r=>cell(400,270,r*.66,T)})
}
