(()=>{
'use strict'
const $=q=>document.querySelector(q),G=Game,F=Fronts,W=World,C=G.C,D=Designations
const icons={
 rewind:'M3 11a9 9 0 1 1 2.6 7.4 M3 4v7h7 M12 7v5l3 2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2M12 17v.2',
 menu:'M3 5h18M3 12h18M3 19h18',
 gear:'M4 20V4m1 1q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
 city:'M2 21H22 M4 21V10H20V21 M3 10V5H6V7H10V5H14V7H18V5H21V10 M10 21V15H14V21',
 group:'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3 0 7m1 3q5 1 4 7',
 box:'M2 7l10-5 10 5v11l-10 5-10-5z M2 7l10 5 10-5M12 12v11M7 4.5l10 5v4',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',
 layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
 down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19L19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 home:'M2 8V3h5m10 0h5v5M2 16v5h5m10 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 orders:'M3 5h18v15H3z M3 6l9 8 9-8',book:'M5 2h15v20H5q-2 0-2-2V4q0-2 2-2M3 19h17M8 7h8M8 11h6',
 pen:'M4 17L18 3l3 3-14 14-5 1z M14 7l3 3 M12 21h10',
 sign:'M3 11l18-8-7 18-3-7-8-3z M11 14L21 3',pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0q0 4-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 sword:'M3 3l5 1 11 12-3 3L4 8zM13 21l8-8M18 18l4 4M3 21l7-7M3 14l7 7M14 9l5-5 3-1-1 4-4 5',
 shield:'M12 2l9 4q0 13-9 16Q3 19 3 6zM12 7v9',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2'
}
Object.assign(icons,{
 eye:'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hidden:'M3 3l18 18M5 6q-2 2-3 6 8 11 15 5 M9 5Q17 2 22 12l-2 3M10 10a3 3 0 0 0 4 4',
 chart:'M3 3v18h18M7 16l4-5 4 2 6-9M16 4h5v5',
 fast:'M3 5l8 7-8 7V5 M13 5l8 7-8 7V5',
 march:'M3 12h17M14 5l7 7-7 7M7 5l7 7-7 7',
 check:'M4 13l5 5L20 6',
 star:'M12 2l3 6.5 7 .9-5.3 5 1.4 7-6.1-3.5-6.1 3.5 1.4-7-5.3-5 7-.9Z',
 tune:'M3 7h9m4 0h5M3 17h4m4 0h10 M12 4h4v6h-4z M7 14h4v6H7z',
 fire:'M3 19h2m11 0h5 M11 16a5 5 0 1 0-10 0 5 5 0 0 0 10 0M6 16h.1 M4 11l15-8 2 4-11 6 M10 15l9 4'
})
const icon=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
const times=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('')

const modal=$('#modal'),panel=$('#panel'),pop=$('#popup')
$('#crest').innerHTML=`<defs><linearGradient id="ore" x2="0" y2="100%"><stop stop-color="#fff1b1"/><stop offset="1" stop-color="#c88a37"/></linearGradient></defs>
<path fill="url(#ore)" d="M0-23 5-7 22-7 8 3 14 19 0 9-14 19-8 3-22-7-5-7Z"/>
<path fill="#fbe8a8" d="M0-23V0L-5-7M22-7 0 0 8 3M14 19 0 0 0 9M-14 19 0 0-8 3M-22-7 0 0-5-7"/>
${[1,-1].map(side=>`<g transform="scale(${side} 1)" fill="#dfb467"><path fill="none" stroke="#dfb467" stroke-width="1.7" d="M-7 29Q30 24 26-11"/>${times(9,i=>`<path transform="rotate(${-23+i*12})" d="M26 0Q31 0 31-8Q26-5 26 0M26 0Q21-2 21-8Q26-5 26 0"/>`)}</g>`).join('')}`
$('#compass').innerHTML+=times(8,i=>`<g transform="rotate(${45*i}) scale(${i%2?.62:1})"><path d="M0-43L7 0H-7Z" fill="#efe0b3" stroke="currentColor"/><path d="M0-43L7 0H0Z" fill="currentColor"/></g>`)+`<circle r="4" fill="currentColor"/>`
for(const k of ['help','menu','plus','minus','home'])$('[data-a='+k+']').innerHTML=icon(k,22)
$('#hideKey').innerHTML=icon('hidden',14)+'隐蔽'
const prefix='liberation.pla.1.'
const btn=(a,t,id='',cls='',disabled=false)=>`<button data-a="${a}" data-id="${id}" class="${cls}" ${disabled?'disabled':''}>${t}</button>`
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pct=x=>Math.round(x)+'%',num=G.num,date=G.date
const delta=n=>(n>0?'+':'')+n
const withUnit=n=>(n>0?'+':'')+num(n)
const place=(c,v=view())=>G.label(v,c.name)
const names=(ids,v)=>ids.map(id=>place(C[id],v)).join('、')
const cost=p=>G.fee(p)?'−'+G.fee(p):'+12'
const tactical={strike:'sword',siege:'city',move:'march',guard:'shield',raid:'gear',rest:'group',hide:'hidden',infiltrate:'hidden',breakout:'march'}
const location=(u,v=view())=>place(C[u.loc],v)
const policyName=(p,v=view())=>F.policies[p.act][0]+(p.goal!=null?' · '+place(C[p.goal],v):'')
const friendly=(o,v=view())=>G.label(v,G.describe(o))
const chosen=(p,q)=>p.act===q.act&&p.z===q.z&&p.goal===q.goal
function toast(m){
 $('#toast').textContent=m;$('#toast').hidden=false
 clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,3600)
}
function read(k){
 try{const item=localStorage.getItem(prefix+k);return item?JSON.parse(item):null}catch{return null}
}
const loadedDesks=new WeakMap()
function loadGame(data){
 const game=G.restore(data)
 if(Replies.validDesk(game,data.desk))loadedDesks.set(game,data.desk)
 return game
}
const desk=()=>({p:strategic,manual,replies})
function progress(game=s,orders=desk()){
 const data=G.record(game)
 if(orders&&Object.keys(orders.replies).length)data.desk=orders
 return data
}
function save(k,data=progress()){
 try{localStorage.setItem(prefix+k,JSON.stringify(data));return true}
 catch{toast('浏览器无法保存，请在系统菜单导出进度。');return false}
}
function previous(){
 try{const data=read('auto');if(data)return loadGame(data)}catch{ /* 不兼容的旧进度留在原栏位，等下一次签发再保存 */ }
 return G.start()
}
let s=previous(),tab=0,layer='战局',area='全局',timer,historyWeek=null,rosterRed=true
let selected=null,city=null,strategic,manual={},draft,dispatch,writing='',editUnit=null,editAct,editTarget
let replies={},savedDesk='',replyIndex,replyChoices,replyMode
const view=()=>historyWeek==null?s:G.frame(s,historyWeek)
const map=makeMap($('#map'),view,pick)
function reset(){
 historyWeek=null;manual=G.continuing(s);writing='';dispatch=G.brief(s);strategic=dispatch.choices[0]
 replies={};savedDesk=''
 if(loadedDesks.has(s)){
   setDesk(loadedDesks.get(s));loadedDesks.delete(s)
   savedDesk=JSON.stringify(desk())
 }
 if(!s.t&&innerWidth>1150){selected=20;city=s.units[20].loc}
 else{selected=null;city=null}
 map.select(city)
}
function portrait(u){
 if(u.i===-1)return '<div class="portrait hulian" role="img" aria-label="胡琏画像"></div>'
 const pla=W.pla(u.i),local=W.local(u.i),corps=u.i>=W.firstCorps&&!local
 const i=local?u.i-W.firstLocal:pla?u.i-16:corps?u.i-W.firstCorps:u.i
 const cols=corps?2:4,rows=local||corps?2:pla?3:4
 return `<div class="portrait ${pla?'pla':local?'local':corps?'corps':''}" role="img" aria-label="${u.leader}画像" style="background-position:${i%cols*100/(cols-1)}% ${Math.floor(i/cols)*100/(rows-1)}%"></div>`
}
function dialog(title,body,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML=`<div class="dialogHead metal"><h2>${title}</h2><button data-a="close" aria-label="关闭">${icon('close',21)}</button></div><div class="dialogBody">${body}</div>`
 if(!modal.open)modal.showModal()
 $('.dialogBody').scrollTop=0
}
function titleRow(t,extra=''){return `<div class="sectionTitle"><h3>${t}</h3>${extra}</div>`}
function status(u,detail=false){
 const fail=/失败|失效|暴露/.test(u.signal)
 const text=detail&&u.signal?u.signal:u.hidden?'已隐蔽':fail?'已暴露':'公开'
 return `<span class="condition ${u.hidden?'concealed':fail?'exposed':''}">${icon(u.hidden?'hidden':'eye',14)}${text}</span>`
}
function enemyStats(v,u){
 const a=G.intel(v,u)
 return a?`约 ${num(a.n)}　装备 ${a.eq.join('–')}　士气 ${a.mor.join('–')}`:'未探明'
}
function top(){
 const v=view(),phase=F.phase(v.t),past=v!==s
 $('#time').innerHTML=`<b>${date(v.t).replaceAll('.',' . ')}</b><small>${past?'回看 · ':''}第 ${v.t+1} 周　${phase.name}</small>`
 const stats=[['group','我军兵力',num(G.strength(v))],['city','解放城市',G.count(v)+`<em> / ${G.total}</em>`],['box','军需',v.stock],['fire','炮兵 / 协同',Math.round(v.guns)+'<em> / </em>'+Math.round(v.coord)]]
 $('#resources').innerHTML=stats.map(([im,k,x])=>btn('growth',`${icon(im,24)}<span><small>${k}</small><b>${x}</b></span>`)).join('')
 $('nav').innerHTML=[['orders','军委决策'],['group','部队指挥'],['book','战局档案']].map(([im,k],i)=>btn('tab',icon(im,17)+k,i,tab===i?'on':'')).join('')
 $('#now').hidden=!past
 $('#hideKey').hidden=!G.live(v).some(u=>u.hidden)
 $('#ringKey').hidden=!v.siege.some(Boolean)
 $('[data-a=region]').innerHTML=icon('map')+area+'视野'+icon('down',14)
 $('[data-a=layers]').innerHTML=icon('layers')+layer+'图'+icon('down',14)
}
function pick(c,index,center=false){
 selected=index===-1?null:index??null;city=c.id
 pop.hidden=true;map.select(city,center);inspect();drawRoutes()
 if(index===-1)island()
}
function inspect(){
 const v=view(),unit=$('#unit'),c=C[city],u=v.units[selected]
 if(!c){unit.hidden=true;return}
 const us=G.at(v,city).filter(u=>G.visible(v,u))
 const active=u?.n&&u.loc===city&&G.visible(v,u)
 const live=v===s&&!s.end
 const close=`<button data-a="dismiss" class="dismiss" aria-label="收起">${icon('close',17)}</button>`
 if(active){
   unit.innerHTML=`${portrait(u)}<div class="info"><h3>${u.leader} ${u.red?status(u,true):`<span class="condition">${G.intel(v,u).label}</span>`}</h3>
   <div>${u.name} ${btn('city',icon('pin',14)+place(c),city,'inline')}</div>
   <small>${u.red?`${num(u.n)}　士气 ${u.mor}　装备 ${u.eq}　疲劳 ${u.fat}`:enemyStats(v,u)}</small>
   ${u.red&&live?`<small class="orderText">${manual[u.i]?.act==='advance'?friendly(manual[u.i]):manual[u.i]?'主席令':draft.tasks[u.i]?.title||'本周'} · ${friendly(draft.orders[u.i])}　机动 ${G.speed(u)} 段</small>`:''}</div>
   ${btn(u.red&&live?'edit':'officer',u.red&&live?'下令':'详情',u.i,'smallGold')}${close}`
 }else{
   unit.innerHTML=`<div class="info"><h3>${place(c)} <span class="condition">${v.red[city]?'解放区':'国军占领'}${G.major(c)?' · 大城市':''}</span></h3>
    <small>${c.zone} · ${c.prov}　破坏度 ${v.damage[city]}%　围城 ${v.siege[city]}/6</small>
    <div class="locals">${G.island(v)?.loc===city?btn('island','胡琏','','inline'):us.length?us.map(u=>btn('pick',(u.red?'★ ':'')+u.leader,u.i,'inline')).join(''):'无已知机动部队'}</div></div>
    ${btn('details','城情',city,'smallGold')}${close}`
 }
 unit.hidden=false
}
function battleInfo(f){
 const tags=[f.wall?'大城市 ×'+f.cityFactor.toFixed(2):'',f.large?'大兵团 ×'+f.armyFactor.toFixed(2):'',f.across?'跨区江防 ×0.38':'',f.reserve>1?'守备增援 ×'+f.reserve.toFixed(2):'',f.ring?'围城 '+f.ring+'/6':'',f.isolated?'退路已断':''].filter(Boolean)
 return `<div class="estimate ${f.chance<36?'bad':''}"><b>预计攻克 ${place(C[f.id])}　${f.chance}%</b><small>${tags.join('　')||'普通据点'}　若受挫，预计减员约 ${f.loss}%</small></div>`
}
function banner(heading,sub,phase=F.phase(s.t)){
 return `<div class="scene art${phase.art}"><div><small>${sub}</small><h2>${heading}</h2></div></div>`
}
function decision(){
 if(s.end)return endPage()
 const b=dispatch
 const choices=b.choices.some(p=>chosen(p,strategic))?b.choices:[...b.choices.slice(0,2),strategic]
 const last=s.log.at(-1)
 const news=last&&(last.events?.at(-1).title||last.annihilationTitle||last.news[0]||telegrams(s.t-1)[0].title)
 const pending=last?telegrams(s.t-1).filter((w,k)=>w.requests.length&&!replies[k]).length:0
 return `${banner(G.label(s,b.title),`<span>${b.z}</span> ${F.events.some(e=>e.t===s.t)?'战役急电':'前线来电'}`)}
 <div class="dispatch">
 <div class="message">${G.label(s,b.body)}</div>
 ${last?btn(last.events?.length?'bulletin':'report',`<span>上周${last.events?.length?'要报':'战报'}</span><div>${news}</div>${pending?`<small class="replyCount">${pending} 封可批</small>`:''}${icon('right',16)}`,s.t-1,'recap'):''}
 ${titleRow('战略方针',btn('strategy',icon('tune',16)+'自定方针','','link'))}
 <div class="choices">${choices.map((p,i)=>{
   const [label,desc]=F.policies[p.act],on=chosen(p,strategic),no=G.checkStrategy(s,p)
   const start=s.t===0&&p.z==='中原'
   let detail=p.goal!=null?'各部向'+place(C[p.goal])+'靠拢，点名军令优先。':start&&p.act==='disperse'?'中原军区分三路突围，保存主力。':start&&p.act==='mobile'?'李先念部袭扰武汉外围，牵制敌军。':start&&p.act==='hold'?'依托宣化店坚守，争取时间。':desc
   return btn('policy',`<i>${'ABC'[i]}</i><div><b>${label} <em>${p.goal!=null?place(C[p.goal]):p.z}</em></b><small>${no?'军需不足':detail}</small></div><span class="price">${icon('box',14)} ${cost(p)}</span>`,p.act+'|'+p.z+'|'+(p.goal??''),'choice'+(on?' active':''),!!no)
 }).join('')}</div>
 <div class="compose">${btn('write',icon('pen',17)+'亲拟军令','','link')}<small>可分行给多支部队下令</small>${icon('right',15)}</div>
 ${!last?btn('growth',icon('fire',18)+`攻大城战力 ${pct(G.gunsFactor(s)*100)}，对八万以上敌军 ${pct(G.massFactor(s)*100)}，可叠加。`,'','tip'):''}</div>`
}
function foot(){
 const el=$('footer')
 if(historyWeek!=null){el.innerHTML=btn('now','返回当前战局','','primary')+btn('rewind',icon('rewind')+'回到此周',historyWeek,'secondary');return}
 if(s.end){el.innerHTML=btn('growth',icon('chart')+'全局回顾','','secondary')+btn('restart','重新开局','','primary');return}
 const n=Object.keys(manual).length,active=G.live(s).length
 const risks=Object.values(draft.battles).filter(f=>f.chance<30).length
 el.innerHTML=`<div class="review">${btn('overview',icon('orders',16)+`本周部署　${n} / ${active} 部已点名`+icon('right',14),'','link')}
 <span>${risks?`<b>${risks} 处强攻风险高</b>`:n===active?'已逐部下令':'其余按方针行动'}</span></div>
 <div class="submit">${btn('commit',icon('sign',20)+'签发军令 <span>推进一周</span>','','primary')}${btn('auto',icon('fast')+'推演','','secondary')}</div>`
}
function roster(){
 const v=view(),army=G.live(v,rosterRed).filter(u=>G.visible(v,u))
 return `<div class="pad"><div class="tabs">${btn('side','我军 · '+G.live(v).length,1,rosterRed?'active':'')}${btn('side','国军情报 · '+(G.live(v,false).filter(u=>G.visible(v,u)).length+Number(!!v.evac)),0,!rosterRed?'active':'')}</div>
 ${rosterRed?titleRow(s.end?'各部现况':'逐部下令',s.end?'':btn('hideRest','余部隐蔽','','link',army.every(u=>manual[u.i]))+btn('clear','撤销点名','','link',!Object.keys(manual).length)):'<p class="note">我军同地、邻近部队可侦察敌军。隐蔽部队能进一步缩小估算范围。</p>'}
 ${!rosterRed?islandCard(v):''}
 ${army.map(u=>{
   const o=draft?.orders[u.i]
   return `<div class="row roster ${manual[u.i]?'marked':''}">${btn('locate',portrait(u),u.i,'portraitBtn')}
   <div><h4>${btn('officer',u.leader,u.i,'name')} <small>${location(u)}</small> ${u.red?status(u):''}</h4>
   <small>${u.name} ${u.red?' · '+num(u.n):''}</small>
   ${u.red?`<small>${s.end?'士气 '+u.mor+'　装备 '+u.eq:(manual[u.i]?.act==='advance'?friendly(manual[u.i])+' → ':manual[u.i]?'主席令 · ':draft.tasks[u.i]?draft.tasks[u.i].title+' · ':'')+friendly(o)}${u.signal?'　'+u.signal:''}</small>`:`<small>${enemyStats(v,u)}</small>`}</div>
   ${btn(u.red&&!s.end?'edit':'officer',u.red&&!s.end?(manual[u.i]?'改令':'下令'):'详情',u.i,'outline')}</div>`
 }).join('')||(!rosterRed&&v.evac?'':'<p class="note">当前没有已探明的部队。</p>')}</div>`
}

function bars(u){
 return `<div class="meters">${[['士气',u.mor],['装备',u.eq],['疲劳',u.fat]].map(([k,v])=>`<div>${k}　<b>${v}</b><i><em style="width:${v}%"></em></i></div>`).join('')}</div>`
}
function profile(v,u){
 const a=G.intel(v,u)
 return `<div class="row profile">${portrait(u)}<div>
 <h3>${u.leader}　${u.red?num(u.n):'约 '+num(a.n)} ${u.red?status(u,true):''}</h3>
 <div>${u.name} · ${location(u)}</div>
 <small>${u.red?`机动 ${G.speed(u)} 段　${v.red[u.loc]?'解放区':'敌后'}${G.trapped(v,u)?' · 退路中断':''}`:`${a.label}　装备 ${a.eq.join('–')}　士气 ${a.mor.join('–')}`}</small>
 </div></div>${u.red?bars(u):''}`
}
function details(id){
 const v=view(),c=C[id],us=G.at(v,id).filter(u=>G.visible(v,u))
 const nearby=G.live(v).filter(u=>G.paths(v,u).targets.has(id))
 dialog(place(c)+' · '+c.prov,`<div class="summary">${c.zone}　${v.red[id]?'解放区':'国军占领'}　${G.major(c)?'大城市':'普通据点'}${G.hub(c)?' · 补给枢纽':''}
 ${c.prov==='黑龙江'?`<p>黑龙江防务 · ${G.northernGuard(v)?'东北主力仍在关外，国军不主动进攻。':'东北主力已离开关外，国军有小概率出击。'}</p>`:''}
 <p>设施破坏度 ${v.damage[id]}% · ${Facilities.rating(v.damage[id])}${Facilities.flood(v.t,id)?'　黄泛区':''}　围城 ${v.siege[id]}/6</p></div>
 ${titleRow('当地部队')}
 ${G.island(v)?.loc===id?islandCard(v):us.map(u=>btn('officer',portrait(u)+`<div>${u.leader} · ${u.name}<small>${u.red?num(u.n)+'　'+(u.hidden?'已隐蔽':'公开'):enemyStats(v,u)}</small></div>`+icon('right'),u.i,'row item')).join('')||'<p class="note">暂无已知机动部队，仍有地方守备。</p>'}
 ${titleRow('交通线')}<div class="chips">${c.links.map(k=>btn('goto',place(C[k]),k,v.red[k]?'ours':'theirs')).join('')}</div>
 ${nearby.length&&v===s&&!s.end?titleRow('我军可接敌部队')+`<div class="chips">${nearby.map(u=>btn('attack',u.leader+' · '+num(u.n),u.i+'|'+id)).join('')}</div>`:''}`)
}
function officer(id){
 const v=view(),u=v.units[id]
 if(!u||!G.visible(v,u))return
 const hist=D.history(u)
 dialog(u.red?'我军档案':'国军情报',`${profile(v,u)}
 ${!u.red?`<p class="note">${G.intel(v,u).grade===2?'有我军部队在当地或隐蔽抵近，情报较为准确。':'兵力与装备按侦察结果估算，士气仅供参考。'}</p>`:''}
 ${titleRow('部队沿革')}${hist.map(h=>`<div class="line"><small>${date(h.from)}</small><b>${h.name}</b></div>`).join('')}
 <div class="buttons">${btn('locate',icon('pin')+'地图定位',id,'secondary')}${u.red&&v===s&&!s.end?btn('edit','点名下令',id,'primary'):btn('details','查看驻地',u.loc,'primary')}</div>`)
}
const actionHelp={
 strike:'各部同攻一城将自动合击，胜利后进驻该城。',siege:'削弱守军并累积围城进度。每级降低守方战力 11.5%，不续围则每周回落一级。',raid:'袭击外围，夺取军需。袭扰不改变据点归属。',
 move:'通过友军交通线快速转移，已隐蔽部队保持隐蔽。',infiltrate:'向相邻敌占区潜行，不改变城市归属。暴露时可能受到损失。',
 guard:'解除隐蔽并保卫驻地，守备战力提高 54%。',rest:'解除隐蔽，优先获得补充，减轻疲劳，恢复士气和装备。',
 hide:'成功后不参加城防，敌军无法直接锁定本部。未另行下令时继续隐蔽。敌军搜索仍可能使本部暴露。',
 breakout:'中原军区主力、王树声部和皮定均旅分路隐蔽突围，下一周可分别指挥。'
}
function missionNote(u){
 const o=manual[u.i],task=draft.tasks[u.i]
 if(o?.act!=='advance'&&!task?.why)return ''
 return `<div class="summary mission"><b>${u.leader} · ${o?.act==='advance'?friendly(o):task.title}</b><small>本周${friendly(task.o)}　${G.label(s,task.why)}</small></div>`
}
function edit(id,act,target){
 const u=s.units[id]
 if(!u?.n||!u.red||historyWeek!=null||s.end)return
 editUnit=id
 const current=draft.orders[id]
 editAct=act??current.act
 editTarget=act?target:current.target
 const opts=G.options(s,u),allowed=new Set(opts.map(o=>o.act))
 dialog('部队指挥 · '+u.leader,`${profile(s,u)}
 ${missionNote(u)}
 ${titleRow('本周行动',manual[id]?btn('undo',manual[id].act==='advance'?'取消持续令':'撤销点名',id,'link'):'')}
 <div id="actions">${Object.keys(G.actions).filter(k=>allowed.has(k)).map(k=>btn('act',icon(tactical[k],17)+G.actions[k],k)).join('')}</div>
 <div id="target"></div><div id="effects"></div>
 <div class="buttons">${btn('officer','部队档案',id,'secondary')}${btn('assignNext','确定并下令下一部','','secondary')}${btn('assign',icon('check')+'确定军令','','primary')}</div>`,true)
 showAct()
}
function showAct(){
 const u=s.units[editUnit],opts=G.options(s,u).filter(o=>o.act===editAct)
 const targets=opts.filter(o=>o.target!=null)
 if(!targets.some(o=>o.target===editTarget))editTarget=targets[0]?.target
 for(const x of modal.querySelectorAll('[data-a=act]'))x.classList.toggle('active',x.dataset.id===editAct)
 $('#target').innerHTML=targets.length?`<label class="picker">目标据点<select id="chooseCity">${targets.map(o=>{
   const c=C[o.target],us=G.at(s,o.target,false).filter(v=>G.visible(s,v))
   const intel=us.length?' · 约 '+num(G.sum(us,v=>G.intel(s,v).n)):''
   return `<option value="${c.id}" ${c.id===editTarget?'selected':''}>${place(c)} · ${c.prov}${G.major(c)?' · 大城市':''}${intel}</option>`
 }).join('')}</select></label>`:''
 const o=editOrder(),c=C[editTarget],r=G.route(s,u,o)
 let body=''
 if(c){
   body+=`<div class="route">${icon('pin',15)}${editTarget===u.loc?'就地行动':location(u)+' → '+r.map(k=>place(C[k])).join(' → ')}${r.length===2&&G.hit(editAct)?' · 行进接敌，强攻战力 −9%':''}</div>`
   const enemy=G.at(s,c.id,false).filter(v=>G.visible(s,v))
   body+=enemy.map(v=>`<small class="intel">${v.leader}部　${enemyStats(s,v)}</small>`).join('')
   if(!s.red[editTarget]&&!enemy.length)body+='<small>未见机动部队，仍有地方守备。</small>'
   if(editAct==='strike'){
     const b=G.plan(s,strategic,{...manual,[u.i]:o}),f=b.battles[c.id],us=b.groups[c.id]
     if(us.length>1)body+=`<p>合攻 · ${us.map(u=>u.leader).join('、')}，后续梯队发挥 ${pct(f.joint*100)} 战力</p>`
     body+=battleInfo(f)
   }
   if(editAct==='siege')body+=`<p>围城进度 ${s.siege[c.id]}/6　${G.directive(u,strategic)==='siege'?'本周 +2':'本周 +1'}</p>`
   if(editAct==='move'||editAct==='infiltrate')body+=`<p>本次行军疲劳 +${G.travelCost(s,u,o)}</p>`
 }
 if(editAct==='hide'||editAct==='infiltrate'){
   const prob=u.hidden&&editAct==='hide'?'已隐蔽，继续潜伏':'预计隐蔽成功率 '+G.hideChance(s,u,o)+'%'
   body+=`<p class="positive">${icon('hidden',16)} ${prob}</p>`
 }
 if(u.hidden&&!['hide','move','infiltrate','guard','rest'].includes(editAct))body+='<small>此次行动将解除隐蔽。</small>'
 $('#effects').innerHTML=`<p class="note">${actionHelp[editAct]}</p>`+body
}
function editOrder(){return editTarget==null?{act:editAct}:{act:editAct,target:editTarget}}
function assign(next){
 const o=editOrder(),u=s.units[editUnit]
 if(!G.valid(s,u,o)){toast('目标不可达，请重新选择');return}
 manual[u.i]=o
 pick(C[u.loc],u.i)
 render(true)
 const army=G.live(s),i=army.findIndex(v=>v.i===u.i)
 const other=[...army.slice(i+1),...army.slice(0,i)].find(v=>!manual[v.i])
 if(next&&other)edit(other.i)
 else{modal.close();toast(`${u.leader}部 · ${friendly(o)}，已列入本周部署`)}
}
function strategy(){
 const zones=['全军',...G.regions]
 dialog('军委战略方针',`<label class="picker">主攻方向<select id="zone">${zones.map(z=>`<option ${z===strategic.z?'selected':''}>${z}</option>`).join('')}</select></label>
 <label class="picker">重点目标<select id="goal"></select></label>
 <p class="note">重点目标用于运动歼敌、围城打援和集中进攻。未点名的部队会就近集结。其他战区保持机动，炮兵与协同成果全军共享。</p>
 <div class="policies">${Object.entries(F.policies).map(([k,[t,desc,f]])=>btn('strategyPick',`<b>${t}<em>${cost({act:k})} 军需</em></b><small>${desc}</small>`,k,strategic.act===k?'active':'',f>s.stock)).join('')}</div>`,true)
 listGoals()
}
function listGoals(){
 const z=$('#zone').value
 const pool=G.ground.filter(c=>!s.red[c.id]&&(z==='全军'||c.zone===z))
 $('#goal').innerHTML='<option value="">由各部自行选择</option>'+pool.map(c=>`<option value="${c.id}" ${strategic.goal===c.id?'selected':''}>${place(c)} · ${c.zone}</option>`).join('')
}
function writeOrder(){
 dialog('毛主席 · 亲拟军令',`<p class="note">每行一令。可同时给出一项战略方针和多支部队的命令。核对后列入部署，签发时执行。</p>
 <textarea maxlength="1200" id="writing" rows="5" placeholder="中原围城打援&#10;萧劲光歼灭营口国军&#10;林彪在有利局势下主动进攻东北国军">${esc(writing)}</textarea>
 <small>示例　萧劲光歼灭营口国军、林彪择机进攻东北国军。远程进攻和战区命令逐周执行，改令或撤销可终止。</small>
 <div id="parsed" role="status"></div><div class="buttons">${btn('parse','核对军令','','secondary')}${btn('useText','列入部署','','primary',true)}</div>`)
 $('#writing').focus()
}
function parseText(apply){
 writing=$('#writing').value
 try{
   const info=Intent.parse(s,writing,strategic,manual)
   $('#parsed').className='accepted'
   $('#parsed').innerHTML=`<b>${icon('check',16)} 已识别 ${info.messages.length} 条军令</b>`+info.messages.map(m=>`<p>${esc(m)}</p>`).join('')
   $('[data-a=useText]').disabled=false
   if(apply){strategic=info.p;manual=info.manual;writing='';modal.close();render();toast('军令已列入本周部署')}
 }catch(e){$('#parsed').className='';$('#parsed').textContent=e.message;$('[data-a=useText]').disabled=true}
}
function overview(){
 dialog('签发前核对',`<div class="summary">${strategic.z} · ${policyName(strategic)}　点名 ${Object.keys(manual).length} / ${G.live(s).length} 部</div>
 ${G.live(s).map(missionNote).join('')}
 ${Object.values(draft.battles).map(f=>battleInfo(f)).join('')}
 ${G.live(s).map(u=>btn('edit',`<b>${u.leader}</b><span>${location(u)}</span><strong>${friendly(draft.orders[u.i])}</strong><small>${manual[u.i]?.act==='advance'?'持续':manual[u.i]?'点名':draft.tasks[u.i]?.title||'方针'}</small>${icon('right',14)}`,u.i,'line order')).join('')}
 <div class="buttons">${btn('close','继续调整','','secondary')}${btn('commit',icon('sign')+'签发军令','','primary')}</div>`)
}

function numbers(v){
 const cap=G.capacity(v)
 return `<div class="metrics">${[['我军兵力',num(G.strength(v))],['解放城市',G.count(v)],['每周动员',num(cap.men)],['军需收入','+'+cap.stock]].map(([k,x])=>`<div><small>${k}</small><b>${x}</b></div>`).join('')}</div>`
}
function growth(){
 const v=view(),values=[...s.log.map(a=>a.frame),s]
 const curve=(fn,max,color)=>{
   const x=i=>30+480*i/Math.max(1,s.t),y=k=>148-122*k/max
   const line=values.map((z,i)=>x(i)+','+y(fn(z))).join(' ')
   return `<polyline points="${line}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="${x(v.t)}" cy="${y(fn(v))}" r="4.3" fill="${color}"/>`
 }
 const max=Math.ceil(Math.max(...values.map(z=>G.strength(z)))/500)*500
 dialog('我军发展 · '+date(v.t),`${numbers(v)}
 <div class="chartHead"><b>我军兵力（万）</b><span>解放城市（座）</span></div>
 <svg id="chart" viewBox="0 0 550 178" role="img" aria-label="战争进程中的兵力与解放城市数量">
 ${times(5,i=>`<path d="M30 ${148-i*30.5}h480" stroke="#baac914d" stroke-dasharray="4 2"/>
 <text x="24" y="${152-i*30.5}" text-anchor="end">${+(i*max/40).toFixed(1)}</text><text x="516" y="${152-i*30.5}">${Math.round(i*G.total/4)}</text>`)}
 ${F.stages.filter(p=>p.from<=s.t).map(p=>`<path d="M${30+480*p.from/Math.max(1,s.t)} 25v123" stroke="#a5916c" stroke-dasharray="3 4"/>`).join('')}
 ${curve(z=>G.count(z),G.total,'#42665d')}${curve(z=>G.strength(z),max,'#a32a20')}
 <text x="27" y="168">1946.06</text>${s.t>24?`<text x="511" y="168" text-anchor="end">${date(s.t)}</text>`:''}</svg>
 ${titleRow('攻坚与协同')}
 <div class="line"><b>炮兵建设 ${v.guns.toFixed(1)}</b><span>大城市进攻战力 ×${G.gunsFactor(v).toFixed(2)}</span></div>
 <div class="line"><b>兵团协同 ${v.coord.toFixed(1)}</b><span>对抗大兵团战力 ×${G.massFactor(v).toFixed(2)}</span></div>
 <p class="note">敌军机动部队同地合计八万人即为大兵团。两项修正叠加，合攻时后续梯队另发挥 ${pct(G.jointFactor(v)*100)} 战力。整训、缴获与实战逐步缩小差距。</p>
 ${titleRow('战役目标')}
 ${F.milestones.map(m=>`<div class="line goals"><b>${m.title}</b><span>${m.goals.map(c=>`<i class="${v.red[c.id]?'achieved':''}">${v.red[c.id]?'✓ ':''}${place(c,v)}</i>`).join(' ')}</span></div>`).join('')}`,true)
}

// 回看时将名册、战果及海运记录截到选中的周界。
function islandCard(v){
 const guard=G.island(v)
 if(!guard)return ''
 return btn('island',`${portrait(guard)}<div><b>胡琏 · 台北</b><small>${guard.name}　${s.end?num(guard.n):'约 '+num(guard.estimate)}</small></div>${icon('right',15)}`,'','row item')
}
function island(){
 const v=view(),guard=G.island(v)
 if(!guard)return
 const ships=s.log.slice(0,v.t).flatMap((a,t)=>{
   const m=a.ship
   if(!m)return []
   return [btn('report',`<span>${date(t+1)}</span><b>${a.frame.units[m.i].leader}部</b><span>经${C[m.port].name}${s.end?' · '+num(m.n):''}</span>${icon('right',14)}`,t,'line')]
 })
 dialog('国军情报 · 赴台人员',`<div class="row profile">${portrait(guard)}<div><h3>胡琏　${s.end?num(guard.n):'约 '+num(guard.estimate)}</h3>
 <div>${guard.name} · 台北</div><small>${date(v.t)}　已查知 ${ships.length} 批海运</small></div></div>
 <p class="note">海运人员从大陆部队中扣除，在台北另编。岛上守军不参加大陆作战，也不计入胜利条件。</p>
 ${btn('goto',icon('pin',16)+'定位台北',guard.loc,'outline')}
 ${titleRow('转运记录')} ${ships.reverse().join('')}`)
}
function ledger(){
 const v=view()
 const notices=s.log.slice(0,v.t).flatMap((a,t)=>(a.fates||[]).map(r=>{
   const u=a.frame.units[r.i]
   return btn('report',`${portrait(u)}<div><b>${u.leader}　${place(C[r.loc],a.frame)}</b><small>${date(t+1)} · ${u.name}</small></div>${officerStatus(r)}${icon('right',14)}`,t,'row item')
 }))
 dialog('国军动向 · '+date(v.t),`${islandCard(v)}
 ${titleRow('各部主官去向',btn('victoryLog','歼灭战报','','link'))}
 <p class="note">已通报 ${notices.length} 部。点选一行查看当周战报。脱逃后去向未经证实的，记为去向未明。${s.classicWeeks?'旧版周报未登记的去向不作推定。':''}</p>
 ${notices.reverse().join('')||'<div class="summary">截至本周，尚无主官去向通报。</div>'}`)
}
function timeline(){
 const v=view(),log=s.log.slice(0,v.t)
 const rows=F.dates.map(([name,day,type])=>{
   const id=G.N[name]?.id
   const t=type==='pass'?log.findIndex(G.contact):log.findIndex(a=>a[type||'taken'].includes(id))
   const label=type==='pass'?'东北主力入关':name+(type==='lost'?'失守':name==='延安'?'收复':'')
   return btn('report',`<b>${label}</b><span>${day}</span><strong>${t<0?'—':date(t+1)}</strong>${t<0?'<i></i>':icon('right',14)}`,t,'line chron',t<0)
 }).join('')
 dialog('战役对照 · '+date(v.t),`<div class="line chron chronHead"><b>战役节点</b><span>参考日期</span><strong>本局周末</strong><i></i></div>${rows}
 <p class="note">按首次易手的结算日记录，入关以林彪或萧劲光部首次在关内接战为准。横线表示尚无记录。点日期可查原战报。参考日期沿用《剿匪风云》战役年表。</p>`,true)
}
// 战时不透露远方兵力。终局才开放共用刻度的双方曲线。
function compare(first=s.t-1){
 if(!s.end)return
 const values=[...s.log.map(a=>a.frame),s].map(v=>[G.strength(v),G.strength(v,false)])
 const lead=values.findIndex(([r,b])=>r>b)
 const max=Math.ceil(Math.max(...values.flat())/500)*500
 const x=t=>35+485*t/Math.max(1,s.t),y=n=>169-148*n/max
 const lines=['#a32a20','#234f77'].map((col,j)=>`<polyline points="${values.map((p,t)=>x(t)+','+y(p[j])).join(' ')}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')
 const ticks=[0,52,104,156,208].filter(t=>t===0||t+Math.max(28,s.t*.17)<s.t)
 dialog('双方兵力走势',`<div class="line"><b id="forceDate"></b><small>大陆机动部队 · 万人</small></div>
 <div class="forceStats"><b id="redSize" class="ours"></b><b id="blueSize" class="theirs"></b></div>
 <svg id="chart" viewBox="0 0 550 196" role="img" aria-label="红线为解放军，蓝线为国军，单位万人">
 ${times(5,i=>`<path d="M35 ${y(max*i/4)}h485" stroke="#bea8858c" stroke-dasharray="4 2"/><text x="29" y="${y(max*i/4)+4}" text-anchor="end">${max*i/40}</text>`)}
 ${ticks.map(t=>`<text x="${x(t)}" y="188" text-anchor="${t?'middle':'start'}">${date(t).slice(0,7)}</text>`).join('')}
 <text x="520" y="188" text-anchor="end">${date(s.t).slice(0,7)}</text>
 ${lines}<g id="forceCursor"><path d="M0 13v158" stroke="#654423" stroke-dasharray="3 3"/>
 <circle r="4.3" fill="#a32a20" stroke="#fff"/><circle r="4.3" fill="#234f77" stroke="#fff"/></g></svg>
 <input id="forceSlider" type="range" min="0" max="${s.t}" value="${view().t}" aria-label="双方兵力统计周次">
 <p class="note">${lead>=0?'我军兵力于 '+date(lead)+' 首次超过国军。':'截至战局结束，我军兵力未超过国军。'}拖动滑条查看每周结算后的实数，赴台人员另计。</p>
 ${victoryLink(s.t-1,first)}
 <div class="buttons">${lead>=0?btn('lead','首次反超',lead,'secondary'):''}${btn('forceMap','本周地图','','secondary')}${btn('forceReport','当周战报','','primary')}</div>`,true)
 const slider=$('#forceSlider')
 function show(t){
   slider.value=t
   $('#forceDate').textContent=date(t)+(t?'　已结算 '+t+' 周':'　开局')
   $('#redSize').textContent='解放军　'+num(values[t][0])
   $('#blueSize').textContent='国军　'+num(values[t][1])
   $('#forceCursor').setAttribute('transform','translate('+x(t)+' 0)')
   $('#forceCursor circle:first-of-type').setAttribute('cy',y(values[t][0]))
   $('#forceCursor circle:last-of-type').setAttribute('cy',y(values[t][1]))
   $('[data-a=forceReport]').disabled=!t
   $('[data-a=forceMap]').textContent=t?'周末地图':'开局地图'
 }
 slider.oninput=()=>show(+slider.value)
 if(lead>=0)$('[data-a=lead]').onclick=()=>show(lead)
 $('[data-a=forceReport]').onclick=()=>report(+slider.value-1)
 $('[data-a=forceMap]').onclick=()=>preview(+slider.value)
 show(view().t)
}

const postbag=new WeakMap()
function telegrams(t){
 const a=s.log[t]
 if(!postbag.has(a))postbag.set(a,Reports.week(a,G.frame(s,t+1),s.log[t-1]))
 return postbag.get(a)
}
function setDesk(d){
 strategic=d.p;manual=d.manual;replies=d.replies
}
const canReply=t=>t===s.t-1&&historyWeek==null&&!s.end
function replyLink(t,w,k){
 const active=canReply(t)
 const signed=s.log[t+1]?.replies?.[k]
 const entry=active?replies[k]:null
 if(signed||entry)return `<div class="annotation">
   <div><b>主席批复</b><small>第 ${t+2} 周 · ${signed?'已签发':'待签发'}</small></div>
   <div class="redInk">${esc(signed||entry.comment)}</div>
   ${entry?`<div>${btn('retractReply','撤回批复',k,'link')}${btn('overview','核对并签发'+icon('right',14),'','link')}</div>`:''}</div>`
 if(!active)return ''
 const label=w.requests.length?'主席批复':'就此下令'
 const quick={rest:'休整',aid:'增援',guard:'坚守',siege:'围城',hide:'隐蔽',move:'转移',guns:'炮兵',supply:'支前',strike:'进攻'}
 return `<div class="answerRow">
   <small>${w.requests.map(a=>quick[a]).join(' · ')||'可亲拟军令'}</small>
   ${btn('reply',icon('pen',15)+label,k,'replyBtn')}</div>`
}
function openReply(k){
 if(!canReply(s.t-1)||replies[k])return
 const w=telegrams(s.t-1)[k]
 if(!w)return
 replyIndex=k
 replyChoices=Replies.choices(s,w,manual)
 const first=replyChoices.find(m=>!m.reason)
 dialog('毛主席 · 批复军令',`<div class="received">
   <small>第 ${s.t} 周来电　${esc(w.from)}</small><h3>${esc(w.title)}</h3>
   <div>${esc(w.body)}</div></div>
   ${titleRow('批复意见',`<small>第 ${s.t+1} 周部署</small>`)}
   <div class="chips replyActions">${replyChoices.map(m=>btn('replyMode',m.label,m.key)).join('')}</div>
   <div id="replyOptions"></div><div id="replyPreview" aria-live="polite"></div>
   <div class="buttons">${btn('backReport','返回战报',k,'secondary')}${btn('issueReply','批复并下令','','primary')}</div>`,true)
 showReplyMode(first.key)
}
function showReplyMode(key){
 replyMode=replyChoices.find(m=>m.key===key)
 for(const el of modal.querySelectorAll('[data-a=replyMode]'))el.setAttribute('aria-pressed',el.dataset.id===key)
 const select=['aid','relieve','move'].includes(key)
 $('#replyOptions').innerHTML=key==='custom'?`<textarea id="replyText" maxlength="600" placeholder="每行一令&#10;林彪休整&#10;萧劲光增援吉林" aria-label="亲拟批复军令"></textarea>`:
   select&&replyMode.plans.length?`<label class="picker">${key==='move'?'调动':'援军'}<select id="replyPlan">
   ${replyMode.plans.map((o,i)=>`<option value="${i}">${esc(o.label)}</option>`).join('')}</select></label>`:''
 $('[data-a=issueReply]').textContent=key==='defer'?'批复暂缓':'批复并下令'
 previewReply()
}
function previewReply(){
 const submit=$('[data-a=issueReply]'),box=$('#replyPreview')
 submit.disabled=true
 try{
   if(replyMode.reason)throw Error(replyMode.reason)
   const proposal=replyMode.key==='custom'?Replies.custom(s,$('#replyText').value,strategic):replyMode.plans[Number($('#replyPlan')?.value||0)]
   const next=Replies.issue(s,desk(),replyIndex,proposal)
   const b=G.plan(s,next.p,next.manual),lines=[],warnings=[]
   if(proposal.p){
     lines.push(proposal.p.z+' · '+policyName(proposal.p,s)+'　'+cost(proposal.p)+' 军需')
     if(!chosen(strategic,proposal.p))warnings.push('全军方针将由「'+strategic.z+' · '+policyName(strategic,s)+'」改为「'+proposal.p.z+' · '+policyName(proposal.p,s)+'」。')
   }
   for(const [i,o] of Object.entries(proposal.orders)){
     const u=s.units[i],action=b.orders[i],old=manual[i]
     let info=u.leader+'部 · '+location(u,s)+'　'+friendly(o,s)
     if(o.act==='advance')info+='，本周'+friendly(action,s)
     if(action.act==='strike')info+='　预计胜算 '+b.battles[action.target].chance+'%'
     if(action.act==='rest')info+='　疲劳 '+u.fat+' → '+Math.max(0,u.fat-(G.directive(u,next.p)==='train'?53:38))+'（接敌前）'
     if(action.act==='hide')info+=u.hidden?'　保持隐蔽':'　预计隐蔽 '+G.hideChance(s,u,action)+'%'
     if(old&&!Replies.equal(o,old))warnings.push('将替换'+u.leader+'部原令「'+friendly(old,s)+'」'+(old.act==='advance'?'，停止原持续令。':'。'))
     if(u.hidden&&!['hide','move','infiltrate'].includes(action.act))warnings.push(u.leader+'部执行本令将解除隐蔽。')
     lines.push(info)
   }
   box.innerHTML=`<div class="annotation"><div class="redInk">${esc(proposal.comment)}</div></div>
     ${lines.map(l=>`<div class="replyLine">${esc(l)}</div>`).join('')}
     ${proposal.hint?`<small>${esc(proposal.hint)}</small>`:''}
     ${warnings.map(l=>`<div class="replyWarning">${esc(l)}</div>`).join('')}
     <small>${lines.length?'列入本周部署，随全军签发执行。可在签发前撤回。':'保留当前方针和部队军令。'}</small>`
   submit.disabled=false
   return next
 }catch(e){box.innerHTML=`<div class="replyWarning">${esc(e.message)}</div>`}
}
function issueReply(){
 if(!canReply(s.t-1)||replies[replyIndex])return
 const next=previewReply()
 if(!next)return
 setDesk(next);render(true);report(s.t-1,replyIndex)
}
function retractReply(k){
 if(!canReply(s.t-1)||!replies[k])return
 setDesk(Replies.withdraw(s,desk(),k));render(true);report(s.t-1,k)
}
function wireSheet(t){
 const wires=telegrams(t),v=s.log[t].frame
 const body=(w,k)=>`<div class="wireBody">${esc(w.body)}</div>
   <div class="wireSign">${w.id==null?'':btn('wireMap',icon('pin',14)+place(C[w.id],v),t+'|'+w.id,'wireMap')}
   <b>${esc(w.from)}</b></div>${replyLink(t,w,k)}`
 const tag=w=>`<span class="wireTag${w.kind==='急电'?' urgent':''}">${w.kind}</span>`
 return `<section class="wires" aria-label="军委收电">
   <div class="wireHead">${tag(wires[0])}<h3>中央军委收电</h3><small>第 ${String(t+1).padStart(3,'0')} 期 · 本局拟电</small></div>
   ${body(wires[0],0)}
   ${wires.slice(1).map((w,j)=>`<details class="wire" data-wire="${j+1}"><summary>${tag(w)}<strong>${esc(w.title)}</strong>
     ${canReply(t)?`<small>${replies[j+1]?'已批复':w.requests.length?'可批复':''}</small>`:''}${icon('down',15)}</summary>${body(w,j+1)}</details>`).join('')}
 </section>`
}
function officerStatus(r){
 const escaped=r.fate==='逃跑'
 return `<span class="fateTag${escaped?' escaped':''}">${escaped?'脱逃<small>去向未明</small>':esc(r.fate)}</span>`
}
function victoryLink(t,first=t){
 if(first<t&&s.log.slice(first,t).some(a=>a.annihilations)){
   const sites=s.log.slice(first,t+1).flatMap(a=>a.annihilations||[])
   return btn('victoryLog',`${icon('star',18)}<div><b>本次推演 · 歼灭战 ${sites.length} 场</b><small>共歼敌约 ${num(G.sum(sites,b=>b.n))}人，查看各战主官去向</small></div>${icon('right',15)}`,first,'recap victoryLink')
 }
 const a=s.log[t]
 if(!a?.annihilations)return ''
 return btn('report',`${icon('star',18)}<div><b>${a.annihilationTitle}</b><small>查看歼灭战报与敌军主官去向</small></div>${icon('right',15)}`,t,'recap victoryLink')
}
function victoryLog(first=0){
 const v=view(),rows=s.log.slice(first,v.t).flatMap((a,j)=>
   (a.annihilations||[]).map(b=>({a,b,t:first+j}))).reverse()
 const total=G.sum(rows,x=>x.b.n),parts=G.sum(rows,x=>x.b.officers.length)
 dialog('歼灭战报 · '+date(v.t),`
   <div class="summary"><b>共 ${rows.length} 战　歼敌 ${parts} 部　约 ${num(total)}人</b>
   <small>按当周成建制被歼的敌军统计。和平改编另记于国军动向。</small></div>
   ${rows.map(({a,b,t})=>btn('report',`<div><b>${place(C[b.id],a.frame)}歼灭战</b>　${date(t+1)}
     <small>${Reports.fateNotice(a,b)}</small></div><b class="ours">${num(b.n)}</b>${icon('right',14)}`,a.annihilations.length>1?t+'|'+b.id:t,'item')).join('')||'<p class="note">截至本周，尚无成建制歼敌的战报。</p>'}
   <div class="buttons">${btn('ledger','国军动向','','secondary')}${btn('close','阅毕','','primary')}</div>`,true)
}
function victorySheet(t){
 const a=s.log[t],v=a.frame
 if(!a.annihilations)return ''
 const sections=a.annihilations.map(b=>{
   const soldiers=b.n-b.disarmed
   return `<section class="victory" data-site="${b.id}">
     <div class="victoryHeading"><b>${place(C[b.id],v)}前线</b>
       ${btn('wireMap',icon('pin',14)+'周末地图',t+'|'+b.id,'wireMap')}</div>
     <div class="victoryText">${Reports.actionReport(a,b)}</div>
     <div class="tally"><div>歼敌合计<b>${num(b.n)}人</b></div>
       <div>交战减员<b>${num(soldiers)}人</b></div>
       <div>放下武器<b>${num(b.disarmed)}人</b></div></div>
     <div class="fateHeader"><strong>敌军主官去向</strong><small>本局战果 · ${b.officers.length} 部</small></div>
     ${b.officers.map(r=>{
       const u=v.units[r.i]
       return `<div class="row officerRow">${portrait(u)}<div><b>${u.leader}</b><small>${u.name} · 约 ${num(r.n)}人</small></div>${officerStatus(r)}</div>`
     }).join('')}
   </section>`
 }).join('')
 return sections+`<div class="victoryNav">${btn('victoryLog','历次歼灭战','','link')}${btn('seeWires',canReply(t)?'查看来电并批复':'查看当周来电','','link')}</div>`
}
function archive(){
 const v=view()
 return `<div class="pad">${titleRow('战局回看',btn('growth',icon('chart')+'实力变化','','link'))}
 <div class="summary"><div class="line"><b>${date(v.t)}</b><small>${v===s?'当前战局':'第 '+(v.t+1)+' 周初'}</small></div>
 <input id="slider" type="range" min="0" max="${s.t}" value="${v.t}" aria-label="战局回看周次" ${!s.t?'disabled':''}>
 <div class="buttons mini">${btn('preview','第一周',0,'',!v.t)}${btn('preview','上一周',v.t-1,'',!v.t)}${btn('preview','下一周',v.t+1,'',v===s)}${btn('now','当前','','',v===s)}</div></div>
 ${numbers(v)}
 <div class="buttons mini">${btn('eventLog','重大事件')}${btn('timeline','战役对照')}${btn('ledger','国军动向')}${s.end?btn('compare','双方兵力'):''}</div>
 ${titleRow('历周战报',btn('victoryLog','歼灭战报','','link')+btn('milestones','大事记','','link'))}
 ${s.log.length?s.log.map((a,t)=>btn('report',`<div><b>第 ${t+1} 周 · ${a.events?.at(-1).title||a.annihilationTitle?.split(' · ')[0]||telegrams(t)[0].title}</b><small>${date(t+1)}　${policyName(a.p,a.frame)}　${a.annihilations?'★ 歼敌 '+num(G.sum(a.annihilations,b=>b.n)):a.news.length?'★ 要报':''}</small></div><b class="${a.taken.length<a.lost.length?'neg':'positive'}">${delta(a.taken.length-a.lost.length)} 城</b>${icon('right',15)}`,t,'item')).reverse().join(''):'<p class="note">签发第一道军令后，周报和周初地图会保存在这里。</p>'}</div>`
}
function report(t,focus,siteId){
 const a=s.log[t],v=a.frame,end=G.frame(s,t+1)
 const units=G.live(v)
 const heading=a.annihilations?(a.annihilations.length===1?place(C[a.annihilations[0].id],v)+'歼灭战':'多地歼灭战'):telegrams(t)[0].title
 dialog(`第 ${t+1} 周 · ${a.annihilations?'歼灭战报':'战报'}`,`${banner(heading,date(t)+' — '+date(t+1),F.phase(t))}
 <div class="report">
 ${victorySheet(t)}
 ${a.annihilations?titleRow(telegrams(t)[0].title):''}
 ${wireSheet(t)}
 ${a.replies?titleRow('本周签发的批复')+Object.values(a.replies).map(text=>`<p class="redInk">${esc(text)}</p>`).join(''):''}
 ${a.events?.length?btn('bulletin',icon('star',18)+`<span>${a.events.map(e=>e.title).reverse().join(' · ')}</span>`+icon('right',14),t,'recap bulletinLink'):''}
 ${a.news.filter(n=>n!==a.annihilationTitle&&!a.events?.some(e=>e.title===n)).map(n=>`<div class="headline">${n}</div>`).join('')}
 ${titleRow(a.p.z+' · '+policyName(a.p,v),`<small>点名 ${Object.keys(a.manual).length} 部</small>`)}
 <div class="summary">
 <div>解放　${names(a.taken,v)||'无'}　</div><div>失守　${names(a.lost,v)||'无'}</div>
 <div>我军 ${num(G.strength(v))} → ${num(G.strength(end))}　军需 ${v.stock} → ${end.stock}</div>
 <small>动员 ${num(a.recruits)}　收编 ${num(a.integrated)}　我军减员 ${num(a.loss)}</small>
 <small>军需收入 ${a.income}　缴获 ${a.loot}　支出 ${a.spent}　库存上限 180</small>
 <small>炮兵 ${v.guns.toFixed(1)} → ${end.guns.toFixed(1)}　协同 ${v.coord.toFixed(1)} → ${end.coord.toFixed(1)}</small></div>
 ${a.signals.length?titleRow('隐蔽回报')+a.signals.map(([i,msg])=>`<p>${v.units[i].leader}部 · ${msg}</p>`).join(''):''}
 ${titleRow('接战记录')}
 ${a.battles.map(r=>{
   const text=r.red?r.peaceful?'和平解放':r.win?'攻克':'强攻未克':r.win?'守住':'失守'
   const site=a.annihilations?.find(b=>b.id===r.id)
   const moved=Reports.retreats(a,end,r.id)
   const peaceful=(a.fates||[]).filter(f=>f.loc===r.id&&f.fate==='和平改编')
   const officers=peaceful.length?peaceful.map(f=>v.units[f.i].leader).join('、')+'接受和平改编。':moved.length?moved.join('，')+'。':''
   const detail=r.peaceful?'守军接受改编'+(r.theirs?'　交接约 '+num(r.theirs)+'人':''):
     '战前胜算 '+r.chance+'%　'+(r.red||r.defenders.length?'我军减员 '+num(r.ours):'地方部队守备')+
     (site?'　成建制歼敌约 '+num(site.n)+'人':r.theirs?'　敌机动部队约损失 '+num(r.theirs):'')
   return `<div class="combat"><b class="${r.win?'positive':'neg'}">${text} · ${place(C[r.id],v)}</b>　${r.who.map(i=>v.units[i].leader).join('、')}${r.red?'部':'部来攻'}
   <small>${r.wall?'大城市　':''}${r.large?'大兵团　':''}${detail}</small>${officers?'<small class="theirs">'+officers+'</small>':''}</div>`}).join('')||'<p class="note">本周无城市攻防战。</p>'}
 ${a.levies?.length?`<p>侦察获悉国军在 ${a.levies.length} 处补入新兵，${s.end?'共 '+num(G.sum(a.levies,x=>x.n))+'人。':'尚未完成训练。'}</p>`:''}
 ${a.lines.map(m=>`<p>${G.label(v,m)}</p>`).join('')}
 ${a.works?`<p>本周设施新增受损 ${a.works.damaged.length} 城，修复中 ${a.works.repaired} 城。</p>`:''}
 <details><summary>各部行动与实有兵力</summary>${units.map(u=>`<div class="line"><b>${u.leader}</b><span>${a.manual[u.i]?'★ ':''}${friendly(a.orders[u.i],v)}</span><small>${num(u.n)} → ${num(end.units[u.i].n)}</small></div>`).join('')}</details>
 <div class="buttons">${btn('preview','周初地图',t,'secondary')}${btn('preview','周末地图',t+1,'secondary')}${btn('rewind',icon('rewind',15)+'回到周初',t,'primary')}</div>
 </div>`,true)
 if(siteId!=null)modal.querySelector('[data-site="'+siteId+'"]')?.scrollIntoView({block:'start'})
 if(focus===0&&a.annihilations)modal.querySelector('.wires').scrollIntoView({block:'start'})
 if(focus>0){
   const row=modal.querySelector('[data-wire="'+focus+'"]')
   row.open=true;row.scrollIntoView({block:'nearest'})
 }
}

function gate(){
 // 用对称的矢量线条画出号外的城楼和礼旗，离线也能显示。
 const tower=`<g fill="#7e1d18" stroke="#ffcf77" stroke-width="1.55">
 <path d="M149 107V74h302v33M164 73V43h272v30"/>
 ${times(13,i=>`<path d="M${171+i*21.5} 46v28" stroke-width="3"/>`)}
 ${times(17,i=>`<path d="M${157+i*17.9} 77v28" stroke-width="3"/>`)}
 <path fill="#cb6b29" d="M133 26Q147 39 186 18H414Q453 39 467 26Q457 42 423 46H177Q143 42 133 26ZM116 61Q135 70 170 54H430Q465 70 484 61Q469 77 431 78H169Q131 77 116 61Z"/>
 <path d="M142 39Q153 46 184 36H416Q447 46 458 39M128 71Q150 77 173 69H427Q450 77 472 71M187 18l-6-8m232 8 6-8"/>
 <path fill="#a92a1b" d="M0 125h75l7-21h436l7 21h75v36H0Z"/>
 <path d="M80 99h440m-443 4h446M0 120h77m446 0h77"/>
 ${times(5,i=>`<path fill="#4a1715" d="M${167+i*60} 160v-17q0-12 13-12t13 12v17Z"/>`)}
 <path fill="#ffdb8d" d="M0 156h600v4H0Z"/>
 </g>`
 const flags=times(5,i=>`<g transform="translate(${15+i*19} ${117-i*5})"><path d="M0 4v-44" stroke="#ffda89" stroke-width="1.4"/><path d="M1-39q12-9 24-5l-3 15q-11-3-21 4Z" fill="#ec3b23" stroke="#f6ad55"/></g>`)
 return `<svg class="gate" aria-hidden="true" viewBox="0 0 600 160"><g fill="#ffda7d" opacity=".12">${times(24,i=>`<path transform="rotate(${i*8} 300 152)" d="M300 152L-70 142V117Z"/>`)}</g>${flags}<g transform="translate(600)scale(-1 1)">${flags}</g>${tower}</svg>`
}
const moment=a=>a.events?.find(e=>e.id==='founding'||e.id==='waiting')
const newsLink=(a,t,msg)=>{
 const e=a.events?.find(x=>x.title===msg)
 return btn(e?'bulletin':'report',`<b>${e?'◆ ':''}${msg}</b><small>${e?.date||date(t+1)}</small>`,t,'line')
}
function eventLog(){
 const v=view()
 const rows=s.log.slice(0,v.t).flatMap((a,t)=>(a.events||[]).map(e=>
   btn('bulletin',`<div><small>${e.date}　${e.after?'史实后记':e.from}</small><b>${e.title}</b></div>${icon('right',16)}`,t,'item bulletinLink'+(e.id==='founding'?' special':''))))
 dialog('重大事件 · '+date(v.t),rows.reverse().join('')||'<p class="note">解放北平、南京等城市和筹建新中国的重大事件，将依本局进度逐一记入。</p>')
}
function bulletin(t,first=t){
 const a=s.log[t]
 if(!a?.events?.length)return
 const v=G.frame(s,t+1),main=moment(a)||a.events.at(-1),found=main.id==='founding'
 const heading=main.after?'史实后记':main.from
 const notes=e=>`<p>${e.body}</p>${e.delayed?`<small>参考日期 ${e.day}，本局随战况顺延。</small>`:''}`
 const more=a.events.filter(e=>e!==main)
 const another=a.news.filter(m=>m!==a.annihilationTitle&&!a.events.some(e=>e.title===m))
 dialog(found?'中央军委 · 建国号外':'中央军委 · 重大事件',`
 <div class="edition ${found?'inauguration':''}">
 <div class="dateline">${heading}　◆　${main.date}</div><h2>${main.title}</h2>${found?gate():''}</div>
 <div class="dispatchText">${notes(main)}</div>
 <div class="summary editionStats"><b>第 ${t+1} 周</b><span>解放 ${G.count(v)} 城</span><span>我军 ${num(G.strength(v))}人</span></div>
 ${found&&!v.end?`<p class="note">毛主席，军委仍在接收前线战报。大陆战局尚有 ${G.total-G.count(v)} 座据点，下一周可继续指挥。</p>`:''}
 ${more.map(e=>`<div class="dispatchText related"><b>${e.date}　${e.title}</b>${notes(e)}</div>`).join('')}
 ${victoryLink(t,first)}
 ${another.length?`<p class="note">${another.join('　·　')}</p>`:''}
 ${a.signals.map(([i,m])=>`<div class="line"><b>${a.frame.units[i].leader}部</b><span>${m}</span></div>`).join('')}
 <div class="buttons">${btn('report','当周战报',t,'secondary')}${btn('preview','周末地图',t+1,'secondary')}${s.end&&t+1===s.t?btn('compare','终局回顾','','primary'):btn('close','阅毕','','primary')}</div>`,true)
}

function milestones(){
 const news=s.log.slice(0,view().t).flatMap((a,t)=>a.news.map(n=>newsLink(a,t,n)))
 dialog('战局大事记',news.reverse().join('')||'<p class="note">战役目标、阶段变化和兵力突破会记录在这里。</p>')
}
function endPage(){
 return banner(s.end,date(s.t))+
 `<div class="pad">${numbers(s)}<p class="message">历经 ${s.t} 周，我军从开局的 72.1 万人发展到 ${num(G.strength(s))}人，共解放 ${G.count(s)} 座城市。</p>
 <div class="buttons">${btn('compare',icon('chart')+'双方兵力走势','','primary')}${btn('report','最后一周战报',s.t-1,'secondary')}</div>
 ${titleRow('推演回顾')}
 <div class="buttons">${btn('eventLog','重大事件','','secondary')}${btn('timeline','战役对照','','secondary')}${btn('ledger','国军动向','','secondary')}</div>
 <div class="buttons">${btn('tab','历周地图与战报',2,'secondary')}${btn('milestones','战局大事记','','secondary')}</div></div>`
}
function render(keep=false){
 const scroll=panel.scrollTop
 draft=s.end?null:G.plan(s,strategic,manual)
 // 从其他入口改令后，不再把已被替换的批复记成签发过的命令。
 for(const [k,e] of Object.entries(replies))if(!Replies.matches(e,strategic,manual))delete replies[k]
 const current=Object.keys(replies).length?JSON.stringify(desk()):''
 if(current!==savedDesk&&save('auto'))savedDesk=current
 top()
 panel.innerHTML=[decision,roster,archive][tab]()
 panel.scrollTop=keep?scroll:0
 foot()
 inspect()
 drawRoutes()
}
function drawRoutes(){
 const arrows=[]
 if(view()===s&&draft){
   for(const u of G.live(s)){
     const o=draft.orders[u.i]
     if(o.target!=null&&(manual[u.i]||u.i===selected)){
       const path=[u.loc,...G.route(s,u,o)]
       arrows.push({path,ink:G.hit(o.act)?'#9c2818':'#315744',dash:!manual[u.i]})
     }
   }
 }
 map.arrows(arrows)
}
function preview(t,slide=false){
 if(t<0||t>s.t)return
 modal.close();tab=2;selected=city=null;historyWeek=t===s.t?null:t
 map.select(null)
 if(!slide){render();return}
 top();foot();inspect();map.arrows([])
 const slider=$('#slider')
 const box=document.createElement('div')
 box.innerHTML=archive()
 $('#panel .summary .line').innerHTML=box.querySelector('.summary .line').innerHTML
 $('#panel .mini').innerHTML=box.querySelector('.mini').innerHTML
 $('#panel .metrics').innerHTML=box.querySelector('.metrics').innerHTML
 slider.value=t
}

function newState(game){
 s=game;tab=0;map.home();area='全局';modal.close();reset();render()
}
function run(n){
 if(s.end||historyWeek!=null)return
 clearTimeout(timer);$('#toast').hidden=true
 modal.close()
 const first=s.t
 const signed=Object.fromEntries(Object.entries(replies).map(([k,e])=>[k,e.comment]))
 let a=G.step(s,strategic,manual,signed)
 while(s.t<first+n&&!s.end&&s.t!==G.limit&&!moment(a))a=G.step(s)
 const saved=save('auto',G.record(s))
 tab=0;reset();render()
 if(!saved)return
 if(moment(a)||n===1&&a.events?.length&&!s.end&&s.t!==G.limit){bulletin(s.t-1,first);return}
 if(n===1&&a.annihilations&&s.t!==G.limit){report(s.t-1);return}
 if(s.end){compare(first);return}
 if(s.t===G.limit){
   dialog('一九四九年岁末总结',`${banner('岁末战局',date(s.t))}${numbers(s)}
   ${victoryLink(s.t-1,first)}
   <p class="note">战局依照实际作战结果保留。尚有 ${G.total-G.count(s)} 座大陆据点，可以继续指挥。</p>
   <div class="buttons">${btn('growth','查看发展曲线','','secondary')}${btn('close','继续指挥','','primary')}</div>`)
 }else if(n>1){
   const start=s.log[first].frame
   dialog('连续推演 · '+(s.t-first)+' 周',`${numbers(s)}<p class="note">${date(first)} 至 ${date(s.t)}　兵力 ${withUnit(G.strength(s)-G.strength(start))}，解放城市净变化 ${delta(G.count(s)-G.count(start))}。</p>
   ${s.log.slice(first).flatMap((a,j)=>a.news.map(msg=>newsLink(a,first+j,msg))).join('')}
   <div class="buttons">${btn('tab','查看档案',2,'secondary')}${btn('close','继续指挥','','primary')}</div>`)
 }else if(a.signals.length){
   const lines=a.signals.map(([i,m])=>s.units[i].leader+' · '+m)
   if(a.signals.some(([i])=>a.manual[i])||a.signals.length>3){
     dialog('军委 · 隐蔽回报',lines.map(l=>`<div class="line"><b>${l}</b></div>`).join('')+`<div class="buttons">${btn('report','查看周报',s.t-1,'secondary')}${btn('close','收到','','primary')}</div>`)
   }else toast(lines.join('　'))
 }else toast(a.news[0]||`第 ${s.t} 周结算　解放 ${a.taken.length} 城　失守 ${a.lost.length} 城　补入 ${num(a.recruits+a.integrated)}人`)
}
function menu(){
 const entries=['auto','1','2','3','backup']
 dialog('系统菜单 · 存档',`<p class="note">进度保存在当前浏览器。系统每周自动保存。若有待签发的战报批复，存档同时保留本周部署。</p>
 ${entries.map((k,i)=>{
   const data=read(k),n=data?.turns?.length
   return `<div class="slot"><div><b>${['自动存档','手动存档 一','手动存档 二','手动存档 三','回档前备份'][i]}</b><small>${n!=null?date(n)+' · 已推演 '+n+' 周':'空'}</small></div>
   ${i>0&&i<4?btn('save','保存',k,'outline'):''}${btn('load',i===4?'切换':'读取',k,'outline',n==null)}</div>`
 }).join('')}
 <div class="buttons">${btn('export','导出进度','','secondary')}${btn('import','导入进度','','secondary')}${btn('restart','重新开局','','primary')}</div>
 <input type="file" id="file" accept=".json" hidden>`)
}
function ask(title,body,act,id='',ok='确认'){
 dialog(title,`<p class="note">${body}</p><div class="buttons">${btn('close','取消','','secondary')}${btn(act,ok,id,'primary')}</div>`)
}
function replace(game,backup=true){
 if(backup&&!save('backup'))return
 if(!save('auto',progress(game,loadedDesks.get(game)||null)))return
 newState(game)
}
function help(){
 dialog('中央军委 · 作战手册',`<div class="manual">
 <h3>毛主席，请下达本周军令</h3>
 <p>从 1946 年 6 月 29 日起，每次签发推进七天。目标是解放地图上全部 ${G.total} 座大陆据点。台湾五个节点不参加大陆作战，撤台部队另在台北登记。1949 年末总结一次，未完成仍可继续。主力全部损失则结束。</p>
 <h3>战略方针与逐部指挥</h3>
 <p>军委每周预选一项方案，也可自定战区和方针。点击地图军旗或「部队指挥」下令，每部每周一令，全部都可以点名。点名优先，其余依照方针行动。点击底部「本周部署」检查战役分工、合攻与胜算。未指定目标时，军委根据战况组织各路兵力，依次考虑东北、平津、渡江和西南。可点名部队或指定重点城市提前行动。</p>
 <p>「亲拟军令」支持分行书写，例如「东北围城打援」「林彪进攻长春」「粟裕转移淮阴」「李先念隐蔽」。手写识别在本机完成。连周推演首周采用当前草案，后续方针由军委选择。</p>
 <p>“歼灭”“围歼”“消灭”“攻占”等按进攻处理，战果取决于交战结果。“肖劲光”和“萧劲光”均可识别。写「萧劲光歼灭营口国军」，本周够得着就进攻，较远时按沿途战况分周推进。</p>
 <p>写「林彪在有利局势下主动进攻东北国军」，本部在东北选择战机。预计胜算至少 ${G.favorable}%，士气至少 50、疲劳低于 45、军需至少 8 时进攻。条件不足时先集结、坚守或整训。战区、远程和择机进攻是持续令。部队指挥中可随时取消或改令。</p>
 <h3>从运动战到攻坚战</h3>
 <p>大城市考验炮兵，敌军同一据点机动兵力达到八万时考验兵团协同。两种折损可以叠加，合攻另受协同影响。有援路的要地在战役初期常有守备增援。开局可袭扰、围城、发展炮兵，待部队壮大再合攻。每级围城削弱守方 11.5%，不续围每周消退一级。</p>
 <p>攻城每处另耗 2 点军需，围城每部 1 点。军需低于 8 点，进攻战力降低 19%。城市和枢纽越多，每周补充越多。攻克据点可以缴获装备，歼敌后可接收部分兵员。点页首资源查看成长与战役目标。</p>
 <h3>机动、隐蔽与侦察</h3>
 <p>国军每周机动一段。我军可走两段友军交通线，八万人及以下且疲劳低于 45 时可走三段。先经一处友军据点接敌会降低 9% 强攻战力。同程优先绕过破坏度达到 60% 的地区。我军走重损道路不再增加额外疲劳，国军机动可能受阻。断路、隐蔽或身在敌后时可潜行。</p>
 <p>主动隐蔽成功后我军保持潜伏，敌军无法直接锁定本部，也不参加城防。潜伏部队主动强攻获得 22% 突袭优势，然后解除隐蔽。暴露、隐蔽成功或失败均有回报。敌军搜索可能使隐蔽失效。</p>
 <p>我军附近能估测敌军兵力、装备和士气。隐蔽抵近时估算更准。点城名查看所有已知驻军。点地图左上角切换战局、兵力、破坏度与地形图。</p>
 <h3>黑龙江防务</h3><p>林彪部、萧劲光部只要有一部仍在东北、通辽、赤峰或海拉尔，国军就不会主动进攻黑龙江五城。隐蔽或离开哈尔滨不影响这一判断。两部都离开关外后，国军仍优先选择其他目标，对黑龙江的出击概率降为通常的四分之一。</p>
 <h3>建国与重大事件</h3><p>从「战局档案」打开「重大事件」查阅专报。定都后地图改称北京，手令兼认北京、北平。1949 年 10 月 1 日结算时，若我军尚未占据首都，开国大典顺延。建国后可继续作战。</p>
 <h3>国军战损与补充</h3><p>士气和装备严重不足的国军会失去主动进攻能力，即使守住据点也可能溃散。后期国军可就近征补，新兵初期只发挥三分之一战力。沿海转运会减少敌军在大陆的兵力。</p>
 <h3>战报批复</h3><p>在最新战报中展开来电，点「主席批复」。可派可达部队驰援、安排原部轮休，或点「另拟军令」逐行下令。「暂缓所请」保留原部署。多封电报可分别批复，核对无误后随全军一起签发。</p>
 <p>签发前可在原电下撤回批复，恢复该批复替换的军令。直接改令会取消与新令冲突的批复标记。历周战报只供查阅。</p>
 <h3>歼灭战报</h3><p>有番号的敌军被成建制歼灭时，军委按地点通报交战减员、放下武器的人数和各部主官去向。点「战局档案 → 歼灭战报」逐场查阅。和平改编另记，率余部撤走的主官可查当周接战记录。</p>
 <h3>战局档案</h3><p>点「上周战报」或「历周战报」阅读军委收电。点标题展开其余来电，点地名查看当周末的地图。电文根据本局推演拟写，人物、战果及前线细节仅供游戏体验。</p>
 <p>拖动滑条回看每周初的地图。「战役对照」比较参考日期和本局战报。「国军动向」记录主官去向与赴台人员。终局开放双方兵力曲线，可定位我军首次超过国军的周次。快速回档前会保存当前进度，可在系统菜单切回。兵力和各项概率均为兵棋设定。</p>
 </div>`,true)
}
const centers={东北:'四平',华北:'石家庄',中原:'信阳',华东:'南京',西北:'兰州',华南:'广州',西南:'贵阳',台湾:'台中'}
function popup(name){
 if(!pop.hidden&&pop.dataset.menu===name){pop.hidden=true;return}
 pop.dataset.menu=name
 const regions=name==='region'
 pop.innerHTML=(regions?['全局','全国',...W.zones]:['战局','兵力','破坏度','地形']).map(n=>btn(regions?'regionPick':'layerPick',n+(regions?'':'图'),n,(regions?area:layer)===n?'on':'')).join('')
 pop.hidden=false
}
function showUnit(id,center=true){
 const u=view().units[id]
 modal.close()
 pick(C[u.loc],u.i,center)
 if(center)area=G.region(u)
 render(true)
}
function resetPolicy(p){
 strategic=p;modal.close();render(true)
}
function act(a,k){
 const i=+k
 switch(a){
   case 'close':modal.close();break
   case 'dismiss':selected=city=null;map.select(null);render(true);break
   case 'plus':map.zoom(1.3);break
   case 'minus':map.zoom(.77);break
   case 'home':area='全局';map.home();top();break
   case 'region':case 'layers':popup(a);break
   case 'regionPick':
     area=k
     if(k==='全局')map.home()
     else if(k==='全国')map.all()
     else map.focus(G.N[centers[k]],k==='西北'?1.04:1.75)
     top();break
   case 'layerPick':layer=k;map.mode(k);top();break
   case 'tab':
     modal.close()
     if(i!==2&&historyWeek!=null){selected=city=null;map.select(null);historyWeek=null}
     tab=i;render();break
   case 'policy':{
     const [act,z,goal]=k.split('|');resetPolicy({act,z,...(goal?{goal:+goal}:{})});break
   }
   case 'strategy':strategy();break
   case 'strategyPick':{
     const goal=$('#goal').value
     if(goal&&['mobile','siege','assault'].includes(k))resetPolicy({act:k,z:C[+goal].zone,goal:+goal})
     else resetPolicy({act:k,z:$('#zone').value})
     break
   }
   case 'side':rosterRed=!!i;render();break
   case 'city':pick(C[i],null);break
   case 'goto':modal.close();pick(C[i],null,true);render(true);break
   case 'pick':showUnit(i,false);break
   case 'locate':showUnit(i);break
   case 'details':details(i);break
   case 'officer':officer(i);break
   case 'edit':edit(i);break
   case 'attack':{const [who,id]=k.split('|').map(Number);edit(who,'strike',id);break}
   case 'act':editAct=k;showAct();break
   case 'assign':case 'assignNext':assign(a==='assignNext');break
   case 'undo':delete manual[i];modal.close();render(true);break
   case 'hideRest':
     for(const u of G.live(s))manual[u.i]??={act:'hide'}
     render(true);break
   case 'clear':manual={};render(true);break
   case 'write':writeOrder();break
   case 'parse':case 'useText':parseText(a==='useText');break
   case 'overview':overview();break
   case 'commit':run(1);break
   case 'auto':
     dialog('连续推演',`<p class="note">第一周执行当前军令，以后每周采用军委预选方针。持续令保留至达成目标或取消。遇到建国号外、典礼暂缓、岁末总结或终局时停止。每周均可回看、回档。</p>
     <div class="buttons">${[4,12,52].map(n=>btn('run','推进 '+n+' 周',n,'secondary')).join('')}</div>`);break
   case 'run':run(i);break
   case 'growth':growth();break
   case 'compare':compare();break
   case 'timeline':timeline();break
   case 'ledger':ledger();break
   case 'victoryLog':victoryLog(i);break
   case 'seeWires':modal.querySelector('.wires').scrollIntoView({block:'start'});break
   case 'island':island();break
   case 'report':{
     const [t,id]=k.split('|').map(Number)
     report(t,undefined,id);break
   }
   case 'reply':openReply(i);break
   case 'replyMode':showReplyMode(k);break
   case 'backReport':report(s.t-1,i);break
   case 'issueReply':issueReply();break
   case 'retractReply':retractReply(i);break
   case 'wireMap':{
     const [t,id]=k.split('|').map(Number)
     area=C[id].zone;preview(t+1);pick(C[id],null,true);break
   }
   case 'milestones':milestones();break
   case 'eventLog':eventLog();break
   case 'bulletin':bulletin(i);break
   case 'preview':preview(i);break
   case 'now':preview(s.t);break
   case 'rewind':ask('回到第 '+(i+1)+' 周初','回到 '+date(i)+' 下令前。现在的进度会替换上一次回档前备份。','doRewind',i,'确认回档');break
   case 'doRewind':replace(G.restore(G.record(s,i)));break
   case 'help':help();break
   case 'menu':menu();break
   case 'save':if(read(k))ask('覆盖存档','此栏已有进度，保存后将被替换。','doSave',k);else if(save(k))menu();break
   case 'doSave':if(save(k))menu();break
   case 'load':ask('读取进度','将载入此栏上次签发后的战局，替换自动存档和本周草案。','doLoad',k);break
   case 'doLoad':
     try{replace(loadGame(read(k)),k==='backup')}catch{toast('存档无法读取，当前进度已保留')}break
   case 'restart':ask('重新开局','回到 1946 年 6 月 29 日，当前进度会写入回档前备份，手动存档保留。','new');break
   case 'new':replace(G.start());break
   case 'export':{
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([JSON.stringify(progress())],{type:'application/json'}))
     a.download='解放全中国-'+date(s.t)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break
   }
   case 'import':$('#file').click();break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]')
 if(!b&&e.target.closest('.compose'))return writeOrder()
 if(!e.target.closest('#nav'))pop.hidden=true
 if(b&&!b.disabled)act(b.dataset.a,b.dataset.id||'')
})
document.addEventListener('input',e=>{
 if(e.target.id==='replyText')previewReply()
 if(e.target.id==='slider')preview(+e.target.value,true)
 if(e.target.id==='writing'){
   writing=e.target.value;$('#parsed').textContent='';$('[data-a=useText]').disabled=true
 }
})
document.addEventListener('change',async e=>{
 if(e.target.id==='replyPlan')previewReply()
 if(e.target.id==='zone')listGoals()
 if(e.target.id==='chooseCity'){editTarget=+e.target.value;showAct()}
 if(e.target.id==='file'&&e.target.files[0]){
   try{
     const file=e.target.files[0]
     if(file.size>3000000)throw Error()
     const data=JSON.parse(await file.text())
     if(data.turns.length>2000)throw Error()
     const imported=loadGame(data)
     ask('导入进度','将回到 '+date(imported.t)+'。当前进度会写入回档前备份。','importReady')
     $('[data-a=importReady]').onclick=()=>replace(imported)
   }catch{toast('无法识别这份进度，当前战局未更改')}
 }
})
modal.addEventListener('click',e=>{
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')pop.hidden=true})
reset();render()

})()
