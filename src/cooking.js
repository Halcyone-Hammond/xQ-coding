// The glass is the progress display. The clock measures elapsed time only.
function createCooking($) {
  const panel=$('#cooking'), canvas=$('#steam'), ctx=canvas.getContext('2d')
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const result=$('#result')
  let active=null
  const vapor=document.createElement('canvas')
  vapor.width=vapor.height=128
  const c=vapor.getContext('2d')
  let state=731
  function noise(){state=Math.imul(1664525,state)+1013904223|0;return (state>>>0)/4294967296}
  // Soft turbulent sprite. Each cell follows a widening stream as it cools.
  for(let k=0;k<54;k++){
    const angle=noise()*Math.PI*2, offset=noise()*36
    const x=64+Math.cos(angle)*offset,y=64+Math.sin(angle)*offset,r=9+noise()*19
    const light=c.createRadialGradient(x,y,1,x,y,r)
    light.addColorStop(0,'rgba(255,250,230,.25)')
    light.addColorStop(1,'rgba(227,237,236,0)')
    c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2)
  }
  const plumes=Array.from({length:148},(_,i)=>({side:i%2?-1:1,lag:noise(),spin:noise()*6.28,
    drift:noise()-.5,life:1.55+noise()*1.05,scale:.6+.65*noise(),burst:i%4<2}))
  for(let k=0;k<27;k++){
    const bar=document.createElement('i')
    bar.style.animationDelay='-'+((k*173)%947)+'ms'
    bar.style.animationDuration=(.3+k%7*.041)+'s'
    $('.meters').append(bar)
  }
  function position(){
    if(!active)return
    const rect=$('.live').getBoundingClientRect()
    const ratio=Math.min(window.devicePixelRatio||1,1.5)
    canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    active.glass=rect
    const screen=$('.heatScreen')
    Object.assign(screen.style,{top:rect.top+'px',left:rect.left+'px',width:rect.width+'px',height:rect.height+'px'})
    if(reduced())paint(1800)
  }
  function paint(time){
    const b=active.glass, t=time/1000,h=b.height,w=b.width
    const hot=panel.classList.contains('bang')
    ctx.clearRect(0,0,innerWidth,innerHeight)
    ctx.globalCompositeOperation='lighter'
    for(const side of [-1,1]){
      const x=b.left+w*(.5+side*.524),y=b.top+h*.86
      const g=ctx.createRadialGradient(x,y,0,x,y,h*.39)
      g.addColorStop(0,'rgba(255,194,82,.95)');g.addColorStop(.22,'rgba(255,115,25,.45)');g.addColorStop(1,'rgba(255,83,7,0)')
      ctx.globalAlpha=hot?1:.65+.2*Math.cos(12*t);ctx.fillStyle=g
      ctx.fillRect(x-h*.4,y-h*.4,h*.8,h*.8)
    }
    ctx.globalCompositeOperation='source-over'
    for(const p of plumes){
      const age=(t/p.life+p.lag)%1
      const a=age*age
      const curl=Math.sin(8*age+p.spin+t*1.3)
      const edge=w*.522, jet=p.burst?.23:.07
      const x=b.left+w*.5+p.side*(edge+h*(jet*(1-Math.exp(-7*age))+.18*age+curl*age*.14+p.drift*age*.37))
      const y=b.top+h*(.86-age*1.27-a*.48+(p.burst?0:.11)+p.drift*.08)
      const r=h*(.12+.57*age+.46*a)*p.scale
      ctx.globalAlpha=Math.min(1,age*11)*Math.pow(1-age,1.25)*(.2+.12*Math.cos(5.2*t+p.side+age*7))*(hot?1.6:1)
      ctx.drawImage(vapor,x-r/2,y-r/2,r,r)
    }
    ctx.globalAlpha=1
  }
  function close(){
    if(!active)return
    clearInterval(active.clock)
    cancelAnimationFrame(active.frame)
    window.removeEventListener('resize',position)
    window.removeEventListener('scroll',position)
    document.body.classList.remove('running')
    for(const tube of document.querySelectorAll('.channel'))tube.style.removeProperty('--voltage')
    panel.close()
    canvas.width=canvas.height=1
    active=null
  }
  function cancel(){
    if(!active)return
    const stop=active.stop
    close()
    stop()
  }
  panel.oncancel=e=>{e.preventDefault();cancel()}
  $('#abortCook').onclick=cancel
  function start(label,stop) {
    if(active)return
    const session=active={stop,start:performance.now()}
    panel.classList.remove('bang')
    $('#ovenModel').textContent=label
    $('#phase').textContent='COOKING'
    document.body.classList.add('running')
    if($('.live').getBoundingClientRect().top<0)window.scrollTo(0,0)
    panel.showModal()
    position()
    window.addEventListener('resize',position)
    window.addEventListener('scroll',position,{passive:true})
    const tick=()=>{$('#elapsed').textContent=((performance.now()-session.start)/1000).toFixed(1)+' s'}
    tick()
    session.clock=setInterval(tick,100)
    let last=0
    function frame(now){
      if(session!==active)return
      if(now-last>=32){paint(now-session.start);last=now}
      session.frame=requestAnimationFrame(frame)
    }
    if(!reduced())session.frame=requestAnimationFrame(frame)
    return async()=>{
      await wait(Math.max(0,(reduced()?0:1350)-(performance.now()-session.start)))
      if(session!==active)return false
      clearInterval(session.clock)
      $('#phase').textContent='BANG!'
      if(!reduced()){
        const tubes=[...document.querySelectorAll('.channel')]
        const charge=tubes.map(t=>getComputedStyle(t).filter)
        tubes.forEach((tube,i)=>tube.style.setProperty('--voltage',charge[i]))
      }
      panel.classList.add('bang')
      await wait(reduced()?0:390)
      if(session!==active)return false
      close()
      return true
    }
  }
  const settle=()=>result.classList.remove('arriving')
  result.addEventListener('close',settle)
  result.addEventListener('animationend',e=>{if(e.animationName==='unfurl')settle()})
  result.addEventListener('pointerdown',settle)
  result.addEventListener('keydown',settle)
  function descend(){
    settle()
    if(!reduced()){void result.offsetWidth;result.classList.add('arriving')}
  }
  return {start,close,descend,busy:()=>!!active}
}
