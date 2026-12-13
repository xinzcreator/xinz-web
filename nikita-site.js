const buttons=[...document.querySelectorAll('.strip button')]
const image=document.querySelector('#shot')
const source=document.querySelector('#source')
const viewer=document.querySelector('dialog'), full=document.querySelector('#full')
const caption=document.querySelector('#caption')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let current=0
const number=document.querySelector('.frame-number')
let outgoing
function syncViewer(){
 full.src=image.src
 full.alt=image.alt
 document.querySelector('.sequence span').textContent=image.alt
}
function show(index){
 const next=(index+buttons.length)%buttons.length
 if(next===current)return
 const b=buttons[next]
 outgoing?.remove()
 if(!motion.matches&&!viewer.open){
  const prev=image.cloneNode()
  prev.removeAttribute('id')
  prev.alt=''
  prev.className='previous'
  prev.style.objectPosition=getComputedStyle(image).objectPosition
  prev.style.filter=getComputedStyle(image).filter
  image.after(prev)
  outgoing=prev
  const fade=prev.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(index>current?'-':'')+'5%)'}],{duration:360,easing:'cubic-bezier(.27,.1,.15,1)',fill:'forwards'})
  fade.oncancel=fade.onfinish=()=>prev.remove()
 }
 buttons[current].setAttribute('aria-pressed',false)
 b.setAttribute('aria-pressed',true)
 image.src=b.firstElementChild.src
 image.alt=b.getAttribute('aria-label')
 caption.textContent=['Портрет Никиты','Текстурные локоны','Удлинённый затылок','Длинная чёлка'][next]
 image.style.filter=next?'none':''
 source.href='https://t.me/kochetovbarber'+(next?'/'+b.dataset.post:'')
 source.title=next?'Открыть работу в Telegram':'Открыть канал мастера в Telegram'
 number.textContent=String(next+1).padStart(2,'0')
 if(viewer.open)syncViewer()
 const target=viewer.open?full:image
 target.getAnimations().forEach(a=>a.cancel())
 if(!motion.matches)target.animate([{transform:'scale(1.07) translateX('+(index>current?'':'-')+'2.4%)'},{transform:'none'}],{duration:550,easing:'cubic-bezier(.18,.73,.19,1)'})
 current=next
}
buttons.forEach((b,i)=>b.onclick=()=>show(i))
document.querySelector('.next').onclick=()=>show(current+1)
const expand=document.querySelector('.expand')
function openViewer(){
 if(viewer.open)return
 syncViewer()
 viewer.showModal()
}
expand.onclick=openViewer
document.querySelector('.frame').addEventListener('click',e=>{if(!e.target.closest('button'))openViewer()})
viewer.addEventListener('click',e=>{
 if(e.target!==viewer)return
 const r=viewer.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()
})
document.querySelectorAll('.sequence button').forEach((b,i)=>b.onclick=()=>show(current+(i?1:-1)))
for(const el of [viewer,document.querySelector('figure')])el.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))}
}
for(const el of [document.querySelector('.frame'),full]){
 let start,startY,ignoreUntil=0
 el.addEventListener('click',e=>{if(e.detail&&performance.now()<ignoreUntil){e.stopImmediatePropagation();e.preventDefault()}},true)
 el.onpointerdown=e=>{
  ignoreUntil=0
  start=e.clientX
  startY=e.clientY
  if(!e.target.closest('button'))el.setPointerCapture(e.pointerId)
 }
 el.onpointerup=e=>{
  if(start==null)return
  const dx=e.clientX-start,dy=e.clientY-startY
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)){
   ignoreUntil=performance.now()+360
   show(current+(dx<0?1:-1))
  }else if(e.pointerType==='touch'&&(e.target===expand||e.target===image)&&Math.hypot(dx,dy)<10)openViewer()
  start=null
 }
 el.onpointercancel=()=>{start=null}
}




