// Tapered sign-painter stroke. The native pointer is always visible.
function enableInk(){
 const ns='http://www.w3.org/2000/svg'
 let layer,points=[],request=0,latest
 const life=408
 function available(){
  return !lightweight()&&!document.hidden&&!document.querySelector('.cover.still,dialog[open]')&&matchMedia('(any-pointer:fine)').matches
 }
 function make(){
  const svg=document.createElementNS(ns,'svg')
  svg.classList.add('ink-flight')
  svg.setAttribute('aria-hidden','true')
  svg.innerHTML='<path fill="currentColor"/><path class="thread" fill="none" stroke="currentColor" stroke-width="1"/><path class="pin" fill="currentColor" d="M0 -8Q.9 -1 7 0Q1 1 0 8Q-1 1 -7 0Q-1 -1 0 -8Z"/>'
  document.body.append(svg)
  return svg
 }
 function clear(){
  cancelAnimationFrame(request)
  points=[];request=0;latest=null
  if(layer){layer.style.display='none';if(!layer.isConnected)layer=null}
 }
 const line=(list)=>{
  let d='M'+list[0].join(' ')
  for(let i=1;i<list.length-1;i++){
   const [x,y]=list[i],[a,b]=list[i+1]
   d+='Q'+x+' '+y+' '+(x+a)*.5+' '+(y+b)*.5
  }
  return d+'L'+list.at(-1).join(' ')
 }
 function draw(now){
  request=0
  if(!layer?.isConnected||!points.length||document.querySelector("dialog[open]"))return clear()
  while(points.length>1&&now-points[1].t>=life)points.shift()
  const last=points.at(-1)
  if(now-last.t>life)return clear()
  const alpha=Math.min(1,Math.max(0,(life-now+last.t)/215))
  if(points.length>=2){
   const strand=[],inner=[],outer=[]
   for(let i=0;i<points.length;i++){
    const a=points[Math.max(0,i-1)],p=points[i],b=points[Math.min(i+1,points.length-1)]
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
    const age=Math.max(0,Math.min(1,1-(now-p.t)/life))
    const w=age*alpha*Math.min(5.3,1.55+len*.11)
    const side=(k)=>[p.x-dy*k/len,p.y+dx*k/len]
    inner.push(side(w));outer.push(side(-w))
    strand.push(side(w*2.35+1.6*age))
   }
   layer.children[0].setAttribute('d',line(inner)+line(outer.reverse()).replace('M','L')+'Z')
   layer.children[1].setAttribute('d',line(strand))
  }else{
   layer.children[0].removeAttribute('d')
   layer.children[1].removeAttribute('d')
  }
  const tip=points[Math.max(0,points.length-2)]
  layer.children[2].setAttribute('transform','translate('+tip.x+' '+tip.y+') rotate('+(now*.19%360)+') scale('+alpha+')')
  layer.style.opacity=alpha
  request=requestAnimationFrame(draw)
 }
 function move(e){
  if(e.pointerType!=='mouse'||!available()||e.buttons||e.target.closest('video,dialog,input,textarea,.cinema')){
   if(request)clear()
   return
  }
  const x=e.clientX,y=e.clientY,t=performance.now()
  if(latest){
   const d=Math.hypot(x-latest.x,y-latest.y)
   if(d<2)return
   if(d>Math.max(180,innerWidth*.27)||t-latest.t>100)points=[]
   else if(points.length>=2&&t-points.at(-2).t<7)points.pop()
  }
  latest={x,y,t}
  points.push(latest)
  if(points.length>44)points.shift()
  if(points.length<2){if(layer)layer.style.display='none';return}
  if(!layer?.isConnected)layer=make()
  layer.style.display='block'
  if(!request)request=requestAnimationFrame(draw)
 }
 document.addEventListener('pointermove',move,{passive:true})
 document.addEventListener('pointerdown',clear,{passive:true})
 document.addEventListener('pointerleave',clear)
 document.addEventListener('visibilitychange',clear)
 window.addEventListener('blur',clear)
 window.addEventListener('resize',clear)
 window.addEventListener('scroll',clear,{passive:true})
 reduce.addEventListener('change',clear)
 return {clear}
}

// The orbit is split at the horizon, letting objects cross in front of the boots.
function constellation(cover,hero){
 const rig=hero.parentElement
 let active=false,raf=0,start=0,last=0,phase=0,leave
 const pieces=[...rig.querySelectorAll('.satellite')]
 function stop(){
  clearTimeout(leave)
  active=false
  rig.classList.remove('charged')
  cancelAnimationFrame(raf)
  raf=0
 }
 function orbit(t){
  if(!active||!rig.isConnected||lightweight()||cover.matches('.list,.still')||document.hidden)return stop()
  const age=t-start
  phase+=Math.min(40,t-last)*(.00129+.0023*Math.exp(-age/450))
  last=t
  for(const [i,el] of pieces.entries()){
   const a=phase+i*Math.PI*.5
   const depth=Math.sin(a)
   const x=42*Math.cos(a),y=15*depth-.245*x
   el.style.transform='translate3d('+x*7.69+'%,'+y*7.69+'%,0) rotate('+(Math.cos(a)*17)+'deg) scale('+(.92+.26*depth)+')'
   el.style.zIndex=depth>0?'5':'0'
  }
  raf=requestAnimationFrame(orbit)
 }
 function run(){
  if(lightweight()||cover.matches('.still,.list'))return
  clearTimeout(leave)
  if(active)return
  active=true
  rig.classList.add('charged')
  last=start=performance.now()
  raf=requestAnimationFrame(orbit)
 }
 hero.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')run()})
 hero.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')stop()})
 hero.addEventListener('focus',()=>{if(hero.matches(':focus-visible'))run()})
 hero.addEventListener('blur',stop)
 hero.addEventListener('click',e=>{
  run()
  if(!hero.matches(':hover')||e.pointerType!=='mouse')leave=setTimeout(stop,2050)
 })
 cover.querySelector('.hold').addEventListener('click',stop)
 cover.querySelector('.reset').addEventListener('click',stop)
 return stop
}

function mountExhibit(){
 const block=document.querySelector('.exhibit')
 const kind=block.closest('.project').classList[1]
 const all=q=>[...block.querySelectorAll(q)]
 const buttons=all('button')
 const canvas=block.querySelector('canvas'),ctx=canvas?.getContext('2d')
 let index=0,frame=0
 const cycle=(i)=>buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 if(kind==='nikita'){
  const strip=block.querySelector('.contactsheet'),photos=all('.contactsheet img')
  const box=block.querySelector('.lightbox'),full=box.querySelector('img')
  function large(){
   full.src=photos[index].src
   full.alt=photos[index].alt
  }
  function open(){
   if(box.open)return
   large()
   box.showModal()
  }
  block.querySelector('.enlarge').onclick=open
  box.onclick=e=>{
   if(e.target!==box)return
   const r=box.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
  }
  function choose(i){
   index=(i+photos.length)%photos.length
   photos.forEach((photo,j)=>{
    const step=(j-index+4)%4
    photo.dataset.pos=step
    photo.setAttribute('aria-hidden',step!==0)
   })
   for(const span of all('.spool span'))span.textContent='0'+(index+1)+' / 04 · '+photos[index].alt
   if(box.open)large()
  }
  choose(0)
  all('.spool button').forEach((b,i)=>b.onclick=()=>choose(index+(i%2?1:-1)))
  for(const surface of [strip,full]){
   let start
   surface.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('button')){start=null;return}
    start=[e.clientX,e.clientY]
    surface.setPointerCapture(e.pointerId)
   }
   surface.onpointercancel=()=>{start=null}
   surface.onpointerup=e=>{
    if(!start||!e.isPrimary)return
    const dx=e.clientX-start[0],dy=e.clientY-start[1]
    start=null
    if(Math.abs(dx)>25&&Math.abs(dx)>Math.abs(dy))choose(index+(dx>0?-1:1))
    else if(surface===strip&&Math.hypot(dx,dy)<10){
     const x=(e.clientX-strip.getBoundingClientRect().left)/strip.clientWidth
     if(x>.29&&x<.71)open()
     else choose(index+(x<.5?-1:1))
    }
   }
  }
  block.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))choose(index+(e.key==='ArrowRight'?1:-1))}
 }else if(kind==='ecodom'){
  const views=all('img')
  buttons.forEach((b,i)=>b.onclick=()=>{
   if(i===index)return
   cycle(i)
   views[index].hidden=true
   const view=views[i]
   view.hidden=false
   view.getAnimations().forEach(a=>a.cancel())
   if(!lightweight())view.animate([{clipPath:'inset(0 0 100%)',transform:'scale(1.09)'},{clipPath:'inset(0)',transform:'none'}],{duration:500,easing:'cubic-bezier(.15,.7,.2,1)'})
   index=i
  })
 }else{
  const dial=block.querySelector('input')
  function draw(){
   frame=0
   if(!block.isConnected)return
   ctx.clearRect(0,0,840,840)
   ctx.save()
   ctx.translate(420,420)
   const f=dial.value/100
   ctx.rotate(f*1.6-.81)
   for(let j=0;j<4;j++){
    ctx.rotate(Math.PI/2)
    for(let i=0;i<48;i++){
     const t=i/47
     ctx.beginPath()
     ctx.ellipse(t*(74+94*f),-184+81*t,144-95*t,174-103*t,-.76+t*(.24+2.7*f),0,Math.PI*2)
     ctx.strokeStyle='hsl('+(163+t*20)+' 84% '+(24+t*15)+'%)'
     ctx.lineWidth=1.85
     ctx.stroke()
    }
   }
   for(const [color,r] of [['#f67d51',44],['#ffeab8',24]]){
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
   }
   ctx.restore()
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)}
  dial.oninput=schedule
  function look(e){
   if(e.type==='pointermove'&&!e.buttons)return
   let f=Math.min(1,Math.max(0,(e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth))
   dial.value=f*100
   schedule()
  }
  canvas.onpointermove=look
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);look(e)}
  draw()
 }
}
let puppet=null
let entranceWidth=0,entranceHeight=0
const entrance=new Set()
function cancelIntro(){
 if(puppet)document.documentElement.classList.remove('primed')
 for(const a of entrance)a.cancel()
 entrance.clear()
 document.querySelector('.wash')?.remove()
}
function intro(cover,compact=false){
 cancelIntro()
 if(lightweight()||cover.matches('.list,.still'))return
 entranceWidth=innerWidth
 entranceHeight=innerHeight
 const $=q=>cover.querySelector(q)
 const play=(el,keyframes,duration,delay=0,easing='cubic-bezier(.18,.76,.17,1)')=>{
  const animation=el.animate(keyframes,{duration,delay,easing,fill:'backwards'})
  entrance.add(animation)
  animation.oncancel=animation.onfinish=()=>entrance.delete(animation)
  return animation
 }
 const figure=$('.puppet')
 // A slow first paint should land directly on usable links, without a second wait.
 if(compact){
  play(figure,[{transform:'translateY(1%) rotate(-12deg) scale(1.13)'},{transform:'none'}],540)
  play($('.mast'),[{opacity:.64,translate:'0 4%'},{opacity:1,translate:'none'}],410)
  play($('.object'),[{rotate:'-19deg'},{rotate:'0deg'}],530)
  for(const a of cover.querySelectorAll('.fan .paper')){
   play(a,[{opacity:.6,translate:'0 4%'},{opacity:1,translate:'none'}],410)
  }
  return
 }
 // The iris closes on the face. The metal mark rolls out of the same centre.
 const r=figure.getBoundingClientRect(),badge=$('.object').getBoundingClientRect()
 const x=r.left+r.width*.5,y=r.top+r.height*.42
 const width=cover.clientWidth,height=cover.clientHeight
 const radius=Math.ceil(Math.hypot(Math.max(x,width-x),Math.max(y,height-y)))
 const wash=document.createElement('div')
 wash.className='wash'
 wash.style.cssText='width:'+radius*2+'px;left:'+x+'px;top:'+y+'px;transform:scale(0)'
 cover.prepend(wash)
 const fade=play(wash,[{transform:'scale(1.01)'},{transform:'scale(0)'}],840,0,'cubic-bezier(.50,.07,.17,1)')
 fade.oncancel=fade.onfinish=()=>{wash.remove();entrance.delete(fade)}
 play(figure,[
  {opacity:1,transform:'translateY(1%) rotate(-12deg) scale(1.13)',easing:'cubic-bezier(.22,.62,.44,1)'},
  {opacity:1,transform:'translateY(-2.8%) rotate(3deg) scale(1.05)',offset:.52,easing:'cubic-bezier(.36,0,.24,1)'},
  {opacity:1,transform:'none'}],1060,0,'linear')
 play($('.mast h1'),[{clipPath:'inset(104% -4% -4%)',translate:'0 13%'},{clipPath:'inset(-8% -4% -8%)',translate:'0 0'}],625,392)
 const dx=x-(badge.left+badge.width/2),dy=y-(badge.top+badge.height/2)
 const arc=Array.from({length:25},(_,i)=>{
  const t=i/24
  const px=(1-t)**2*dx
  const py=(1-t)**1.35*dy
  const size=.12+.88*t+.21*Math.sin(Math.PI*t)
  return {opacity:Math.min(1,t*3),transform:'translate(-50%,-50%) translate3d('+px+'px,'+py+'px,0) rotate('+((t-1)*155)+'deg) scale('+size+')'}
 })
 play($('.object'),arc,760,120,'cubic-bezier(.28,.34,.15,1)')
 for(const [i,part] of ['armL','armR','legL','legR'].entries()){
  const sign=i%2?-1:1
  // Leave the endpoint to the articulated pose, even if the pointer has moved.
  play($('.'+part),[{rotate:(-25*sign)+'deg'},{rotate:(7*sign)+'deg',offset:.64},{}],845,55+i*26,'cubic-bezier(.3,.06,.22,1)')
 }
 for(const el of cover.querySelectorAll('.orbit,.flare,.floor')){
  play(el,[{opacity:0},{opacity:1}],650,280)
 }
 for(const [i,a] of [...cover.querySelectorAll('.fan a')].entries()){
  const b=a.getBoundingClientRect()
  const across=(x-b.left-b.width/2)*.67,down=(y-b.top-b.height/2)*.62
  const delay=330+[0,2,1,3][i]*54
  play(a.querySelector('.paper'),[
   {opacity:0,transform:'translate3d('+across+'px,'+down+'px,0) rotate('+(i<2?22:-22)+'deg) scale(.5)'},
   {opacity:1,offset:.46},{}],830,delay,'cubic-bezier(.18,.72,.16,1)')
  play(a.querySelector('.mobile-print'),[{opacity:0,transform:'translateY(32%)'},{opacity:1,transform:'none'}],500,delay+250)
 }
}
function bounce(cover,id){
 if(lightweight())return
 cover.querySelector('.star').classList.remove('wink')
 const target=cover.querySelector('.puppet')
 target.getAnimations().forEach(a=>a.cancel())
 const turn=(id%2?1:-1)
 target.animate([{transform:'none'},{transform:'translateY(-6%) scale(1.04) rotate('+turn*9+'deg)',offset:.38},{transform:'none'}],{duration:500,easing:'ease-in-out'})
}
function direct(cover){
 puppet=cover.querySelector('.puppet')
 const replay=cover.querySelector('.reset')
 replay.hidden=false
 const hold=cover.querySelector('.hold')
 hold.hidden=false
 const pause=value=>{
  userPaused=value
  try{sessionStorage.setItem('xinz.pause',value?'yes':'no')}catch{}
  syncMotion()
 }
 replay.onclick=()=>{pause(false);intro(cover)}
 hold.onclick=()=>pause(!cover.classList.contains('still'))
 const hero=cover.querySelector('.star')
 hold.setAttribute('aria-pressed',String(userPaused))
 hold.setAttribute('aria-label',userPaused?'Возобновить движение':'Приостановить движение')
 hero.setAttribute('aria-disabled',String(Boolean(lightweight())))
 stopOrbit=constellation(cover,hero)
 let currentJump
 let beat=0
 hero.onclick=()=>{
  if(lightweight()||cover.matches('.still'))return
  cancelIntro()
  const target=hero.parentElement
  target.getAnimations().forEach(a=>a.cancel())
  hero.querySelector('.armL').getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel())
  const direction=++beat%2?1:-1
  const lift=innerWidth>800?8:1
  const action=target.animate([{transform:'none'},{transform:'translateY(4%) scale(1.08,.82)',offset:.14},{transform:'translateY(-'+lift+'%) rotate('+direction*14+'deg) scale(1.12)',offset:.5},{transform:'translateY(2%) rotate('+direction*-5+'deg) scale(1.04,.96)',offset:.81},{transform:'none'}],{duration:744,easing:'ease-in-out'})
  hero.classList.add('wink')
  currentJump=action
  action.onfinish=action.oncancel=()=>{if(currentJump===action)hero.classList.remove('wink')}
  hero.querySelector('.armL').animate([{rotate:'0deg'},{rotate:'29deg'},{rotate:'-7deg'},{rotate:'18deg'},{rotate:'0deg'}],{duration:780,easing:'ease-in-out'})
 }
 cover.addEventListener('pointerdown',cancelIntro)
 cover.addEventListener('keydown',cancelIntro)
}


const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const inkMotion=enableInk()
let stopOrbit=()=>{}
const isLocal=location.protocol==='file:'
// One drawing surface per document. Static renders are the default until first interaction.
const canvas=document.createElement('canvas')
canvas.setAttribute('aria-hidden','true')
let unavailable=false,studio, loading,slot, poster, modelId, tick=0
let aimX=0, aimY=0, x=0, y=0, spin=0, previous=0
let userPaused=false
try{userPaused=sessionStorage.getItem('xinz.pause')==='yes'}catch{}
const lightweight=()=>userPaused||reduce.matches||navigator.connection?.saveData
function syncMotion(){
 cancelIntro()
 stopOrbit()
 inkMotion.clear()
 const cover=document.querySelector('.cover')
 if(cover){
  cover.classList.toggle('still',userPaused)
  const hold=cover.querySelector('.hold')
  hold.setAttribute('aria-pressed',String(userPaused))
  hold.setAttribute('aria-label',userPaused?'Возобновить движение':'Приостановить движение')
  cover.querySelector('.star').classList.remove('wink')
  cover.querySelector('.star').setAttribute('aria-disabled',String(Boolean(lightweight())))
  if(lightweight()){
   for(const el of [cover.querySelector('.puppet'),cover.querySelector('.armL'),poster,canvas])
    el.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel())
   cover.querySelectorAll('video').forEach(v=>{v.pause();v.classList.remove('playing')})
  }
 }
 if(slot){
  slot.classList.remove('rendered')
  const id=modelId
  mountObject()
  modelId=id
  poster.src='object-'+id+'.webp'
 }
}
function mountObject(){
 cancelAnimationFrame(tick)
 tick=0
 canvas.remove()
 slot=document.querySelector('.object')
 poster=slot.querySelector('img')
 modelId=slot.dataset.model
 spin=x=y=aimX=aimY=0
 slot.disabled=lightweight()||unavailable
 if(studio&&!lightweight()){slot.append(canvas);wake()}
 slot.onclick=()=>{
  if(lightweight())return
  spin=Math.PI*2
  wake()
 }
}
function wake(){
 if(lightweight()||document.hidden||!slot.isConnected)return
 if(studio){
  if(!tick)tick=requestAnimationFrame(frame)
  return
 }
 if(loading||unavailable)return
 loading=true
 // Never request the 3D bundle on browsers without WebGL2.
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return fallback()
 const script=document.createElement('script')
 script.integrity='sha384-niXCM/Vnb0mC1517KB2uc9QS7UhvMVSRQssD7B49hWgQ1MLTtUrBspdxB0vgxIQ5'
 script.src='sculptures.js'
 script.onload=()=>{
  try{
   studio=window.XinzStudio.createStudio(canvas)
   if(!lightweight()){slot.append(canvas);wake()}
  }catch{fallback()}
 }
 script.onerror=fallback
 document.head.append(script)
}
function fallback(){
 unavailable=true
 cancelAnimationFrame(tick)
 tick=0
 canvas.remove()
 studio?.dispose()
 studio=null
 slot.classList.remove('rendered')
 slot.disabled=true
 loading=true
}
canvas.addEventListener('webglcontextlost',fallback)
function frame(now){
 tick=0
 if(!studio||lightweight()||document.hidden||!slot.isConnected)return
 const dt=Math.min(36,now-previous||16)
 previous=now
 const ease=1-Math.exp(-dt/105)
 x+=(aimX-x)*ease
 y+=(aimY-y)*ease
 spin*=Math.exp(-dt/182)
 if(Math.abs(spin)<.002)spin=0
 const size=Math.max(160,Math.min(832,Math.ceil(slot.offsetWidth*Math.max(2,Math.min(devicePixelRatio*1.35,3)))))
 studio.draw(modelId,x,y,spin,size)
 slot.classList.add('rendered')
 if(spin||Math.abs(x-aimX)+Math.abs(y-aimY)>.004)tick=requestAnimationFrame(frame)
}
function selectObject(id){
 if(!slot||id===modelId)return
 modelId=id
 poster.src='object-'+id+'.webp'
 if(lightweight()||unavailable)return
 for(const el of [poster,canvas]){
  el.getAnimations().forEach(a=>a.cancel())
  el.animate([{transform:'scale(.66) rotate(-14deg)'},{transform:'scale(1.035) rotate(3deg)',offset:.66},{transform:'none'}],{duration:460,easing:'cubic-bezier(.12,.67,.23,1)'})
 }
 spin=-.87
 wake()
}
let releaseMedia=()=>{}
function galleryMedia(cover,from){
 const links=[...cover.querySelectorAll('.fan a')]
 const menu=[...cover.querySelectorAll('footer nav a')]
 const browse=cover.querySelector('.browse')
 const mobile=matchMedia('(max-width:800px)')
 let selected=-1,delay,active,swipe,ignoreUntil=0
 function stop(){
  clearTimeout(delay)
  if(active){active.onended=null;active.pause();active.classList.remove('playing');active=null}
 }
 function preview(link){
  stop()
  if(lightweight()||cover.matches('.list,.still'))return
  const video=link.querySelector('video')
  if(!video)return
  delay=setTimeout(async()=>{
   if(!link.isConnected||document.hidden||lightweight()||cover.matches('.list,.still'))return
   if(!video.src)video.src=link.dataset.id+(video.canPlayType('video/mp4')?'.mp4':'.webm')
   video.onended=()=>{if(active===video)stop()}
   active=video
   video.muted=true
   try{
    video.currentTime=1.55
    await video.play()
    if(video===active){
     const reveal=()=>{if(video===active&&!video.paused&&video.readyState>=2)video.classList.add('playing')}
     if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(reveal)
     else reveal()
    }
    else video.pause()
   }catch{if(video===active)stop()}
  },300)
 }
 function pick(i,initial=false){
  selected=(i+links.length)%links.length
  links.forEach((a,j)=>{
   a.dataset.pos=(j-selected+links.length)%links.length
   a.classList.toggle('picked',j===selected)
   menu[j].classList.toggle('picked',j===selected)
  })
  if(!initial)bounce(cover,selected)
  if(initial){
   modelId=links[selected].dataset.id
   poster.src='object-'+modelId+'.webp'
   if(studio)wake()
   return
  }
  selectObject(links[selected].dataset.id)
  preview(links[selected])
 }
 if(mobile.matches)pick(Math.max(0,links.findIndex(a=>a.dataset.id===from)),true)
 browse.hidden=false
 browse.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>pick(selected<0?(i?0:3):selected+(i?1:-1)))
 const fan=cover.querySelector('.fan')
 fan.onpointerdown=e=>{
  ignoreUntil=0
  if(mobile.matches&&e.pointerType==='touch')swipe=[e.clientX,e.clientY]
 }
 fan.onpointercancel=()=>swipe=null
 fan.onpointerup=e=>{
  if(!swipe)return
  const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1]
  swipe=null
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){
   ignoreUntil=performance.now()+360
   pick(selected<0?(dx<0?0:3):selected+(dx<0?1:-1))
  }
 }
 fan.addEventListener('click',e=>{if(e.detail&&performance.now()<ignoreUntil)e.preventDefault()},true)
 for(const a of links){
  a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!mobile.matches)preview(a)})
  a.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')stop()})
  a.addEventListener('focus',()=>{if(a.matches(':focus-visible')&&!mobile.matches)preview(a)})
  a.addEventListener('blur',stop)
 }
 const sleep=()=>{if(document.hidden)stop()}
 cover.querySelector('.hold').addEventListener('click',stop)
 cover.querySelector('.mode').addEventListener('click',stop)
 cover.querySelector('.reset').addEventListener('click',stop)
 document.addEventListener('visibilitychange',sleep)
 reduce.addEventListener('change',stop)
 const resizeDeck=()=>{stop();if(mobile.matches)pick(Math.max(0,selected),true);else selectObject('index')}
 mobile.addEventListener('change',resizeDeck)
 releaseMedia=()=>{
  stop()
  document.removeEventListener('visibilitychange',sleep)
  reduce.removeEventListener('change',stop)
  mobile.removeEventListener('change',resizeDeck)
  releaseMedia=()=>{}
 }
}
function mountGallery(from){
 stopOrbit()
 inkMotion.clear()
 releaseMedia()
 cancelIntro()
 puppet=null
 mountObject()
 const cover=document.querySelector('.cover')
 if(cover)cover.classList.toggle('still',userPaused)
 if(!cover){
  const film=document.querySelector('article video')
  const play=document.querySelector('.screening')
  film.controls=false
  play.hidden=false
  const message=document.querySelector('.film-status')
  let timer
  releaseMedia=()=>{
   clearTimeout(timer)
   film.onplaying=film.onended=null
   film.pause()
   releaseMedia=()=>{}
  }
  function fail(){
   clearTimeout(timer)
   play.hidden=false
   play.disabled=false
   play.textContent='Повторить'
   message.hidden=false
   film.controls=false
  }
  film.onplaying=()=>{
   clearTimeout(timer)
   film.controls=true
   play.hidden=true
   play.disabled=false
   message.hidden=true
  }
  play.onclick=()=>{
   message.hidden=true
   play.disabled=true
   play.textContent='Загрузка…'
   if(film.error)film.load()
   timer=setTimeout(fail,9000)
   film.play().catch(fail)
  }
  film.onended=()=>{
   film.controls=false
   play.textContent='↻  Смотреть ещё раз'
   play.hidden=false
  }
  return mountExhibit()
 }
 galleryMedia(cover,from)
 direct(cover)
 const dialog=document.querySelector('dialog')
 cover.querySelector('.about').onclick=()=>dialog.showModal()
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
 }
 const copy=dialog.querySelector('.copy')
 copy.hidden=false
 copy.onclick=async()=>{
  try{
   await navigator.clipboard.writeText('@x1nzthecreator')
   copy.textContent='Скопировано'
  }catch{
   const range=document.createRange()
   range.selectNodeContents(copy.previousElementSibling)
   window.getSelection().removeAllRanges()
   window.getSelection().addRange(range)
   copy.textContent='Имя выделено'
  }
 }
 dialog.onclose=()=>{copy.textContent='Скопировать'}
 const mode=cover.querySelector('.mode')
 mode.hidden=false
 function layout(list){
  stopOrbit()
  cover.classList.toggle('list',list)
  mode.setAttribute('aria-pressed',String(list))
  mode.innerHTML='<span></span>'+(list?'На орбите':'Списком')
 }
 layout(history.state?.list===true&&innerWidth>800)
 mode.onclick=()=>{
  const list=!cover.classList.contains('list')
  history.replaceState({...history.state,list},'')
  const move=()=>layout(list)
  if(!lightweight()&&document.startViewTransition){
   const flip=document.startViewTransition(move)
   flip.ready.catch(()=>flip.skipTransition())
  }else move()
 }
 const choices=cover.querySelectorAll('[data-id]')
 for(const a of choices){
  a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')selectObject(a.dataset.id)})
  a.addEventListener('focus',()=>selectObject(a.dataset.id))
  a.addEventListener('blur',()=>{if(innerWidth>800)selectObject('index')})
 }
 for(const nav of cover.querySelectorAll('nav'))nav.onpointerleave=e=>{if(e.pointerType==='mouse'&&innerWidth>800)selectObject('index')}
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||lightweight()||e.target.closest('dialog,.still'))return
 aimX=e.clientX/innerWidth*2-1
 aimY=e.clientY/innerHeight*2-1
 if(puppet && !puppet.closest(".list,.still")){
  const cx=aimX,cy=Math.max(-1,Math.min(1,aimY-.22))
  puppet.style.setProperty('--lookX',cx*28+'%')
  puppet.style.setProperty('--lookY',cy*40+'%')
  puppet.style.setProperty('--angle',cx*14+'deg')
  puppet.style.setProperty('--reach',cx*cy*29+'deg')
 }
 const paper=e.target.closest('.fan a')
 if(paper&&!paper.closest('.list')){
  const bounds=paper.getBoundingClientRect()
  const dx=(e.clientX-bounds.x)/bounds.width-.5
  const dy=(e.clientY-bounds.y)/bounds.height-.5
  paper.style.setProperty('--tiltX',(-dy*15).toFixed(2)+'deg')
  paper.style.setProperty('--tiltY',(dx*17).toFixed(2)+'deg')
 }
 if(studio||e.target.closest('.object,[data-id]'))wake()
},{passive:true})
document.addEventListener('visibilitychange',()=>{if(studio&&!document.hidden)wake()})
reduce.addEventListener('change',syncMotion)
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return
 try{userPaused=sessionStorage.getItem('xinz.pause')==='yes'}catch{}
 syncMotion()
})
window.addEventListener('pagehide',e=>{if(!e.persisted&&studio)studio.dispose()})
window.addEventListener('resize',()=>{
 if(entrance.size&&(innerWidth!==entranceWidth||Math.abs(innerHeight-entranceHeight)>120))cancelIntro()
 const mode=document.querySelector('.cover.list .mode')
 if(innerWidth<=800&&mode){
  mode.closest('.cover').classList.remove('list')
  mode.setAttribute('aria-pressed','false')
  mode.innerHTML='<span></span>Списком'
  history.replaceState({...history.state,list:false},'')
 }
 if(studio)wake()
})

mountGallery()
if(document.documentElement.classList.contains('primed')){
 clearTimeout(window.revealFallback)
 const cover=document.querySelector('.cover')
 const artwork=[...cover.querySelectorAll('.rig img')].map(img=>img.decode().catch(()=>{}))
 const ready=Promise.all([...artwork,document.fonts.ready])
 // On a cold graphics context the first frames can arrive a second apart.
 // Keep a visible pose until the browser has actually painted it.
 let lastFrame,attempts=0,stable=0
 function start(t){
  if(!cover.isConnected||!document.documentElement.classList.contains('primed'))return
  stable=lastFrame&&t-lastFrame<70?stable+1:0
  const slow=performance.now()>800
  if(slow||stable>=2||++attempts>=6){
   intro(cover,slow)
   try{sessionStorage.seen=1}catch{}
   return
  }
  lastFrame=t
  requestAnimationFrame(start)
 }
 Promise.race([ready,new Promise(resolve=>setTimeout(resolve,190))]).then(()=>requestAnimationFrame(start))
}

let pending,transition
async function show(url,push){
 pending?.abort()
 transition?.skipTransition()
 const request=pending=new AbortController()
 const from=document.querySelector('.project')?.classList[1]
 const oldList=history.state?.list
 inkMotion.clear()
 stopOrbit()
 try{
  const response=await fetch(url,{signal:request.signal})
  if(!response.ok)throw Error('HTTP '+response.status)
  const page=new DOMParser().parseFromString(await response.text(),'text/html')
  function render(){
   if(request.signal.aborted)return
   if(push)history.pushState({list:oldList},'',url)
   document.title=page.title
   // Media must belong to the active document before its URL is evaluated.
   document.body.replaceWith(document.importNode(page.body,true))
   mountGallery(from)
   scrollTo(0,0)
   const heading=document.querySelector('h1')
   heading.tabIndex=-1
   const target=from&&document.querySelector('.cover '+(innerWidth<=800?'footer':'.fan')+' [data-id="'+from+'"]')
   ;(target||heading).focus({preventScroll:true})
  }
  if(lightweight()||!document.startViewTransition)return render()
  const active=transition=document.startViewTransition(render)
  active.ready.catch(()=>active.skipTransition())
  await active.finished
 }catch(error){
  if(!request.signal.aborted)location.assign(url)
 }
}
if(!isLocal){
 document.addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(!link||e.defaultPrevented||e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||!['index','nikita','axioma','ecodom'].some(n=>link.getAttribute('href')===n+'.html'))return
  e.preventDefault()
  show(link.href,true)
 })
 addEventListener('popstate',()=>show(location.href,false))
}

