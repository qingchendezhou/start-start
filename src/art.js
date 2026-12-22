// The six worlds share a drawing vocabulary. Game coordinates are always 800 × 540.
let c
const tau=Math.PI*2, {sin,cos,PI,abs,min,max,round,floor,pow,hypot,sqrt}=Math
const clamp=(x,a=0,b=1)=>max(a,min(x,b)), lerp=(a,b,f)=>a+(b-a)*f
function random(seed){let i=seed|0;return ()=>((i=Math.imul(1664525,i)+1013904223|0)>>>0)/4294967296}
function stops(g,colors){colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function grad(x,y,X,Y,...colors){return stops(c.createLinearGradient(x,y,X,Y),colors)}
function rad(x,y,r,...colors){return stops(c.createRadialGradient(x,y,0,x,y,r),colors)}
function bg(...colors){c.fillStyle=grad(0,0,0,540,...colors);c.fillRect(0,0,800,540)}
function paint(fill,stroke,width=1,p){
 if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
 if(stroke&&width>0){c.lineWidth=width;c.strokeStyle=stroke;p?c.stroke(p):c.stroke()}
}
function box(x,y,w,h,r,...a){c.beginPath();c.roundRect(x,y,w,h,r);paint(...a)}
function oval(x,y,w,h,...a){c.beginPath();c.ellipse(x,y,max(0,w),max(0,h),0,0,tau);paint(...a)}
function dot(x,y,r,...a){oval(x,y,r,r,...a)}
function glow(x,y,r,color){dot(x,y,r,rad(x,y,r,color,color.slice(0,7)+'00'))}
function arc(x,y,r,a,b,col,w=1){c.beginPath();c.arc(x,y,r,a,b);paint(null,col,w)}
function path(d,f,s,w){paint(f,s,w,new Path2D(d))}
function line(pts,col,w=1,fill){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));paint(fill,col,w)}
function txt(t,x,y,size=18,color='white',bold=700,align='center'){
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.font=bold+' '+size+'px "Segoe UI","Microsoft YaHei UI",sans-serif';c.fillText(t,x,y)
}
function tag(str,x,y,color='#fff',width=100,h=32,size=16){box(x-width/2,y-h/2,width,h,h/2,'#0b1025dc','#ffffff30');txt(str,x,y,size,color)}
function at(x,y,scale=1,angle=0,sy=scale){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,sy)}
function end(){c.restore()}
function star(x,y,r,col='#fff9bb',angle=0){
 at(x,y,r/10,angle);path('M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13',col);end()
}
function sparkles(seed,n,w=800,h=540,color='#ffffff'){
 const rng=random(seed)
 for(let i=0;i<n;i++){const x=rng()*w,y=rng()*h,r=rng();c.globalAlpha=.24+.75*r;i%14===0?star(x,y,3+r*6,color,.1):dot(x,y,.4+1.7*r,color)}
 c.globalAlpha=1
}
function grid(col='#ffffff0a',d=32){for(let i=0;i<800;i+=d)line([[i,0],[i,540]],col);for(let i=0;i<540;i+=d)line([[0,i],[800,i]],col)}
function ball(x,y,r,col='#65eafa',glass=false){
 glow(x,y,r*1.8,col+'60')
 dot(x,y,r,rad(x-.28*r,y-.45*r,r*1.56,'#f7ffff',col,glass?'#215095':'#27376b',col),'#ffffffb8',.035*r)
 at(x,y,r/100)
 arc(0,0,81,.12,2.35,col,6);arc(0,0,92,.72,1.97,'#ffffff80',4)
 at(-31,-56,1,-.5);oval(0,0,35,15,'#ffffffd8');end();dot(23,-65,6,'white');end()
}
function gear(x,y,r,N,ang,col,core){
 at(x,y,1,ang)
 for(let i=0;i<N;i++){c.rotate(tau/N);box(-r*1.3/N,-r,2.6*r/N,r*.24,r*.035,col)}
 dot(0,0,r*.83,col);dot(0,0,r*.62,core)
 for(let i=0;i<6;i++){c.rotate(PI/3);box(-r*.062,-r*.69,r*.124,r*.56,2,col)}
 dot(0,0,r*.31,col);dot(0,0,r*.15,core);end()
}
function setup(ctx){ctx.lineCap='round';ctx.lineJoin='round';return ctx}
const cache=new Map()
function layer(key,fn){
 if(!cache.has(key)){
  const old=c,cn=document.createElement('canvas');cn.width=1200;cn.height=810;c=setup(cn.getContext('2d'));c.scale(1.5,1.5)
  fn();c=old;cache.set(key,cn)
 }
 c.drawImage(cache.get(key),0,0,800,540)
}
function dust(t,n,col,w=800,h=540){
 const rng=random(452)
 for(let j=0;j<n;j++){
  const x=(rng()*w+sin(j*24+t*.51)*10+w)%w,y=(rng()*h+h-(t*(6+j%13))%h)%h
  const a=1.5+sin(j*3.44+t*1.4)
  if(j%7===0)star(x,y,a*2.7,col);else dot(x,y,a*.76,col)
 }
}
// Results are rendered at a fixed pixel density, independent of CSS layout.
function poster(game,node){
 const cv=document.createElement('canvas');cv.width=800;cv.height=374
 const old=c;c=setup(cv.getContext('2d'));game.poster()
 const rand=random(game.id*457)
 for(let i=0;i<13000;i++) {c.fillStyle=i%2?'#ffffff09':'#0108210a';c.fillRect(rand()*800,rand()*374,1.5,1.5)}
 c=old;node.append(cv)
}
