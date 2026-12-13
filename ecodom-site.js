const buttons=[...document.querySelectorAll('figcaption button')]
const title=document.querySelector('.title')
buttons.forEach((b,index)=>b.onclick=()=>{
 const images=[...document.querySelectorAll('.scene img')]
 images.forEach((image,i)=>{
  image.hidden=i!==index
  buttons[i].setAttribute('aria-pressed',i===index)
 })
 title.hidden=!!index
 document.querySelector('#zoom').href=images[index].src
 document.querySelector('figcaption span').textContent=images[index].alt
 const scene=document.querySelector('.scene')
 scene.getAnimations().forEach(a=>a.cancel())
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 scene.animate([{clipPath:'inset(0 42%)'},{clipPath:'inset(0)'}],{duration:570,easing:'cubic-bezier(.16,.85,.25,1)'})
})
const tabs=document.querySelectorAll('.rooms button')
const map=document.querySelector('.map')
tabs.forEach((tab,i)=>tab.onclick=()=>{
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',j===i))
 map.dataset.room=i
})
const dialog=document.querySelector('dialog'),zoom=document.querySelector('#zoom')
const full=document.querySelector('#enlarge'),range=document.querySelector('input')
function scale(){
 const area=full.parentElement
 const x=(area.scrollLeft+area.clientWidth/2)/area.scrollWidth
 const y=(area.scrollTop+area.clientHeight/2)/area.scrollHeight
 full.style.width=range.value+'%'
 area.scrollTo(x*area.scrollWidth-area.clientWidth/2,y*area.scrollHeight-area.clientHeight/2)
}
range.oninput=scale
zoom.onclick=e=>{
 if(e.ctrlKey||e.metaKey||!dialog.showModal)return
 e.preventDefault()
 full.src=zoom.href
 full.alt=document.querySelector('figcaption span').textContent
 range.value=100
 dialog.showModal()
 scale()
}

