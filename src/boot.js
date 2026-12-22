function point(e){
 const rect=canvas.getBoundingClientRect()
 return {x:(e.clientX-rect.left)*800/rect.width,y:(e.clientY-rect.top)*540/rect.height}
}
document.addEventListener('pointerdown',audioStart,{capture:true})
document.addEventListener('keydown',e=>{
 audioStart()
 if(!G||e.repeat||modal.open)return
 if(e.key==='Escape'&&!motion){if(games.length>1)home();else togglePause()}
 if(e.key===' '&&e.target===document.body){e.preventDefault();dispatch(G.key)}
})
canvas.onpointerdown=e=>{
 if(paused||motion||drag||e.button!==0)return
 const p=point(e);drag={...p,start:p,from:G.locate?.(p),id:e.pointerId}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{if(drag?.id===e.pointerId)Object.assign(drag,point(e))}
canvas.onpointercancel=()=>{drag=null}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const held=drag;drag=null;if(paused||motion)return
 const p=point(e)
 if(p.x<0||p.x>800||p.y<0||p.y>540)return
 const act=G.hit(p,held)
 if(act)dispatch(act)
}
panel.onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)dispatch(b.dataset.act)}
let previous=performance.now(),lastUI=0
function loop(now){
 const dt=clamp((now-previous)/1000,0,.15);previous=now
 if(G&&!document.hidden&&!modal.open&&!paused){
  if(!motion){
   let left=dt*speed
   while(left>1e-6){const step=min(.05,left);T+=step;S.time=T;G.tick(step);left-=step}
   if(now-lastUI>85||uiDirty){ui();lastUI=now}
   if(now-lastSave>1200){save();lastSave=now}
  }
  scene(dt)
 }
 requestAnimationFrame(loop)
}
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{save();previous=performance.now()})
if(games.length===1)openGame(games[0]);else home()
requestAnimationFrame(loop)
