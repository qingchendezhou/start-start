{
 const color='#ffbf71',alloy='#faf3df',dark='#362537'
 function nut(x,y,r,a){
  at(x,y,r/30,a);path('M15 -26 30 0 15 26H-15L-30 0 -15 -26Z',grad(-20,-25,10,25,'#ffffdd','#ffbe52','#cb5b24'),dark,3)
  dot(0,0,14,'#722f2d','#fff1a9',3);arc(0,0,10,2,5,'#291934',5);end()
 }
 function claw(x,y,sz,a){
  at(x,y,sz,a);box(-16,-28,32,42,11,'#79505b',dark,5)
  for(const d of [-1,1]){at(0,0,d,0,1);path('M5 -9L33 -27 28 -58 46 -49 53 -20 22 10Z',alloy,dark,5);end()}
  dot(0,0,23,'#eb7828',dark,5);dot(0,0,11,'#ffda78',dark,3);end()
 }
 function bot(x,y,z,t,arms=0,lean=0){
  at(x,y,z,lean)
  const orange=grad(-40,-90,0,48,'#ffe195','#ffa530','#f47926','#a73d28'),metal=grad(-100,-70,0,55,'#fffbe7','#fff8e1','#ffd4a2','#bf7863')
  oval(0,154,103,18,'#48203288')
  for(const d of [-1,1]){
   at(d*46,121,1);box(-21,-23,42,47,9,'#554153',dark,5);box(-33,7,66,34,13,alloy,dark,6);end()
   const ax=d*(122+sin(t*3)*8),ay=85+cos(t*3+d)*18
   line([[d*45,62],[d*92,102],[ax,ay]],dark,32);line([[d*45,62],[d*92,102],[ax,ay]],'#988396',18)
   claw(ax,ay,.67,d*.43)
  }
  box(-69,31,138,92,33,orange,dark,6);box(-37,62,74,36,10,'#27243c',dark,4);txt('00',0,78,24,'#7dfcff')
  for(let i=0;i<arms;i++){
   const d=i%2?1:-1,idx=floor(i/2),phi=t*3+i*2
   const ax=d*(225-20*idx+cos(phi)*14),ay=55-86*idx+sin(phi)*21
   let joint=[d*155,57-63*idx],p=[[d*58,62],joint,[ax,ay]]
   line(p,dark,23);line(p,'#e2873c',14);dot(...joint,15,alloy,dark,4)
   claw(ax,ay,.57,d*.9);star(ax+30*d,ay-18,6+sin(phi)*5,'#fff17e')
  }
  at(0,sin(t*2)*4,1,sin(t*1.2)*.034)
  line([[18,-59],[36,-117]],dark,9);dot(36,-119,19,'#ff8327',dark,5);dot(31,-125,6,'#fff5a5');glow(36,-119,48,'#ffb64870')
  for(const d of [-1,1]){box(d*112-23,-45,46,80,19,orange,dark,6);box(d*124-8,-29,16,47,7,'#ffe18a')}
  box(-112,-86,224,150,62,dark,dark,7);box(-112,-90,224,147,60,metal,dark,6)
  box(-95,-69,190,109,45,'#a67365','#b87852',2)
  box(-92,-63,184,105,44,grad(0,-67,0,46,'#41566a','#152639','#111e34','#183953'),dark,6)
  path('M-84 -21 Q-77 -61 -36 -56 L36 -56 Q4 -28 -84 -21','#ffffff14')
  for(const d of [-1,1]){
   oval(d*39,-12,11,t%4.6>4.4?2:23,'#79fff5')
   glow(d*39,-13,48,'#22ecf758');oval(d*67,10,12,5,'#ff968c')
   dot(d*81,-61,4,'white')
  }
  path('M-9 6Q0 16 9 6',null,'#74f5ed',4)
  end();end()
 }
 function factory(){
  bg('#46243f','#cc562a','#fcb151');glow(330,212,255,'#ffe47f88')
  for(let x=-120;x<900;x+=170){
   box(x,9,149,244,8,grad(0,40,0,244,'#7d3539','#f29641','#ffd576'),'#5c3040',7)
   for(let j=0;j<5;j++)box(x+10,22+j*12,129,5,2,'#371d3599')
   box(x,152,148,10,1,'#803839')
  }
  gear(24,273,152,20,.2,'#6b2c3f','#aa533b');gear(733,259,172,21,.1,'#57263c','#a04939')
  for(const x of [0,753])box(x,-5,47,550,5,'#442237','#ffab5c',4)
  for(let i=0;i<4;i++)box(0,298+i*29,800,24,8,grad(0,298+i*29,0,322+i*29,'#70303c','#ab5a42','#6e303c'))
  for(let x of [111,659]){
   line([[x,0],[x,82]],dark,9);box(x-53,78,106,26,10,dark);box(x-42,92,84,14,6,'#fff0a0');glow(x,116,104,'#ffb4487d')
  }
 }
 function poster(){
  factory();bot(393,221,1.28,.36,0,-.105)
  nut(134,155,47,-.3);nut(683,241,60,.27);nut(592,37,25,.35)
  for(let [x,y,z] of [[221,61,17],[609,116,25],[101,262,13],[704,139,12]])star(x,y,z,'#ffffb8')
 }
 const price=()=>floor(6*pow(1.82,S.arms)),mate=()=>16+S.n*3,sat=()=>[95,230,480][S.sats],rate=()=>((1+2*S.arms)+(S.copy?0:S.n*3))*mult()*(2**S.sats),tap=()=>mult()*(1+S.arms)
 function tick(d){
  S.parts+=d*rate()
  if(S.copy){
   S.frag+=S.n*d/8
   if(S.frag>=1){S.frag--;S.n++;pop(610,401,'+1');ping(7)}
   if(S.n>=48){S.copy=false;S.frag=0;tip('同伴已满员，自动切换至生产')}
  }
 }
 function act(a){
  if(a==='bolt'){S.parts+=tap();S.last=T;pop(399,278,'+'+tap())}
  if(a==='arm'&&S.arms<6&&S.parts>=price()){S.parts-=price();S.arms++;pop(400,224,'机械臂 +1')}
  if(a==='mate'&&S.n<48&&S.parts>=mate()){S.parts-=mate();S.n++;pop(594,415,'+1')}
  if(a==='work'||a==='copy'&&S.n>0&&S.n<48)S.copy=a==='copy'
  if(a==='sat'&&S.n>=8&&S.parts>=sat()){
   S.parts-=sat();S.sats++;S.n-=8;if(!S.n)S.copy=false;chime();tip('卫星升空 · 零件产量翻倍')
  }
 }
 function ui(){
  let hint=!S.n?'点零号机加速拧螺丝。组装第一位同伴后，就能让它复制自己。':S.n<8&&!S.copy?'试试「复制同伴」。零号机会留守产线，同伴们负责造新机器。':S.copy?'每台同伴每 8 秒复制 1 台。人手够了，切回生产就能快速攒零件。':'每颗卫星消耗 8 位同伴。多留一位，就能继续复制。'
  return {stats:[['零件',fmt(S.parts)],['每秒产量','+'+fmt(rate())],['同伴',S.n+' / 48']],hint:S.sats===3?'轨道工厂建成！把这里的生产线带上下一颗星球。':hint,
  body:goal('发射三颗工业卫星',S.sats,3)+btn('bolt','拧紧螺丝','点零号机也可以生产','+'+tap(),true,'primary')+
   btn('arm','加装机械臂 · '+S.arms+'/6','每秒基础产量 +2，手动 +1',S.arms===6?'已满':price()+' 零件',S.arms<6&&S.parts>=price())+
   btn('mate','组装同伴','每台生产 3 零件 / 秒',S.n>=48?'已满':mate()+' 零件',S.n<48&&S.parts>=mate())+
   desc('同伴分工 · '+(S.copy?'下一台 '+Math.ceil((1-S.frag)*8/max(1,S.n))+' 秒':'生产时暂停复制'))+
   tiles(tile('work','生产零件',!S.copy),tile('copy','复制同伴',S.copy,S.n>0&&S.n<48))+space+
   (S.sats<3?btn('sat','发射卫星','8 位同伴 · 全线产量翻倍',sat()+' 零件',S.n>=8&&S.parts>=sat(),'primary'):'')}
 }
 function draw(){
  layer('plant',factory)
  if(S.sats){
   box(0,0,800,415,0,grad(0,20,0,415,'#111633','#412644','#fe9a47'));sparkles(423,125)
   dot(400,812,642,rad(270,240,460,'#ea965a','#5d4054','#231c3d'),'#ffce86',8)
   for(let i=0;i<20;i++)gear(20+i*41,347+cos(i)*76,39,10,i,'#633949','#452335')
   oval(400,251,355,143,null,'#ffffff62',2)
   for(let j=0;j<S.sats;j++){
    const a=-.76+T*.3+j*tau/3
    at(400+355*cos(a),251+143*sin(a),.81,-.4);box(-65,-16,130,32,4,'#3f639b','#ffe3ad',4)
    for(let k=-5;k<6;k++)line([[k*11,-16],[k*11,16]],'#b5dcff')
    nut(0,0,25,0);end()
   }
  }
  box(0,412,800,128,0,grad(0,412,0,527,'#ffd583','#a65044','#371e38'))
  bot(400,282,S.sats?.72:.93,T,S.arms,.07*clamp(1-(T-S.last)*6))
  for(let i=0;i<min(S.n,12);i++)bot(40+(i%6)*142,389-floor(i/6)*91+sin(T*4+i)*5,.28,T+i)
  if(S.n)tag(S.copy?'复制中　'+floor(S.frag*100)+'%':'生产中 ×'+S.n,400,432,color,142,32)
  box(-5,467,810,63,8,'#251c33',dark,5)
  for(let i=0;i<16;i++)gear(i*56,510,24,10,T*2,'#975651','#332942')
  box(0,467,800,13,4,'#fa9b4c')
  for(let i=0;i<9;i++){let x=(T*78+i*105)%945-39;nut(x,466,18,x/23)}
  dust(T,29,'#ffdfa3')
 }
 register({id:2,title:'零号机',color,sub:'机械工坊 · 自我复制',key:'bolt',end:'打包轨道工厂',perk:'零件产量',
  help:'零号机会自动拧螺丝。点机器人可手动加速。用零件给自己加装机械臂，或者组装第一位同伴。|同伴可以一起生产，也能全部转去复制。复制速度会随着数量增加，最多 48 台。|每次消耗 8 位同伴和零件发射卫星。三颗卫星全部升空后，可以打包工厂前往下一颗星球。',
  init:()=>({parts:0,last:-1,arms:0,n:0,copy:false,frag:0,sats:0}),tick,act,ui,draw,poster,won:()=>S.sats>=3,hit:()=>'bolt',emblem:r=>bot(400,271,r/170,T)})
}
