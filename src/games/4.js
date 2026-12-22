{
 const color='#dcc0ff'
 function nebula(){
  bg('#0d1333','#3f2869','#8c4d9a');glow(75,145,292,'#3658ba98');glow(690,237,307,'#e45aa959')
  const rng=random(8383)
  for(let i=0;i<160;i++){
   const x=rng()*800,y=340-.36*x+(rng()-.5)*176
   glow(x,y,rng()*94+15,['#ff9acf34','#3c67ff31','#c789ef49','#1b125039'][i%4])
  }
  for(let j=0;j<1400;j++){const x=rng()*800,y=330-.36*x+(rng()+rng()-1)*172;dot(x,y,.25+rng()**4*1.5,j%2?'#fce1f596':'#fffffbab')}
  sparkles(514,142,800,540,'#f9d9ff')
 }
 function planet(x,y,z,t){
  at(x,y,z,-.29)
  glow(0,0,260,'#f6a4ff59')
  oval(0,0,233,55,null,'#ffc0ee',3);oval(0,0,211,50,null,'#fdd7b991',15)
  dot(0,0,130,grad(-30,-120,60,123,'#ffedaf','#fc958c','#ab60c0','#513596','#281c63'),'#f5c6fa',2)
  c.save();c.clip()
  for(let i=0;i<16;i++){let h=-120+i*15;path('M-150 '+h+'q150 52 300 0',null,['#fff5c95a','#ee88c656','#79359759','#361f724d'][i%4],[7,14,5,11][i%4])}
  dot(0,0,130,rad(-54,-80,215,'#ffdd7700','#fc89992d','#2310539c'));end()
  arc(0,0,126,3.28,5.43,'#ffdfb3',5)
  for(let i=0;i<4;i++){
   c.beginPath();c.ellipse(0,0,243-i*17,58-i*4,0,0,PI);paint(null,['#fee5d1','#ffa5d8af','#fff1d7bd','#ffb9e8'][i],i===1?10:3)
  }
  const a=.92+t;ball(220*cos(a),53*sin(a),12,'#fff3aa')
  end()
 }
 function galaxy(x,y,r,angle){
  at(x,y,r/85,angle,.57*r/85);glow(0,0,135,'#ff9aff8a')
  for(let j=0;j<4;j++){
   const pts=[]
   for(let i=0;i<35;i++){const a=i*.115+j*PI/2;pts.push([cos(a)*i*2.45,sin(a)*i*2.45])}
   line(pts,'#bb9bff58',10);line(pts,'#ffeabfbb',2)
  }
  glow(0,0,55,'#ffd89b');star(0,0,23);end()
 }
 function poster(){
  nebula();planet(344,200,1.02,1)
  const points=[[494,73],[575,124],[681,93],[717,166],[653,220]]
  line(points,'#ffd789',3)
  points.forEach(([x,y],i)=>{glow(x,y,42,'#fac76ec3');star(x,y,i%2?13:20,'#fff5bc')})
  star(119,111,21);star(76,287,15);star(560,304,40)
  for(let j=0;j<3;j++){let x=218+j*225,y=32+j*112;line([[x,y],[x+129,y-63]],grad(x,y,x+129,y-63,'#ffe5d9','#f5dcf700'),3)}
 }
 const regions=[
  {name:'纸飞机',cost:4,gain:1,tag:[142,265],pts:[[57,162],[241,105],[177,231],[137,178],[94,202]],edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[3,1]]},
  {name:'星鲸',cost:17,gain:2,tag:[408,335],pts:[[286,232],[335,175],[415,194],[475,246],[539,194],[515,277],[375,285]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[3,5]]},
  {name:'九尾狐',cost:54,gain:4,tag:[657,290],pts:[[565,102],[615,137],[681,137],[752,88],[729,185],[747,213],[661,253],[580,208],[592,171]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0],[1,8],[2,4]]}
 ]
 const total=()=>S.stars.reduce((a,b)=>a+b,0),rate=()=>mult()*(1+S.stars.reduce((v,n,i)=>v+n*regions[i].gain,0)+S.isles*15),cost=()=>100+S.isles*55,won=()=>S.isles===6
 function select(k){
  S.sel=k
  if(S.stars[k]>=regions[k].pts.length)S.auto=false
 }
 function send(){
  const i=S.sel,r=regions[i]
  if(S.stars[i]>=r.pts.length||S.dust<r.cost)return
  S.dust-=r.cost
  const pos=r.pts[S.stars[i]++];S.flight={to:pos,start:T};S.cool=.5;ping(4+S.stars[i],.3)
  if(S.stars[i]===r.pts.length){
   S.auto=false;tip(r.name+' 已点亮 · '+(total()===21?'可以生产星系了':'请选择下个星区'));chime()
  }
 }
 function tick(dt){
  S.dust+=rate()*dt;S.cool=max(0,S.cool-dt)
  if(S.auto&&!S.cool)send()
 }
 function act(id){
  if(id==='collect'){S.dust+=3*mult();pop(402,451,'+'+3*mult())}
  if(id.startsWith('sel'))select(+id[3])
  if(id==='send'&&!S.cool)send()
  if(id==='auto')S.auto=!S.auto
  if(id==='galaxy'&&total()===21&&S.dust>=cost()&&!won()){
   S.dust-=cost();S.isles++;chime();pop(402,261,'星系 +1')
   if(won())tip('全部星区已连接，宇宙可以压缩了')
  }
 }
 function ui(){
  const r=regions[S.sel],done=S.stars[S.sel]>=r.pts.length,full=total()===21
  const hint=full?'每生产一个星系，每秒星尘再增加 15。生产六个星系，开启下一个宇宙。':done?'这片星区已点亮。请直接点星图或下方名称，选择新的星区。':'点星图选择投放方向。点下方熔炉收集星尘，可以直接投往远处的九尾狐。'
  return {stats:[['星尘',fmt(S.dust)],['每秒产量','+'+rate()],['已亮恒星',total()+' / 21']],hint,
   body:(full?goal('联结六个星系',S.isles,6):goal('点亮三片星区',total(),21))+
   btn('collect','收集星尘','点场景下方的熔炉也可收集','+'+3*mult(),true,'primary')+
   (full?note('纸飞机、星鲸、九尾狐都已点亮。<br>工厂可以批量点燃恒星，组装星系了。')+space+
    (won()?'':btn('galaxy','制造星系','每秒星尘 +15',cost()+' 星尘',S.dust>=cost(),'primary')):
   desc('选择投放星区')+tiles(...regions.map((a,i)=>tile('sel'+i,a.name+'<span>'+S.stars[i]+' / '+a.pts.length+'</span>',i===S.sel)))+
   note(r.name+' · 每颗消耗 '+r.cost+' 星尘<br>每颗增加 '+r.gain+' 星尘 / 秒')+
   btn('send',done?'本区已点亮':'点亮下一颗',done?'请选择其他星区':'发往'+r.name,r.cost+' 星尘',!done&&S.dust>=r.cost&&S.cool<=0)+
   tiles(tile('auto',S.auto?'自动投放中 · 点击停止':'自动投放到本区',S.auto,!done)))}
 }
 function base(){
  nebula();box(0,0,800,405,0,'#0c0f3299')
  planet(196,375,.42,0)
  for(let k=0;k<2;k++){
   const pts=[[0,540]],rng=random(k+214)
   for(let i=0;i<=16;i++)pts.push([i*50,350+sin(i*1.7)*19+rng()*72+54*k])
   pts.push([800,540]);line(pts,null,1,k?'#0f1230':'#29204c')
  }
  for(let j=0;j<18;j++){const x=268+j*15,y=434+abs(j-9)*7-18*sin(j*12);box(x,y,17,100,2,'#151332','#935698',1.4);box(x+4,y+8,4,12,2,'#ffc485')}
  box(332,425,136,130,20,'#493469','#b692df',5)
  for(let j=0;j<4;j++)box(340,445+j*25,120,11,5,'#211c4d','#905994',2)
 }
 const islands=[[114,349],[478,112],[655,354],[233,300],[373,111],[542,322]]
 function draw(){
  layer('space',base);dust(T,45,'#ffdfa5')
  for(let j=0;j<S.isles;j++)galaxy(...islands[j],45+sin(T)*4,T*.2+j)
  const flight=S.flight,u=flight?(T-flight.start)/.45:1
  for(const [i,r] of regions.entries()){
   const s=i===S.sel&&total()<21,sz=S.stars[i]-(u<1&&r.pts.some(p=>p[0]===flight.to[0]&&p[1]===flight.to[1])?1:0),done=sz===r.pts.length
   for(const [a,b] of r.edges){
    const on=sz>max(a,b);if(!on)c.setLineDash([6,7])
    line([r.pts[a],r.pts[b]],on?'#ffda95':s?'#b5afff':'#bcb8ea80',on?2.8:2);c.setLineDash([])
   }
   r.pts.forEach(([x,y],j)=>{
    if(j<sz){glow(x,y,34,'#ffb854ec');star(x,y,11+sin(T*2+j)*2,'#fff9cc')}
    else{dot(x,y,7,'#151135',s?'#dccfff':'#8c83ae',2)
     if(s&&j===sz)dot(x,y,16+sin(T*3)*3,null,color,2)}
   })
   tag(r.name+' '+(done?'✓':S.stars[i]+'/'+r.pts.length),...r.tag,done?'#ffe59f':s?'#f6ebff':'#c4beda',125,34,17)
   if(s)box(r.tag[0]-62,r.tag[1]-17,124,34,17,null,'#cfadff',2)
  }
  glow(400,426,95,'#ffc771d9')
  oval(400,429,58,15,'#492a60','#f8c287',4)
  star(400,406,34+sin(T*3)*6,'#fff5bf',T*.15)
  tag('收集星尘',400,498,'#ffe9ab',130,34)
  if(u<1){const [x,y]=flight.to;const X=lerp(400,x,u),Y=lerp(405,y,u)-110*u*(1-u);glow(X,Y,37,'#fdbb71');star(X,Y,20)}
 }
 function locate(p){
  return regions.findIndex(r=>[...r.pts,r.tag].some(([x,y])=>hypot(x-p.x,y-p.y)<69))
 }
 register({id:4,title:'群星制造局',color,sub:'星图点亮 · 宇宙工厂',key:'collect',end:'压缩整个宇宙',perk:'星尘产量',
  help:'工厂持续产出星尘。点击发光的熔炉能加快收集。点星图或按钮选择星区，再点亮恒星。|近处便宜，远处单颗收益高。开启自动投放后，只要买得起就会在当前星区造星，点满后停下等你选择。|点亮全部 21 颗恒星后组装六个星系。最后将整个宇宙压进一颗玻璃珠。',
  init:()=>({dust:0,stars:[0,0,0],sel:0,auto:false,cool:0,isles:0,flight:null}),act,tick,draw,poster,ui,won,hit(p){const i=locate(p);return i<0?'collect':'sel'+i},emblem:r=>galaxy(400,270,.75*r,T)})
}
