// 先拟定全军动作，再以同一份周初部署结算合攻。随机状态只在签发时前进。
const Game=((W,F,D,Infra,R)=>{
 const T=typeof module!='undefined'?require('./theater'):Theater
 const L=typeof module!='undefined'?require('./latewar'):LateWar
 const H=typeof module!='undefined'?require('./chronicle'):Chronicle
 const {C,N,regions,clamp,sum,ground,live,count,strength,exits,at,fee,major,hub,power,garrison,
   directive,pressure,plan,trapped,conceal,routes,odds,num}=R
 const random=s=>((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296)
 const roll=(s,p)=>random(s)*100<p
 const snapshot=({log,...state})=>structuredClone(state)
 const frame=(s,t)=>t===s.t?s:s.log[t]?.frame
 function lose(u,n){
   const taken=Math.min(u.n,Math.max(0,Math.round(n)))
   if(u.raw)u.raw=Math.round(u.raw*(u.n-taken)/u.n)
   u.n-=taken
   if(!u.n){u.hidden=false;u.signal=''}
   return taken
 }
 function seekSafety(s,u){
   let choices=exits(s,u.loc,u.red)
   if(T.modern(s)&&T.columns(u)&&!T.easternReady(s)&&T.outside(C[u.loc])){
     const rear=choices.filter(id=>T.outside(C[id]))
     if(rear.length)choices=rear
   }
   const value=id=>exits(s,id,u.red).length+Number(major(C[id]))*.6-at(s,id,u.red).length*.25-
     (T.modern(s)&&u.red?Infra.aversion(s,id):0)
   return choices.sort((i,j)=>value(j)-value(i))[0]
 }
 function opening(s,u,a){
   // 主力及两支分队从同一支部队实数中分出，分别进入敌后，保持独立指挥。
   const north=Math.round(u.n*.51),south=Math.round(u.n*.36),east=u.n-north-south
   for(const [i,n,place] of [[u.i,north,'信阳'],[26,south,'随州'],[27,east,'六安']]){
     const v=s.units[i]
     Object.assign(v,{n,base:n,loc:N[place].id,hidden:true,fat:35,signal:'突围后隐蔽成功'})
     lose(v,n*(.06+random(s)*.08))
     a.signals.push([i,v.signal])
   }
   a.lines.push('中原军区分路突围。李先念部转至信阳，王树声部进入随州，皮定均旅向六安转移。三部均可单独指挥。')
 }
 function signal(a,u,hidden,text){
   u.hidden=hidden;u.signal=text
   const prior=a.signals.find(([i])=>i===u.i)
   if(prior)prior[1]+='，随后'+text
   else a.signals.push([u.i,text])
 }
 function receive(s,a){
   for(const plan of [...W.corps,...W.guards]){
     if(plan.from!==s.t+1)continue
     if(T.modern(s)&&!live(s,false).length)continue
     const c=plan.sites.find(c=>!s.red[c.id]&&(!T.modern(s)||exits(s,c.id,false).length))
     if(!c)continue
     const u=s.units[plan.i]
     Object.assign(u,{loc:c.id,n:u.base,name:D.at(u.i,s.t+1)})
     if(T.modern(s))(a.arrivals??=[]).push(u.i)
     if(R.visible(s,u))a.lines.push('侦察获悉，敌'+u.leader+'部在'+c.name+'集结。')
   }
 }
 function redOrders(s,b,a,works){
   const {orders,p,battles,groups}=b
   const worn=new Set(),covered=new Set()
   const army=live(s)
   for(const u of army){
     const o=orders[u.i],act=o.act,id=o.target
     u.signal=''
     u.stay=act==='hide'&&(!!b.manual[u.i]||!!u.stay)
     if(act==='breakout'){opening(s,u,a);continue}
     if(u.hidden&&!['hide','move','infiltrate'].includes(act))signal(a,u,false,'奉命'+R.actions[act]+'，解除隐蔽')
     if(act==='hide'){
       if(!u.hidden){
         const ok=roll(s,hideChance(a.frame,a.frame.units[u.i],o))
         signal(a,u,ok,ok?'隐蔽成功':'隐蔽失败，行踪暴露')
       }else{u.signal='保持隐蔽'}
       u.fat=clamp(u.fat-10)
     }else if(act==='move'||act==='infiltrate'){
       const path=R.route(a.frame,a.frame.units[u.i],o)
       const fatigue=travelCost(a.frame,a.frame.units[u.i],o)
       u.loc=id;u.fat=clamp(u.fat+fatigue)
       if(act==='infiltrate'){
         const ok=roll(s,hideChance(a.frame,a.frame.units[u.i],o))
         signal(a,u,ok,ok?'潜行后隐蔽成功':'潜行暴露')
         if(!ok){lose(u,Math.floor(u.n*.04));u.mor=clamp(u.mor-4)}
       }
       if(path.length>1)a.lines.push(u.leader+'部经'+path.map(k=>C[k].name).join('、')+'行军，疲劳增加 '+fatigue+'。')
     }else if(act==='rest'){
       const focused=directive(u,p)==='train'
       u.fat=clamp(u.fat-(focused?53:38));u.mor=clamp(u.mor+(focused?9:5))
       u.eq=Math.max(u.eq,Math.min(62+Math.floor(s.guns*.3),u.eq+(focused?5:1)))
     }else if(act==='guard'){
       u.fat=clamp(u.fat-17);u.mor=clamp(u.mor+1)
     }else if(act==='siege'||act==='raid'){
       const c=C[id],defenders=at(s,id,false),ring=act==='siege'
       u.fat=clamp(u.fat+(ring?22:14))
       const strong=defenders.some(v=>power(v)>power(u)*1.5)
       if(ring){
         const more=directive(u,p)==='siege'?2:1
         s.siege[id]=clamp(s.siege[id]+more,0,6);covered.add(id)
         a.spent++;a.drill+=.08;works.battle(id,3)
         for(const v of defenders){
           const n=lose(v,Math.floor(Math.min(v.n*.018,u.n*.016)))
           a.enemyLoss+=n;v.mor=clamp(v.mor-2)
         }
         if(strong&&u.n>6)lose(u,1)
         a.lines.push(u.leader+'部围困'+c.name+'，围城进度 '+s.siege[id]+'/6。')
       }else{
         const success=roll(s,(strong?52:78)+(a.frame.units[u.i].hidden?17:0))
         if(success){
           const loot=1+Math.floor(random(s)*3)
           const raid={i:u.i,id,loot,loss:0}
           ;(a.raids??=[]).push(raid)
           a.loot+=loot;u.eq=clamp(u.eq+1);a.art+=.04
           const v=defenders[0]
           if(v){
             a.enemyLoss+=lose(v,Math.min(Math.floor(u.n*.04),Math.ceil(v.n*.03)))
             if(!v.n)raid.destroyed=v.i
           }
           a.lines.push(u.leader+'部袭扰'+c.name+'，缴获 '+loot+' 点军需。')
         }else{
           const n=lose(u,Math.ceil(u.n*.019))
           ;(a.raids??=[]).push({i:u.i,id,loot:0,loss:n})
           a.lines.push(u.leader+'部在'+c.name+'袭扰受挫，损失 '+num(n)+'人。')
         }
         works.battle(id,2)
       }
     }
   }
   // 守军先撤到城市外围，全部交火结算后才选退路，避免同一部在一轮内被反复计算。
   const retreat=[]
   for(const [k,units] of Object.entries(groups)){
     const id=+k,f=battles[id],c=C[id],vs=at(s,id,false)
     const peaceful=f.isolated&&f.ring>=4&&s.coord>=65&&roll(s,65)
     const win=peaceful||roll(s,f.chance)
     let ours=0,theirs=0
     const size=sum(units,u=>u.n)
     for(const u of units){
       const ratio=win?.018+Math.min(.045,f.defend/(size+1)*.025):f.loss/100
       const n=peaceful?0:lose(u,Math.min(u.n-Number(win),u.n*ratio*(.8+random(s)*.4)))
       ours+=n
       u.fat=clamp(u.fat+(peaceful?10:win?32:48)+(directive(u,p)==='assault'?10:0))
       u.mor=clamp(u.mor+(win?5:-9));u.eq=clamp(u.eq+(win?2:-2))
       if(win)u.loc=id
     }
     for(const v of vs){
       const scatter=!win&&L.broken(v)
       const n=lose(v,peaceful?v.n:win?v.n*(.23+random(s)*.18):scatter?L.scatter(v):Math.min(size*.035/Math.max(1,vs.length),v.n*.045))
       if(scatter){
         ;(a.scattered??=[]).push(v.i)
         a.lines.push('敌'+v.leader+'部勉强守住'+c.name+'，'+(n?'多人失散。':'残部失去战力。'))
       }
       theirs+=n;v.mor=clamp(v.mor+(win?-19:2));v.fat=clamp(v.fat+26)
       if(win&&v.n)retreat.push(v)
       worn.add(v.i)
     }
     if(win){
       s.red[id]=true;a.taken.push(id);s.siege[id]=0
       a.loot+=major(c)?6:2
       a.art+=hub(c)?2.4:major(c)?1.2:.17
       a.drill+=f.large?1.4:units.length>1?.8:.12
       a.integrated+=Math.floor(theirs*(peaceful?.6:.18))
     }else{s.siege[id]=Math.min(6,s.siege[id]+1);covered.add(id);a.drill+=.1}
     a.enemyLoss+=theirs
     a.spent+=2
     works.battle(id,peaceful?0:major(c)?22:11)
     a.battles.push({red:true,id,who:units.map(u=>u.i),win,peaceful,chance:f.chance,ours,theirs,wall:f.wall,large:f.large})
   }
   for(const v of retreat){
     const back=seekSafety(s,v)
     if(back!=null)v.loc=back
     else{
       const lost=lose(v,v.n);a.enemyLoss+=lost;a.integrated+=Math.floor(lost*.34)
       if(T.modern(s))(a.disarmed??={})[v.i]=lost
       else a.lines.push('敌'+v.leader+'部退路被截断，余部 '+num(lost)+'人放下武器。')
     }
   }
   for(const c of ground){
     const id=c.id
     if(!covered.has(id)&&s.siege[id])s.siege[id]--
   }
   return {worn}
 }
 function travelCost(s,u,o){
   if(!['move','infiltrate'].includes(o.act))return 0
   const path=R.route(s,u,o)
   const extra=T.modern(s)?0:Math.floor(Math.max(s.damage[u.loc],...path.map(id=>s.damage[id]))/10)
   return path.length*6+extra+(o.act==='infiltrate'?8:0)
 }
 function hideChance(s,u,o){
   if(o.act==='hide')return u.hidden?100:conceal(s,u)
   return conceal(s,{...u,fat:clamp(u.fat+travelCost(s,u,o))},o.target)
 }

 function opposing(s,b,a,works,{worn}){
   const attacked=new Set()
   const early=s.t<35,mid=s.t<52
   // 我军行动结束后再判断。国军所有部队共用本轮态势，避免因先后次序放开目标。
   const risk=T.northRisk(s)
   const eligible=c=>c.prov!=='黑龙江'||risk>0
   const priorityCost=c=>c.prov==='黑龙江'&&risk<1?48:0
   if(risk!==1&&T.northernGuard(a.frame)!==T.northernGuard(s))a.lines.push(risk?
     '东北主力已全部离开关外，国军可能小规模进攻黑龙江。':'东北主力返回关外，国军停止主动进攻黑龙江。')
   function blocked(v,id){
     const risk=T.modern(s)?Infra.motionRisk(a.frame,v.loc,id):0
     if(!risk||!roll(s,risk))return false
     if(R.visible(s,v))a.lines.push('敌'+v.leader+'部向'+C[id].name+'机动，因道路重损受阻。')
     return true
   }
   // 行军只沿蓝方交通线逐段进行。敌军决策只看得到公开的据点和未隐蔽部队。
   for(const v of live(s,false)){
     if(worn.has(v.i))continue
     v.fat=clamp(v.fat-13)
     if(!trapped(s,v)&&s.t<105&&v.n<v.base&&roll(s,38)){
       v.n++
       if(T.modern(s))(a.replacements??={})[v.i]=1
     }
     if(L.broken(v))continue
     if(W.local(v.i)||v.fat>38||pressure(s,v.loc)>=3)continue
     const near=exits(s,v.loc).filter(id=>eligible(C[id])&&!attacked.has(id)&&!a.taken.includes(id))
     if(!near.length){
       if(!exits(s,v.loc).length&&roll(s,early?26:mid?18:s.t<112?8:4)){
         const path=routes(s,v,false,(c,d)=>eligible(c)?-d*5+(c.red?2:0)+(c.zone===R.region(v)?1:0)-priorityCost(c):-Infinity)
         if(path?.first!=null&&(!hub(C[v.loc])||at(s,v.loc,false).length>1||roll(s,25))&&!blocked(v,path.first))v.loc=path.first
       }
       continue
     }
     const score=id=>{
       const c=C[id],priority=mid&&!early&&['西北','华东'].includes(c.zone)
       return (major(c)?20:0)+(c.red?15:0)+(priority?35:0)-priorityCost(c)-sum(at(s,id,true).filter(u=>!u.hidden),power)*.33
     }
     const opening=!s.t&&v.leader==='黄维'&&near.includes(N.宣化店.id)
     const id=opening?N.宣化店.id:near.sort((x,y)=>score(y)-score(x))[0],c=C[id]
     const vs=at(s,id,true).filter(u=>!u.hidden)
     const focus=['西北','华东'].includes(c.zone)
     // 西北主力前期多守关中，重点进攻阶段才向陕北集中。战果仍由双方兵力决定。
     const shaanbei=T.modern(s)&&id===N.延安.id
     const rate=shaanbei&&s.t<46?(early?.35:s.t<37?9:47):
       T.modern(s)&&mid?(early?22:focus?24:7):
       early?17:mid?focus?19:5:s.t<85?8:s.t<115?5:1.6
     if(!opening&&!roll(s,rate*(c.prov==='黑龙江'?risk:1)))continue
     const defend=garrison(s,c,true)+sum(vs,u=>power(u)*(b.orders[u.i]?.act==='guard'?1.54:1)*(directive(u,b.p)==='hold'?1.3:1))
     const attack=power(v)*(early?1.26:mid?1.15:s.t<100?.96:.74)
     const chance=odds(attack/defend)
     if(chance<18||blocked(v,id))continue
     const win=roll(s,chance)
     attacked.add(id)
     const theirs=lose(v,Math.min(v.n-Number(win),v.n*(win?.036:.105)))
     a.enemyLoss+=theirs
     let ours=0
     for(const u of vs){
       const screen=directive(u,b.p)==='disperse'
       ours+=lose(u,u.n*(win?.098:.024)*(screen?.52:1))
       u.fat=clamp(u.fat+16);u.mor=clamp(u.mor+(win?-5:2))
       if(win&&u.n){
         const back=seekSafety(s,u)
         if(back!=null)u.loc=back
         else{
           ours+=lose(u,u.n*(screen?.08:.23))
           if(u.n)signal(a,u,true,'退路中断，分散隐蔽成功')
         }
       }
     }
     v.fat=clamp(v.fat+34)
     if(win){
       s.red[id]=false;v.loc=id;a.lost.push(id)
       v.mor=clamp(v.mor+3)
     }else{v.mor=clamp(v.mor-6);a.art+=.08;a.loot++}
     a.battles.push({red:false,id,who:[v.i],defenders:vs.map(u=>u.i),win:!win,chance:100-chance,ours,theirs})
     works.battle(id,win?13:7)
   }
   for(const u of live(s)){
     if(!u.hidden)continue
     const occupying=at(s,u.loc,false).length
     const rate=occupying?19:!s.red[u.loc]?7:exits(s,u.loc,false).length?2:0
     if(rate&&roll(s,rate))signal(a,u,false,'敌军搜索，隐蔽失效')
   }
 }
 function capacity(s){
   const cities=count(s),hubs=sum(ground,c=>Number(hub(c)&&s.red[c.id]))
   const training=clamp((s.t-42)/95,0,1)
   const men=Math.max(1,Math.round((cities*.14+hubs*.32+1.5)*(1+training*1.12)))
   const stock=3+Math.floor(cities/17)+Math.floor(hubs/4)
   return {cities,hubs,men,stock}
 }
 function build(s,b,a){
   const rear=capacity(s),army=live(s)
   const {act}=b.p,train=act==='train'
   a.income=rear.stock+(act==='supply'?12:0)
   s.stock=clamp(s.stock+a.income+a.loot-a.spent,0,180)
   a.recruits=Math.round(rear.men*(train?1.5:1)*(s.stock<8?.73:1))
   let pool=a.recruits+a.integrated
   const weights=army.map(u=>{
     const action=b.orders[u.i]?.act
     return (s.red[u.loc]?1:.24)*Math.sqrt(u.base)*(action==='rest'?1.6:1)*(train&&R.local(u,b.p)?1.35:1)
   })
   const total=sum(weights,v=>v)
   // 按编制和补给状况分配到各棋子。整数余数随种子轮转，避免小部队长期分不到兵员。
   let acc=random(s)
   for(const [i,u] of army.entries()){
     acc+=pool*weights[i]/total
     const n=Math.floor(acc)
     acc-=n;u.n+=n
     if(s.t>=52&&s.t%6===0&&s.red[u.loc])u.eq=clamp(u.eq+1)
   }
   if(!army.length){a.recruits=0;a.integrated=0}
   const advance=clamp((s.t-40)/60,0,1)
   s.guns=clamp(s.guns+.13+advance*.34+rear.hubs*.018+a.art+(act==='guns'?1.5:0))
   s.coord=clamp(s.coord+.25+advance*.22+a.drill+(act==='siege'?1:0))
   if([52,94,115,136].includes(s.t+1)){
     s.coord=clamp(s.coord+4)
     a.lines.push('各部统一整编，兵团协同提高 4 点。')
   }
   for(const k of ['guns','coord'])s[k]=Math.round(s[k]*100)/100
 }
 const achieved=(s,m)=>m.goals.every(c=>s.red[c.id])
 const contact=a=>a.battles.some(b=>!T.outside(C[b.id])&&
   (b.red?b.who:b.defenders).some(i=>T.columns(a.frame.units[i])))
 const coast=s=>['潍坊','青岛','烟台'].every(n=>s.red[N[n].id])
 function step(s,p,manual=R.continuing(s),replies){
   if(s.end)throw Error('本局已结束')
   const b=plan(s,p,manual),works=Infra.weekly(s)
   const a={frame:snapshot(s),title:R.brief(s).title,p:{...b.p},orders:structuredClone(b.orders),manual:structuredClone(manual),
     taken:[],lost:[],lines:[],battles:[],signals:[],spent:fee(b.p),loot:0,art:0,drill:0,enemyLoss:0,integrated:0,news:[]}
   // 批复附在真正执行军令的这一周，不回写上周战报，回档时自然撤销。
   if(replies&&s.t){
     for(const [k,text] of Object.entries(replies)){
       if(!/^[012]$/.test(k)||typeof text!=='string'||text.length>1500)throw Error('批复记录有误')
       ;(a.replies??={})[k]=text
     }
   }
   const modern=T.modern(s)
   for(const [k,task] of Object.entries(b.tasks)){
     if(!task.why)continue
     a.lines.push(s.units[k].leader+'部 · '+task.title+'，'+task.why+'。本周'+R.describe(b.orders[k])+'。')
   }
   const spent=redOrders(s,b,a,works)
   opposing(s,b,a,works,spent)
   for(const [k,o] of Object.entries(manual))if(o.act==='advance'){
     if(R.complete(s,o))a.news.push(s.units[k].leader+'部完成目标 · '+R.describe(o))
     else if(!s.units[k].n)a.lines.push(s.units[k].leader+'部已不在编，停止执行'+R.describe(o)+'。')
   }
   if(modern){
     // 续玩旧档时先核对已经发生的接战，避免把后来的交锋重新报成首次入关。
     if(s.classicWeeks&&s.t===s.classicWeeks){
       const first=s.log.findIndex(contact)
       if(first>=0)s.pass=first+1
       const held=s.log.findIndex(w=>coast(w.frame))
       if(held>0)s.shandong=held
       else if(coast(a.frame))s.shandong=s.t
     }
     if(T.northSecure(s))s.northSecure=true
     L.report(s,a)
     if(a.annihilations){
       const cities=a.annihilations.map(b=>H.label(a.frame,C[b.id].name))
       const total=sum(a.annihilations,b=>b.n)
       const parts=sum(a.annihilations,b=>b.officers.length)
       a.annihilationTitle=cities.join('、')+'歼灭战 · 歼敌 '+parts+' 部，约 '+num(total)+'人'
       a.news.unshift(a.annihilationTitle)
     }
     L.evacuate(s,a,R,lose)
     L.replenish(s,a,R)
     if(!s.pass&&contact(a)){
       s.pass=s.t+1;a.news.push('东北主力入关，首次在关内接战')
     }
     if(!s.shandong&&coast(s)){
       s.shandong=s.t+1;a.news.push('胶济线与胶东港口全部解放')
     }
   }
   a.loss=strength(a.frame)-strength(s)
   build(s,b,a)
   receive(s,a)
   a.works=works.finish()
   if(modern){
     if(ground.every(c=>c.zone!=='东北'||s.red[c.id]))s.neSince??=s.t+1
     else delete s.neSince
   }
   s.t++
   if(s.t===s.classicWeeks)for(const u of s.units)if(!u.red)u.raw=0
   if(s.t===Infra.riverWeek)a.news.push('花园口堤防堵复，黄泛区道路逐步修复')
   for(const change of D.sync(s,R.visible))a.lines.push(change.leader+'部改称'+change.to+'。')
   for(const m of F.milestones)if(achieved(s,m)&&!achieved(a.frame,m))a.news.push(m.title+' · '+m.goals.map(c=>c.name).join('、'))
   for(const n of [1000,1500,2000,3000,4000,5000])if(strength(s)>=n&&strength(a.frame)<n)a.news.push('我军机动兵力突破 '+num(n)+'人')
   if(F.stages.some(st=>st.from===s.t))a.news.push('进入'+F.phase(s.t).name+'阶段')
   if(!strength(s))s.end='主力损失殆尽'
   else if(count(s)===R.total)s.end='大陆全境解放'
   if(s.t===R.limit)a.news.push('一九四九年岁末总结')
   H.record(s,a,R)
   s.log.push(a)
   return a
 }
 // 存档只记录初始种子和签发过的命令。读取时重新结算，回到同一周可重现当时全部状态。
 function record(s,t=s.t){
   return {v:4,seed:s.initial,classicWeeks:Math.min(t,s.classicWeeks),v2Weeks:Math.min(t,s.v2Weeks||0),
     v3Weeks:Math.min(t,s.v3Weeks||0),turns:s.log.slice(0,t).map(a=>a.replies?[a.p,a.manual,a.replies]:[a.p,a.manual])}
 }
 function restore(data){
   if(![1,2,3,4].includes(data?.v)||!Number.isInteger(data.seed)||!Array.isArray(data.turns))throw Error('无法识别存档')
   const classicWeeks=data.v===1?data.turns.length:data.classicWeeks
   if(!Number.isInteger(classicWeeks)||classicWeeks<0||classicWeeks>data.turns.length)throw Error('存档周次错误')
   const s=R.start(data.seed,classicWeeks)
   const v2Weeks=data.v===2?data.turns.length:data.v===1?0:data.v2Weeks
   if(!Number.isInteger(v2Weeks)||v2Weeks<0||v2Weeks>data.turns.length)throw Error('旧版周次错误')
   if(v2Weeks)s.v2Weeks=v2Weeks
   const v3Weeks=data.v===3?data.turns.length:data.v===4?data.v3Weeks:0
   if(!Number.isInteger(v3Weeks)||v3Weeks<0||v3Weeks>data.turns.length)throw Error('旧版周次错误')
   if(v3Weeks)s.v3Weeks=v3Weeks
   for(const [p,manual,replies] of data.turns)step(s,p,manual,replies)
   return s
 }
 return {...R,step,record,restore,snapshot,frame,achieved,capacity,travelCost,hideChance,contact,island:L.island,northernGuard:T.northernGuard,label:H.label}
})(...(typeof module!='undefined'?[require('./world'),require('./fronts'),require('./designations'),require('./facilities'),require('./rules')]:[World,Fronts,Designations,Facilities,Rules]))
if(typeof module!='undefined')module.exports=Game
