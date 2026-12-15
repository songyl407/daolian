const names=['捣练','络线缝制','扯布熨练'],done=new Set(),clamp=x=>Math.min(1,Math.max(0,x))
let scene=-1,pos=.614,w,left,p,mode,drag,base,topY,lastX,stream,model,frame,ironed=new Set()
function pan(x){w=stage.clientHeight*12310/952;let v=stage.clientWidth;left=Math.max(0,Math.min(w-v,x*w-v/2));pos=(left+v/2)/w;art.style.left=-left+'px';lens.style.left=left/w*100+'%';lens.style.width=Math.min(100,v/w*100)+'%'}
onresize=()=>pan(pos);pan(pos)
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);seek(e)}
function seek(e){pan((e.clientX-map.getBoundingClientRect().left)/map.clientWidth)}
map.onpointermove=e=>{if(e.buttons)seek(e)}
prev.onclick=()=>pan(pos-innerWidth*.65/w);next.onclick=()=>pan(pos+innerWidth*.65/w)
stage.onwheel=e=>{if(scene<0)pan(pos+(e.deltaX||e.deltaY)/w)}
function overview(){if(scene===1)stopSew();clearSheet();film.pause();scene=-1;mode='view';game.hidden=play.hidden=true;home.hidden=false;count.textContent='已完成　'+done.size+' / 3';lastX=null}
overview();back.onclick=overview;again.onclick=()=>enter(scene)
function enter(n){resetAim();stopSew();clearSheet();scene=n;mode='task';p=0;base=topY=null;drag=null;ironed.clear();home.hidden=true;game.hidden=play.hidden=false;gift.hidden=true;thread.toggleAttribute('hidden',n!==1);film.src=(3-n)+'.mp4';film.onloadedmetadata=()=>{film.currentTime=.03};titleText.textContent=['壹','贰','叁'][n]+' · '+names[n];text.textContent=['握拳上下挥动，或点击画面捣练六次','捏合指尖或按住鼠标，从左至右依次穿过金色针孔','双拳靠近后向外拉开，或在画中按住向右拖动'][n];paint()}
const pts=[[50,65],[150,32],[250,65],[350,32],[450,65],[550,32]]
let sewn=0,sewFrame=0,sewStart=null,pendingSilk=false,sounded=-1
function stopSew(){
 sounded=-1;cancelAnimationFrame(sewFrame);sewn=0;sewFrame=0;sewStart=null;pendingSilk=false
}
function paint(){
 fill.style.width=p*100+'%'
 if(scene!==1)return
 if(!p)stopSew()
 drawStitches(0)
 if(p&&!sewFrame)sewFrame=requestAnimationFrame(sewTick)
}
function sewTick(now){
 sewStart??=now
 let t=clamp((now-sewStart)/(Math.round(p*6)-sewn>1?370:770))
 if(t>=.44&&sounded!==sewn){sounded=sewn;foley('sew')}
 if(t===1){sewn++;sewStart=null;t=0}
 drawStitches(t)
 sewFrame=sewn<Math.round(p*6)?requestAnimationFrame(sewTick):0
 if(sewn===6&&pendingSilk)reward()
}
function drawStitches(t){
 const goal=Math.round(p*6)
 let svg=`<defs>
 <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#484340"/><stop offset=".32" stop-color="#fff"/><stop offset=".6" stop-color="#d8e3e7"/><stop offset="1" stop-color="#49484c"/></linearGradient>
 <path id="pin" fill="url(#steel)" fill-rule="evenodd" stroke="#544c42" stroke-width=".55" d="M0 0 L-58 -2.4 Q-74 -4 -74 0 Q-74 4 -58 2.4 Z M-70 0 Q-70 -1.6 -60 0 Q-70 1.6 -70 0"/>
 <radialGradient id="dent"><stop stop-color="#472206" stop-opacity=".55"/><stop offset="1" stop-color="#82451d" stop-opacity="0"/></radialGradient>
 </defs>`
 function cord(d){return `<g fill="none" stroke-linecap="round"><path d="${d}" transform="translate(0 2)" stroke="#52200b40" stroke-width="4"/><path d="${d}" stroke="#9e2619" stroke-width="3.5"/><path d="${d}" stroke="#ffaf79" stroke-dasharray="2 2" stroke-width="1.1"/></g>`}
 for(let i=0;i<6;i++){
 let [x,y]=pts[i]
 if(i<sewn)svg+=`<ellipse cx="${x}" cy="${y}" rx="5" ry="3.6" fill="#622317"/>`
 else svg+=`<circle cx="${x}" cy="${y}" r="${i===goal?11:5}" fill="${i===goal?'#e49422':'#bf9c69'}" stroke="#fff2ce" stroke-width="2"/>`
 if(i===goal)svg+=`<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="#ba721e"/>`
 }
 for(let i=0;i<Math.min(6,sewn+1);i++){
 const [x,y]=pts[i],[a,b]=pts[i-1]||[6,76],len=Math.hypot(x-a,y-b),angle=Math.atan2(y-b,x-a)*180/Math.PI
 svg+=`<g transform="translate(${a} ${b}) rotate(${angle})">`
 if(i<sewn){
 for(let j=0;j<3;j++)svg+=cord(`M${len*j/3} 0 q${len*.14} -2 ${len*.28} 0`)
 }else{
 const u=clamp(t/.44),v=clamp((t-.44)/.34),z=clamp((t-.78)/.22),tilt=-(1-u)*(i===0?1.29:.52)+.18
 const tip=len-16*(1-u)+76*v,eye=tip-68*Math.cos(tilt),dy=-68*Math.sin(tilt)-12*(1-u)
 svg+=`<clipPath id="surface"><rect x="-120" y="-160" width="${len+120}" height="320"/></clipPath>
 <ellipse cx="${len}" cy="0" rx="${16*v*(1-z)}" ry="9" fill="url(#dent)"/>
 <g clip-path="url(#surface)">`
 const end=eye+(len-eye)*z
 svg+=cord(`M0 0 C${len*.42} ${-30*(1-z)} ${end-25} ${dy+36*(1-z)} ${end} ${dy*(1-z)}`)
 if(v<1)svg+=`<g transform="translate(${tip} ${-12*(1-u)}) rotate(${tilt*180/Math.PI})"><use href="#pin"/><path d="M-68 0 q-4 -7 -13 -5" stroke="#b32a18" stroke-width="2" fill="none"/></g>`
 svg+='</g>'
 }
 svg+='</g>'
 }
 thread.innerHTML=svg
}

function advance(v){if(!['task','iron'].includes(mode)||v<=p)return;if(scene===0)foley('wood');if(scene===2)foley(mode==='iron'?'iron':'pull');p=clamp(v);paint();film.play().catch(()=>{});if(p>.999){if(scene===2&&mode==='task'){previous=null;mode='iron';text.textContent='松开后，张掌或按住鼠标横扫画面，熨平白绢';p=0;drag=null;paint();return}mode='ending';text.textContent='静候片刻，收取白绢';if(film.ended||film.error)reward()}}
film.ontimeupdate=()=>{if(mode==='task'&&film.currentTime/film.duration>p*(scene===2?.5:.92))film.pause();if(mode==='iron'&&film.currentTime/film.duration>.5+p*.45)film.pause()}
film.onended=()=>{if(mode==='ending')reward()}
film.onerror=()=>{if(mode==='ending')reward()}
function reward(){if(scene===1&&sewn<6){pendingSilk=true;return}thread.setAttribute('hidden','');mode='gift';done.add(scene);count.textContent="已完成　"+done.size+" / 3";gift.hidden=false;silk.dataset.part=scene;silk.style.setProperty('--pos',scene*50+'%');silk.textContent=['初练之绢','缀纹之绢','光润之绢'][scene];silk.style.transform='';let n=[0,1,2].find(i=>!done.has(i));target.textContent=n==null?'落款成卷':names[n]+' →';text.textContent='将白绢拖到右侧，或点击右侧按钮';target.onclick=()=>n==null?finish():enter(n)}
function finish(){mode='final';titleText.textContent='一匹绢 · 成卷';text.innerHTML='<input id="author" maxlength="10" placeholder="写下你的名字"><button class="red" onclick="save()">保存纪念画</button>';signature();target.textContent='再游长卷';target.onclick=()=>{done.clear();overview()}}
function save(){let c=document.querySelector('#sheet canvas');let a=document.createElement('a');a.download='捣练图.png';a.href=c.toDataURL();a.click()}
function stitch(x,y){let r=thread.getBoundingClientRect(),q=pts[Math.round(p*6)];if(q&&Math.abs((x-r.left)/r.width*600-q[0])<47&&Math.abs((y-r.top)/r.height*100-q[1])<45)advance((Math.round(p*6)+1)/6)}
let previous=null;function iron(x){let k=Math.floor(clamp((x-.1)/.8)*12);previous??=k;for(let i=Math.min(k,previous);i<=Math.max(k,previous);i++)ironed.add(i);previous=k;advance(ironed.size/11)}
stage.onpointerdown=e=>{previous=null;if(mode==="iron")iron(e.clientX/innerWidth);if(e.target===target||mode==='final')return;stage.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,pos,s:e.target===silk};if(mode==='task'&&scene===1)stitch(e.clientX,e.clientY)}
stage.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x;if(scene<0)pan(drag.pos-dx/w);else if(mode==='gift'&&drag.s)silk.style.transform='translate('+dx+'px,'+(e.clientY-drag.y)+'px)';else if(mode==='iron')iron(e.clientX/innerWidth);else if(mode==='task'){if(scene===1)stitch(e.clientX,e.clientY);if(scene===2)advance(dx/(innerWidth*.35))}}
stage.onpointerup=e=>{if(!drag)return;let x=e.clientX;if(scene<0&&Math.abs(x-drag.x)<7){let a=(left+x)/w;if(a>.46&&a<.77)enter(a<.587?2:a<.693?1:0)}else if(mode==='task'&&scene===0)advance(p+1/6);else if(mode==='gift'&&drag.s){silk.style.transform='';if(x>=target.getBoundingClientRect().left-20)target.click()}drag=null}
stage.onpointercancel=()=>drag=null
onkeydown=e=>{if(e.key==='Escape')overview();if(scene<0){if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()}}
const aim=document.getElementById('aim')
let held=null,armed=false
function resetAim(){
 held=null;armed=false;lastX=null;aim.hidden=true;aim.style.setProperty('--arc','0%')
}
function browseHand(closed,cx,now){
 dot.hidden=true;aim.hidden=false
 if(!closed){
   if(lastX!=null)pan(pos-(cx-lastX)*innerWidth*2/w)
   lastX=cx;held=null;armed=true
 }else lastX=null
 const center=(left+stage.clientWidth/2)/w
 const n=center<=.46||center>=.77?-1:center<.587?2:center<.693?1:0
 if(closed&&armed&&n>=0)held??=now
 else held=null
 const pct=held===null?0:Math.min(100,(now-held)/5)
 aim.style.setProperty('--arc',pct+'%')
 aim.firstElementChild.textContent=n<0?'移至人物区域':!armed?'请先张开手掌':names[n]+(closed?' · 保持握拳':' · 握拳进入')
 if(pct>=100){resetAim();enter(n)}
}
function stop(){resetAim();cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());stream=null;dot.hidden=true;cam.textContent='◎ 开启手势';hint.textContent='左右拖动画卷 · 点击人物入画体验'}
async function load(){let {HandLandmarker}=await import('./vision_bundle.js');model=await HandLandmarker.createFromOptions({wasmLoaderPath:'./vision_wasm_internal.js',wasmBinaryPath:'./core.wasm'},{baseOptions:{modelAssetPath:'./hand.task'},runningMode:'VIDEO',numHands:2})}
cam.onclick=async()=>{if(stream)return stop();cam.disabled=true;try{cam.textContent='准备中…';if(!model)await load();stream=await navigator.mediaDevices.getUserMedia({video:{width:640},audio:false});feed.srcObject=stream;await feed.play();hint.textContent='张掌左右移动 · 人物对准中央圆环 · 握拳半秒进入';track()}catch(e){stop();hint.textContent='请允许摄像头并通过本地服务打开，或用鼠标拖动、点击人物';cam.textContent='手势不可用 · 重试';console.warn(e)}finally{cam.disabled=false}}
function track(){if(!stream)return;frame=requestAnimationFrame(track);let hands=model.detectForVideo(feed,performance.now()).landmarks,h=hands[0];dot.hidden=!h;cam.textContent=hands.length+' 手 · 关闭识别';if(!h){resetAim();previous=null;lastX=base=topY=null;return}
let d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),fist=a=>[8,12,16,20].filter(i=>d(a[i],a[0])<d(a[i-2],a[0])*1.12).length>=3
let x=clamp((.9-h[8].x)/.8),y=clamp((h[8].y-.1)/.8),cx=1-h[9].x,cy=h[9].y
dot.style.left=x*innerWidth-12+'px';dot.style.top=y*innerHeight-12+'px'
if(scene<0)browseHand(fist(h),cx,performance.now())
else if(mode==='iron'){if(!fist(h))iron(cx)}
else if(mode==='task'){if(scene===0&&fist(h)){topY=Math.min(topY??cy,cy);if(cy-topY>.14){advance(p+1/6);topY=cy}}
if(scene===1&&d(h[4],h[8])<d(h[0],h[9])*.5)stitch(x*innerWidth,y*innerHeight)
if(scene===2&&hands.length===2&&hands.every(fist)){let gap=Math.abs(h[9].x-hands[1][9].x);base=Math.min(base??gap,gap);advance((gap-base)/.28)}}
}
onpagehide=stop
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()

;(()=>{
 const audio=document.getElementById('bgm'),button=document.getElementById('music')
 audio.volume=.28
 let enabled=false
 const intro=document.getElementById('prologue')
 window.soundOn=false
 function choose(on){
   enabled=window.soundOn=on
   if(on)start()
   document.body.classList.remove('opening')
   intro.close();if(document.getElementById('useHands').checked)cam.click()
   display()
 }
 document.getElementById('listenOn').onclick=()=>choose(true)
 document.getElementById('quiet').onclick=()=>choose(false)
 intro.oncancel=e=>{e.preventDefault();choose(false)}
 function display(){
   button.setAttribute('aria-pressed',String(!audio.paused))
   button.title=(audio.paused?'播放':'暂停')+'音乐与音效 · 青瓷茶器与竹林之露'
 }
 function start(){
   audio.play().catch(()=>{display();if(audio.paused)button.title='点击重新播放背景音乐'})
 }
 function unlock(event){
   if(enabled&&audio.paused&&!button.contains(event.target))start()
 }
 document.addEventListener('click',unlock,true)
 document.addEventListener('pointerup',unlock,true)
 document.addEventListener('keydown',e=>{if(!e.repeat)unlock(e)},true)
 audio.addEventListener('play',display)
 audio.addEventListener('pause',display)
 button.addEventListener('click',()=>{
   enabled=window.soundOn=audio.paused
   if(enabled)start();else audio.pause()
   display()
 })
 display()
})()

// Local foley: damped wood modes and filtered, amplitude-modulated fabric noise.
;(()=>{
 let ctx,bus,bank={},last=-Infinity,active
 function prepare(){
   if(!ctx){
     const AC=window.AudioContext||window.webkitAudioContext
     if(!AC)return
     ctx=new AC()
     bus=ctx.createGain();bus.connect(ctx.destination)
     for(const [kind,duration,peak] of [['wood',.41,.43],['pull',.42,.105],['iron',.53,.12],['sew',.34,.145]]){
       const rate=44100,b=ctx.createBuffer(1,Math.round(rate*duration),rate),data=b.getChannelData(0)
       let lo=0,mid=0,hi=0,max=0
       for(let i=0;i<data.length;i++){
         const t=i/rate,u=t/duration,r=Math.random()*2-1
         lo+=.024*(r-lo);mid+=.16*(r-mid);hi+=.52*(r-hi)
         const wave=f=>Math.sin(6.283185*f*t),fall=k=>Math.exp(-k*t)
         let y
         if(kind==='wood')y=(1-fall(1400))*(wave(136)*fall(22)+.47*wave(323)*fall(29)+.29*wave(573)*fall(44)+.19*wave(953)*fall(54)+3.5*mid*fall(58)+1.8*hi*fall(260))
         if(kind==='pull')y=(mid-lo+.32*(hi-mid))*Math.sin(Math.PI*u)**1.6*(.69+.21*wave(6)+.1*wave(67))+.26*mid*Math.exp(-((t-.31)**2)/.00023)
         if(kind==='iron')y=(mid-lo+.21*(hi-mid))*Math.sin(Math.PI*u)**1.25*(.88+.09*wave(7)+.03*wave(93))
         if(kind==='sew')y=(1-fall(2400))*(hi*fall(119)+.1*wave(2140)*fall(110))+.62*(hi-mid)*Math.sin(Math.PI*u)**2*(.65+.25*wave(8)+.1*wave(80))+.35*mid*Math.exp(-((t-.275)**2)/.0001)
         data[i]=y*Math.min(1,(1-u)*25);max=Math.max(max,Math.abs(data[i]))
       }
       for(let i=0;i<data.length;i++)data[i]*=peak/max
       bank[kind]=b
     }
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 for(const ev of ['pointerdown','keydown','click'])document.addEventListener(ev,prepare,true)
 window.foley=kind=>{
   if(!window.soundOn||!ctx||ctx.state!=='running')return
   const now=ctx.currentTime,cloth=kind==='iron'||kind==='pull'
   if(cloth&&active===kind&&now-last<.155)return
   if(cloth){active=kind;last=now}
   let src=ctx.createBufferSource()
   src.buffer=bank[kind];src.playbackRate.value=.95+Math.random()*.10
   src.connect(bus);src.start()
 }
})()
