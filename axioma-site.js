document.querySelectorAll('details').forEach(item=>item.addEventListener('toggle',()=>{
 if(item.open && !matchMedia('(prefers-reduced-motion: reduce)').matches)
 item.querySelector('p').animate([{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],{duration:280})
}))
const bloom=document.querySelector('.bloom')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const hero=document.querySelector('section')
hero.addEventListener('pointermove',e=>{
 if(motion.matches||e.pointerType!=='mouse')return
 const angle=(e.clientX/innerWidth-.5)*46
 bloom.style.transform='rotate('+angle+'deg)'
})
hero.onpointerleave=()=>bloom.style.transform=''

