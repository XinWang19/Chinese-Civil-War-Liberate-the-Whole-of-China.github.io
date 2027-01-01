function makeMap(canvas,getState,pick){
 const C=World.cities,ctx=canvas.getContext('2d'),base=new Image(),mask=new Image()
 let w,h,scale,cx,cy,selected=null,hit=[],mode='战局',raf=0,zoom=1,drag,previous=null,arrows=[]
 const redwash=document.createElement('canvas'),rw=redwash.getContext('2d')
 redwash.width=1600;redwash.height=960
 // 拖动周次时反复重绘控制区。地理位置和影响半径固定，按半径复用权重与像素缓冲。
 const vals=new Float32Array(1600*960),im=rw.createImageData(1600,960),kernels=new Map()
 function kernel(r){
   if(kernels.has(r))return kernels.get(r)
   const offsets=[],weights=[]
   for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
     const d=dx*dx+dy*dy*1.46
     if(d<=r*r){offsets.push(dy*1600+dx);weights.push(600/(100+d)*(1-d/(r*r)))}
   }
   const shape={offsets:Int32Array.from(offsets),weights:Float64Array.from(weights)}
   kernels.set(r,shape)
   return shape
 }
 const fields=C.map(c=>({
   center:Math.round((60-c.y)*20)*1600+Math.round((c.x-66)*20),
   ...kernel(World.zones.includes(c.zone)?(c.x<102?95:69):60)
 }))
 const x=lon=>(lon-cx)*scale+w/2,y=lat=>(cy-lat)*scale*1.21+h/2
 const point=c=>[x(c.x),y(c.y)]
 function redraw(){if(!raf)raf=requestAnimationFrame(draw)}
 function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 let d=Math.min(2,window.devicePixelRatio||1)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 if(!cx)home();else setZoom(zoom)
 }
 function keepInView(){
 const dx=w/(2*scale),dy=h/(2.42*scale)
 cx=Math.max(66+dx,Math.min(146-dx,cx));cy=Math.max(12+dy,Math.min(60-dy,cy));redraw()
 }
 function setZoom(v,px=w/2,py=h/2){
 const last=scale
 zoom=Math.max(Math.max(.36,w/79/unit(),h/57/unit()),Math.min(5.5,v));scale=unit()*zoom
 if(last){cx+=(px-w/2)*(1/last-1/scale);cy-=(py-h/2)/1.21*(1/last-1/scale)}
 keepInView()
 }
 function unit(){return Math.max(19,Math.min(51,Math.max(w/29,h/26)))}
 function home(){
   cx=w<650?114.8:w<980?113.8:116.4
   cy=w<550?34.4:h<755?36.9:36
   setZoom(w<550?1.1:Math.min(1.09,h/27/unit()))
 }
 function focus(c,v=1.6){cx=c.x;cy=c.y-.6;setZoom(v)}
 function wash(s){
 vals.fill(0);im.data.fill(0)
 for(const c of C){
 const {center,offsets,weights}=fields[c.id],sign=s.red[c.id]?1:-1
 for(let i=0;i<offsets.length;i++)vals[center+offsets[i]]+=sign*weights[i]
 }
 for(let i=0;i<vals.length;i++){
 const a=vals[i],j=i*4
 if(a>0){
 const line=vals[i+1]<=0||vals[i-1]<=0||vals[i+1600]<=0||vals[i-1600]<=0
 im.data[j]=line?145:208;im.data[j+1]=line?44:72;im.data[j+2]=line?24:49;im.data[j+3]=line?188:Math.min(83,43+a*20)
 }
 }
 rw.putImageData(im,0,0);rw.globalCompositeOperation='destination-in';rw.drawImage(mask,0,0);rw.globalCompositeOperation='source-over'
 }
 function path(points,color,width=1,dash=[]){
 ctx.beginPath();for(const [a,b] of points)ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
 }
 function circle(a,b,r,fill,line,width=1){
 ctx.beginPath();ctx.arc(a,b,r,0,2*Math.PI)
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}
 }
 function emblem(a,b,n,red){
 ctx.save();ctx.translate(a,b);ctx.fillStyle=red?'#ffdf76':'#fffdf1';ctx.beginPath()
 const k=red?5:12
 for(let i=0;i<k*2;i++){
 const r=i%2?n*(red?.43:.51):n
 ctx.lineTo(Math.sin(i*Math.PI/k)*r,-Math.cos(i*Math.PI/k)*r)
 }
 ctx.fill();if(!red)circle(0,0,n*.5,'white','#173d69',.75)
 ctx.restore()
 }
 function flag(a,b,u,sz){
 ctx.save();ctx.translate(a,b);ctx.scale(sz,sz)
 ctx.shadowColor='#30130570';ctx.shadowBlur=3;ctx.shadowOffsetY=2
 const red=u.red
 path([[0,-2],[0,-39]],'#38271c',2)
 circle(0,-39,1.9,'#dab16a','#634124')
 const g=ctx.createLinearGradient(0,0,32,1)
 ;(red?['#92251c','#d63929','#a11e18','#ce3828']:['#102d50','#23558a','#102e58','#204878']).forEach((col,i)=>g.addColorStop(i/3,col))
 ctx.beginPath();ctx.moveTo(1,-37);ctx.bezierCurveTo(13,-43,19,-31,33,-36);ctx.lineTo(32,-15);ctx.bezierCurveTo(20,-10,11,-22,1,-16);ctx.closePath()
 ctx.fillStyle=g;ctx.fill();ctx.shadowColor='transparent';ctx.lineWidth=.85;ctx.strokeStyle=red?'#701b12':'#132d48';ctx.stroke()
 emblem(15,-27,8.2,red)
 if(u.hidden){
   circle(30,-16,8,'#243b31','#ffe1a3',1.3)
   path([[25,-16],[28,-19],[32,-19],[35,-16],[32,-13],[28,-13],[25,-16]],'#fbe5b9',1.2)
   path([[25,-21],[35,-11]],'#fbe5b9',1.8)
 }else if(u.red&&u.signal&&/失败|失效|暴露/.test(u.signal)){
   circle(30,-16,8,'#922216','#ffe1a3',1.3)
   path([[30,-20],[30,-15]],'#ffe1a3',2);circle(30,-12,1,'#ffe1a3')
 }
 ctx.restore()
 }
 function arrow(from,to,ink,dash){
   const [a,b]=point(C[from]),[c,d]=point(C[to]),len=Math.hypot(c-a,d-b)
   if(len<18)return
   ctx.save();ctx.translate(a,b);ctx.rotate(Math.atan2(d-b,c-a))
   const end=len-8
   path([[6,0],[end-5,0]],'#fff0bcda',6)
   path([[6,0],[end-5,0]],ink,3,dash?[5,3]:[])
   ctx.beginPath();ctx.moveTo(end,0);ctx.lineTo(end-10,-5.5);ctx.lineTo(end-8,0);ctx.lineTo(end-10,5.5);ctx.closePath()
   ctx.strokeStyle='#ffedbd';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=ink;ctx.fill()
   ctx.restore()
 }
 const labelFont=(size,weight=700)=>weight+' '+size+'px KaiTi,SimSun,serif'
 function label(str,a,b,size,color,outline='rgba(243,225,182,.95)',weight=700){
 ctx.font=labelFont(size,weight);ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.lineWidth=3.3;ctx.lineJoin='round';ctx.strokeStyle=outline;ctx.strokeText(str,a,b);ctx.fillStyle=color;ctx.fillText(str,a,b)
 }
 const damageInk=n=>n>=60?'#ad321e':n>=30?'#de6a1e':n?'#f0bf46':'#817c68'
 function floodMark(a,b){
   circle(a,b,7.5,'#236575','#fff2c7',1)
   for(const dy of [-1.6,1.6]){
     ctx.beginPath();ctx.moveTo(a-4.8,b+dy)
     ctx.bezierCurveTo(a-1,b+dy-3,a+1,b+dy+3,a+4.8,b+dy)
     ctx.strokeStyle='#e7ffff';ctx.lineWidth=1.5;ctx.stroke()
   }
 }
 function draw(){
 raf=0
 const s=getState()
 if(!base.naturalWidth||!mask.naturalWidth||!w)return
 const works=mode==='破坏度',military=mode==='战局'||mode==='兵力'
 const level=c=>s.damage[c.id]
 const wet=c=>mode!=='地形'&&Facilities.flood(s.t,c.id)
 const legend=document.getElementById('legend'),count=document.getElementById('worksCount')
 legend.classList.toggle('works',works)
 document.getElementById('floodKey').hidden=s.t>=Facilities.riverWeek||mode==='地形'
 document.getElementById('worksKey').hidden=!works
 count.hidden=!works
 if(works)count.textContent='受损 '+C.filter(c=>level(c)>0).length+' 城　重损 '+C.filter(c=>level(c)>=60).length+' 城'
 const key=s.red.join('')
 if(key!==previous){wash(s);previous=key}
 const args=[x(66),y(60),80*scale,48*scale*1.21]
 ctx.drawImage(base,...args)
 if(military){ctx.globalCompositeOperation='multiply';ctx.drawImage(redwash,...args);ctx.globalCompositeOperation='source-over'}
 if(works){
   ctx.fillStyle='#eee3c33d';ctx.fillRect(0,0,w,h)
   for(const c of C){
     const n=level(c)
     if(!n)continue
     const [a,b]=point(c),r=Math.max(16,Math.min(scale,65))*(.62+n/115)
     const shade=ctx.createRadialGradient(a,b,0,a,b,r)
     shade.addColorStop(0,damageInk(n)+'e0');shade.addColorStop(1,damageInk(n)+'00')
     circle(a,b,r,shade)
   }
 }
 for(let i=70;i<146;i+=5)path([[x(i),0],[x(i),h]],'#674d3230',.8,[4,4])
 for(let i=15;i<60;i+=5)path([[0,y(i)],[w,y(i)]],'#674d3230',.8,[4,4])
 if(mode!=='地形')for(const c of C)for(const k of c.links)if(k<c.id){
 const pts=[point(c),point(C[k])]
 path(pts,'#60442183',1.25,World.dist(c,C[k])<5?[4,3]:[2,5])
 }
 for(const [name,lon,lat] of [['黄　海',123.35,34.9],['东　海',124.3,28.5],['南　海',114.2,19.5],['渤 海',119.8,38.5],['日 本 海',132.5,40.5]]){
 ctx.save();ctx.translate(x(lon),y(lat));ctx.rotate(-.16);ctx.globalAlpha=.72;label(name,0,0,Math.min(24,scale*.54),'#25464d','#cedbb647',400);ctx.restore()
 }
 if(scale>26)for(const [name,lon,lat] of [['陕 西',108.2,35.6],['河 南',113.3,33.4],['山 西',112,38.6],['山 东',118.8,36],['浙 江',120,28.6],['福 建',117.6,26.4],['江 西',115.5,27.7],['湖 北',112.6,31.2],['湖 南',111.8,27.6],['四 川',103,31.7],['广 东',114.4,23.7],['广 西',108.6,24],['云 南',101.1,24.3],['贵 州',106.6,26],['甘 肃',102,37.5],['青 海',96,35],['西 藏',89,32],['新 疆',84,40],['辽 宁',122.6,41.4],['吉 林',127,43],['黑 龙 江',128,47],['河 北',116.5,38],['安 徽',117,32.2],['江 苏',119.7,33.2],['内 蒙 古',113,42.6],['宁 夏',106.6,37.4],['台 湾',121,23.6]]){
 ctx.globalAlpha=.51;label(name,x(lon),y(lat),Math.min(32,scale*.45),'#785735','#edd2ab50');ctx.globalAlpha=1
 }
 hit=[]
 const units=new Map()
 const strengthAt=new Map()
 for(const u of s.units.filter(u=>Game.visible(s,u))){
   const pick=units.get(u.loc)
   if(!pick||u.red&&!pick.red||u.red===pick.red&&u.hidden&&!pick.hidden)units.set(u.loc,u)
   const key=u.loc+'-'+u.red
   strengthAt.set(key,(strengthAt.get(key)||0)+(u.red?u.n:Game.intel(s,u).n))
 }
 const guard=Game.island(s)
 if(guard){
   units.set(guard.loc,guard)
   strengthAt.set(guard.loc+'-false',guard.estimate)
 }
 if(military)for(const {path,ink,dash} of arrows)for(let i=1;i<path.length;i++)arrow(path[i-1],path[i],ink,dash)
 const posts=military&&s.t<4&&scale>=24?['宣化店','随州','盐城','淮阴'].map(name=>World.byName[name]):[]
 const opening=c=>posts.includes(c)
 // 附近驻军的旗面可能遮住据点（如扬州与盐城），在拥挤处给城标留出空间。
 function flagSize(c){
   let size=scale<24?.71:scale<32?.85:1
   for(const p of posts){
     const dx=x(p.x)-x(c.x),dy=y(c.y)-y(p.y)
     if(dx>=-7&&dx<=33*size+7&&dy>10)size=Math.min(size,Math.max(.55,(dy-9)/41))
   }
   return size
 }
 const priority=c=>(c.id===selected?200:0)+(works&&level(c)?25+level(c):0)+(military&&units.has(c.id)?20:0)+(opening(c)?15:0)+(c.major?8:0)+(c.name==='南京'?6:0)
 const visible=C.filter(c=>x(c.x)>-45&&x(c.x)<w+45&&y(c.y)>-25&&y(c.y)<h+50).sort((a,b)=>priority(b)-priority(a))
 const boxes=[],markers=[]
 let riskInView=false
 function intersects(box){return boxes.some(r=>box[0]<r[2]&&box[2]>r[0]&&box[1]<r[3]&&box[3]>r[1])}
 if(scale>=47&&military){
   const a=x(121.6),b=y(39)
   circle(a,b,3.8,'#676760','#faf1d2',1)
   label('旅大 · 苏军驻地',a,b+15,12,'#454640','#f2e7ca')
   boxes.push([a-48,b-5,a+48,b+23])
 }
 for(const c of visible){
 const n=level(c),damaged=works&&n>0
 const [a,b]=point(c),u=military&&units.get(c.id),active=c.id===selected,red=s.red[c.id],big=c.major||u||active||opening(c)||damaged,sz=u?flagSize(c):1
 const f=!!u
 const size=(damaged?14:big?16:13)*(scale<23?.84:1),r=damaged?(n>=60?8:6.5):big?5.5:3.1
 const strength=mode==='兵力'&&u
 const name=Game.label(s,c.name)
 const l=damaged?name+' '+n+'%':strength?(u.red?'':'约')+Game.num(strengthAt.get(c.id+'-'+u.red)):name
 // 数字和小数点比汉字窄。按实际宽度避让，避免把邻近军旗的兵力标注挤掉。
 if(strength||damaged)ctx.font=labelFont(size)
 const half=strength||damaged?Math.ceil(ctx.measureText(l).width/2)+3:l.length*size*.53
 const box=[a-r-2,b-r-2,a+r+2,b+r+2]
 if(!active&&intersects(box)&&!u&&!damaged&&!wet(c)&&scale<95)continue
 boxes.push(box)
 if(wet(c))boxes.push([a-17,b-17,a-2,b-2])
 const warn=Game.warning(s,c)&&military&&(zoom>=1.15||active)&&(Game.major(c)||u&&!u.red)
 if(warn){
   boxes.push([a-19,b-19,a-3,b-4])
   if(a>=0&&a<w&&b>=0&&b<h)riskInView=true
 }
 const opts=[[0,r+11],[half+9,0],[-half-9,0],[0,-r-10]]
 if(strength||damaged)opts.push([-half-6,-r-12],[half+6,r+12],[-half-6,r+12],[half+6,-r-12])
 if(f)boxes.push([a-2,b-41*sz,a+33*sz,b-12*sz])
 const pos=active?[0,21]:opts.find(([dx,dy])=>!intersects([a+dx-half,b+dy-size/2,a+dx+half,b+dy+size/2]))
 const show=pos&&(big||scale>43||!intersects([a-28,b-20,a+28,b-5]))
 if(show)boxes.push([a+pos[0]-half,b+pos[1]-size/2-2,a+pos[0]+half,b+pos[1]+size/2+2])
 const labelBox=show?boxes.at(-1):null
 hit.push({a,b,c,labelBox,f,sz,warn,unit:u?.i,wet:wet(c)})
 markers.unshift(()=>{
 if(active){
 circle(a,b,15,'#ffcc4566','#754516',2.8);circle(a,b,14,null,'#ffdc72',2)
 for(let i=0;i<4;i++){const dx=Math.cos(i*Math.PI/2),dy=Math.sin(i*Math.PI/2);path([[a+dx*12,b+dy*12],[a+dx*21,b+dy*21]],'#8f4e16',2)}
 }
 const color=works?damageInk(n):red?'#9b2518':'#153b61'
 circle(a,b,r,'#f3deb1','#422d21',1)
 circle(a,b,r-1.25,color)
 if(works&&n>=60)path([[a,b-3],[a,b+3]],'#fff4dc',2)
 else if(c.major)circle(a,b,1.6,'#ffe9b6')
 if(f)flag(a,b,u,sz)
 if(military&&s.siege[c.id]){ctx.setLineDash([4,3]);circle(a,b,10,null,'#98241c',2.4);ctx.setLineDash([])}
 if(wet(c))floodMark(a-9,b-9)
 if(warn){
   ctx.save();ctx.translate(a-11,b-11);ctx.lineJoin='round'
   path([[0,-7],[7,6],[-7,6],[0,-7]],'#57351b',2.4)
   ctx.fillStyle='#ffce58';ctx.fill()
   path([[0,-2.8],[0,1.6]],'#482b15',1.8)
   circle(0,3.8,1,'#482b15')
   ctx.restore()
 }
 if(show){
 if(active){ctx.fillStyle='#172839';ctx.strokeStyle='#e2b764';ctx.lineWidth=1.4;ctx.fillRect(a-half-5,b+9,2*half+10,23);ctx.strokeRect(a-half-5,b+9,2*half+10,23)}
 label(l,active?a:a+pos[0],active?b+21:b+pos[1],size,active?'#ffde8a':works?(n>=60?'#8a2416':'#3e2e1a'):red?'#701d16':'#18232b',active?'transparent':'#efdfb9')
 }
 })
 }
 document.getElementById('riskKey').hidden=!riskInView
 markers.forEach(fn=>fn())
 }
 function find(a,b){
   // 城点、图标与地名优先，同一城的旗面有独立的部队入口。
   let dot,nearest=10
   for(const p of hit){
     const d=Math.hypot(p.a-a,p.b-b)
     if(d<nearest){nearest=d;dot=p}
   }
   const tag=dot||hit.find(p=>p.warn&&Math.hypot(p.a-11-a,p.b-11-b)<8||p.wet&&Math.hypot(p.a-9-a,p.b-9-b)<8||
     p.labelBox&&a>=p.labelBox[0]&&b>=p.labelBox[1]&&a<=p.labelBox[2]&&b<=p.labelBox[3])
   if(tag)return {c:tag.c}
   return hit.find(p=>p.f&&a>=p.a-3&&a<=p.a+34*p.sz&&b>p.b-41*p.sz&&b<p.b-12*p.sz)
 }
 canvas.onwheel=e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cy]}
 canvas.onpointermove=e=>{
 if(drag){cx=drag[2]-(e.clientX-drag[0])/scale;cy=drag[3]+(e.clientY-drag[1])/(scale*1.21);keepInView()}
 else{
 const p=find(e.offsetX,e.offsetY);canvas.style.cursor=p?'pointer':'grab'
 const s=getState()
 const u=p?.unit!=null?s.units[p.unit]:null
 const guard=p?.unit===-1?Game.island(s):null
 const intel=u&&!u.red?Game.intel(s,u):null
 canvas.title=p?p.c.prov+' · '+Game.label(s,p.c.name)+'　'+(s.red[p.c.id]?'解放军':'国军')+
   (Game.major(p.c)?' · 大城市':'')+'　破坏度 '+s.damage[p.c.id]+'%'+(Facilities.flood(s.t,p.c.id)?' · 黄泛区':'')+
   (guard?'\n胡琏 · '+guard.name+'　约'+Game.num(guard.estimate):u?'\n'+u.leader+' · '+u.name+'　'+(intel?'约'+Game.num(intel.n)+'　装备 '+intel.eq.join('–')+'　士气 '+intel.mor.join('–'):Game.num(u.n)+'　'+(u.hidden?'已隐蔽':u.signal||'公开')):''):''
 }
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){const p=find(e.offsetX,e.offsetY);if(p){selected=p.c.id;pick(p.c,p.unit);redraw()}}
 drag=null
 }
 base.onload=mask.onload=redraw;base.src='assets/map.webp';mask.src='assets/mask.png'
 new ResizeObserver(resize).observe(canvas)
 return {home,focus,refresh: redraw,arrows(v){arrows=v;redraw()},view:()=>({cx,cy,zoom}),restore(v){cx=v.cx;cy=v.cy;setZoom(v.zoom)},
   select(id,center=false){selected=id;if(center)focus(C[id],Math.max(zoom,1.18));redraw()},zoom(f){setZoom(zoom*f)},mode(v){mode=v;redraw()},all(){cx=106;cy=35;setZoom(Math.min(w/63,h/47)/unit())}}
}
