let run=0
const readyFont=document.fonts.load('100px MaShan')
function signature(){
  gift.hidden=true
  let sheet=document.createElement('div')
  sheet.id='sheet'
  sheet.innerHTML='<canvas width="1800" height="800"></canvas><img src="brush.png" hidden><span>待落款</span>'
  game.append(sheet)
  const input=document.getElementById('author'), [paper,pen,label]=sheet.children,ctx=paper.getContext('2d')
  const submit=text.querySelector('button')
  submit.disabled=true
  function background(g){g.save();g.fillStyle='#f4e5c9';g.fillRect(0,0,1800,800);g.drawImage(art,5640,0,3820,952,50,154,1700,424);g.fillStyle='#4a3020';g.font='70px MaShan';g.fillText('入画 · 捣练图',60,105);g.font='43px MaShan';g.fillText('捣练　·　络线　·　熨练',60,699);g.restore()}
  const loaded=Promise.all([readyFont,art.decode()]).then(()=>background(ctx))
  function erase(x,y,w,h){ctx.fillStyle='#f4e5c9';ctx.fillRect(x,y,w,h)}
  let composing=false,timer
  function reset(){
    clearTimeout(timer);run++;submit.disabled=true;pen.hidden=true
    erase(600,600,1200,200);label.hidden=!!input.value.trim()
  }
  function schedule(delay){
    reset()
    if(!composing&&input.value.trim())timer=setTimeout(()=>write(run),delay)
  }
  input.oncompositionstart=()=>{composing=true;reset()}
  input.oncompositionend=()=>{composing=false;schedule(650)}
  input.oninput=()=>schedule(650)
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!composing)schedule(0)}
  input.focus()
  async function write(id){
    await loaded
    if(id!==run)return
    let chars=Array.from(input.value.trim()),s=Math.min(100,940/chars.length),x=1600-s*chars.length
    let tmp=document.createElement('canvas');tmp.width=tmp.height=300
    let g=tmp.getContext('2d')
    const animate=(ms,draw)=>new Promise(resolve=>{
      let start=performance.now()
      function tick(now){if(run!==id)return resolve();let t=clamp((now-start)/ms);draw(t);if(t<1)requestAnimationFrame(tick);else resolve()}
      requestAnimationFrame(tick)
    })
    function move(a,b){pen.style.left=a/18+'%';pen.style.top=b/8+'%'}
    pen.hidden=false
    let px=x-32,py=605
    for(let ch of chars){
      if(id!==run)return
      let lines=paths[ch]||[[[160,780],[820,780],[160,480],[820,480],[160,120],[820,120]]]
      g.clearRect(0,0,300,300)
      g.font='260px MaShan,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#221a14'
      g.fillText(ch,150,150)
      const glyph=g.getImageData(0,0,300,300), ink=g.createImageData(300,300)
      let points=[]
      for(let line of lines){
        let p=line.map(([a,b])=>[20+a*260/1024,20+(900-b)*260/1024])
        p.forEach(([a,b],j)=>{
          let [u,v]=p[j-1]||p[j],m=Math.max(1,Math.ceil(Math.hypot(a-u,b-v)/6))
          for(let h=1;h<=m;h++)points.push([u+(a-u)*h/m,v+(b-v)*h/m])
        })
      }
      let groups=points.map(()=>[])
      for(let k=3;k<glyph.data.length;k+=4)if(glyph.data[k]){
        let a=(k>>2)%300,b=Math.floor(k/1200),d=Infinity,idx=0
        for(let j=0;j<points.length;j++){let r=(points[j][0]-a)**2+(points[j][1]-b)**2;if(r<d){idx=j;d=r}}
        groups[idx].push(k)
      }
      let y=678-s/2,oldX=px,oldY=py
      await animate(160,t=>move(oldX+(x+points[0][0]*s/300-oldX)*t,oldY+(y+points[0][1]*s/300-oldY)*t-40*Math.sin(Math.PI*t)))
      let n=0
      await animate(Math.min(1550,500+lines.length*74),t=>{
        while(n<groups.length&&n<=t*groups.length){
          for(let k of groups[n])ink.data.set(glyph.data.subarray(k-3,k+1),k-3)
          px=x+points[n][0]*s/300;py=y+points[n][1]*s/300;n++
        }
        move(px,py);g.putImageData(ink,0,0);erase(x,y,s,s);ctx.drawImage(tmp,x,y,s,s)
      })
      x+=s
    }
    if(id!==run)return
    await animate(190,t=>move(px+t*80,py-t*120))
    if(id!==run)return
    pen.hidden=true
    await animate(300,t=>{erase(1610,600,180,180);ctx.globalAlpha=t;drawSeal(ctx,1640,620,85);ctx.globalAlpha=1})
    if(id===run)submit.disabled=false
  }
}
function clearSheet(){run++;document.getElementById('sheet')?.remove();if(mode==='final')text.innerHTML=''}
function drawSeal(g,x,y,w){
 const letters=Array.from(author.value.replace(/\s/g,''))
 if(!letters.length)return
 const rows=Math.ceil(Math.sqrt(letters.length*1.3)),cols=Math.ceil(letters.length/rows),h=w*1.31
 g.save();g.translate(x+w/2,y+h/2);g.rotate(-.045);g.translate(-w/2,-h/2)
 g.fillStyle='#a8180d';g.beginPath();g.roundRect(0,0,w,h,7);g.fill()
 g.strokeStyle='#ffe8c9';g.lineWidth=1.8;g.strokeRect(4,4,w-8,h-8)
 g.fillStyle='#fff1d9';g.textAlign='center';g.textBaseline='middle'
 let cw=(w-12)/cols
 letters.forEach((ch,i)=>{
   let col=Math.floor(i/rows),rh=(h-14)/Math.min(rows,letters.length-col*rows)
   g.save();g.translate(w-6-cw*(col+.5),7+rh*(i%rows+.5));g.scale(cw/100,rh/100);g.font='100px MaShan,serif';g.fillText(ch,0,0,98);g.restore()
 })
 g.restore()
}
