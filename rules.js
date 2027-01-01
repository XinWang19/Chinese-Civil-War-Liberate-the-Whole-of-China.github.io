// 双方均以千人为兵力单位。态势、军令草案和战前估算均为只读计算。
const Rules = ((W,F,D,Infra)=>{
 const T=typeof module!='undefined'?require('./theater'):Theater
 const L=typeof module!='undefined'?require('./latewar'):LateWar
 const {cities:C,byName:N,regions}=W
 const clamp=(v,l=0,h=100)=>Math.min(h,Math.max(l,v))
 const sum=(arr,fn)=>arr.reduce((v,u)=>v+fn(u),0)
 const date=t=>new Date(Date.UTC(1946,5,29+7*t)).toISOString().slice(0,10).replace(/-/g,'.')
 const num=n=>Number((n/10).toFixed(1))+'万'
 const ground=C.filter(c=>c.zone!=='台湾')
 const total=ground.length, limit=183
 const major=c=>c.major||c.name==='石家庄'
 const hub=c=>F.hubs.includes(c.name)
 const live=(s,red=true)=>s.units.filter(u=>u.n>0&&u.red===red)
 const count=s=>sum(ground,c=>+s.red[c.id])
 const strength=(s,red=true)=>sum(live(s,red),u=>u.n)
 const exits=(s,id,red=true)=>C[id].links.filter(k=>s.red[k]===red)
 const at=(s,id,red)=>s.units.filter(u=>u.loc===id&&u.n>0&&(red==null||u.red===red))
 const visible=(s,u)=>u.n>0&&(u.red||C[u.loc].links.some(k=>s.red[k])||s.units.some(v=>v.red&&v.n&&(v.loc===u.loc||C[v.loc].links.includes(u.loc))))
 const region=u=>C[u.loc].zone
 const trapped=(s,u)=>!exits(s,u.loc,u.red).length
 const hit=act=>['strike','siege','raid'].includes(act)
 const local=(u,strat)=>strat.z==='全军'||region(u)===strat.z
 const directive=(u,strat)=>local(u,strat)?strat.act:'mobile'
 const fee=p=>F.policies[p.act][2]
 const actions={strike:'进攻',siege:'围城',raid:'袭扰',move:'转移',infiltrate:'潜行',guard:'坚守',rest:'整训',hide:'隐蔽',breakout:'分路突围'}
 function start(seed=Math.floor(Math.random()*4294967296),classicWeeks=0){
   const units=W.roster.map(([name,leader,city,n,mor,eq],i)=>({
     i,name,leader,loc:N[city].id,n:i<W.firstCorps?n:0,base:n,mor,eq,red:W.pla(i),fat:0,hidden:false,signal:'',
     ...(!classicWeeks&&!W.pla(i)?{raw:0}:{})
   }))
   return {t:0,initial:seed>>>0,seed:seed>>>0,classicWeeks,red:C.map(c=>c.red),damage:Infra.initial(0),
     siege:C.map(()=>0),units,stock:58,guns:9,coord:16,log:[],end:''}
 }
 function checkStrategy(s,p){
   if(!p||typeof p.act!=='string'||!Object.hasOwn(F.policies,p.act)||!['全军',...regions].includes(p.z))return '请选择军委方针和方向'
   if(s.stock<fee(p))return '军需不足，请调整方针或动员支前'
   if(p.goal!=null&&(!Number.isInteger(p.goal)||!C[p.goal]||C[p.goal].zone!==p.z||s.red[p.goal]))return '请指定本战区内尚未解放的城市'
   return ''
 }
 const speed=u=>!u.red?1:u.n<=80&&u.fat<45?3:2
 function addPath(s,paths,id,path){
   const old=paths.get(id)
   if(!old||T.modern(s)&&old.length===path.length&&sum(old,k=>Infra.aversion(s,k))>sum(path,k=>Infra.aversion(s,k)))paths.set(id,path)
 }
 function travel(s,u){
   const paths=new Map([[u.loc,[]]])
   if(!s.red[u.loc])return paths
   for(const [id,path] of paths){
     if(path.length>=speed(u))continue
     for(const k of C[id].links)if(s.red[k])addPath(s,paths,k,[...path,k])
   }
   return paths
 }
 function paths(s,u){
   const moves=travel(s,u),targets=new Map()
   if(!s.red[u.loc])targets.set(u.loc,[u.loc])
   for(const [id,path] of moves){
     if(path.length>1)continue
     for(const k of C[id].links){
       if(!s.red[k])addPath(s,targets,k,[...path,k])
     }
   }
   if(!s.red[u.loc])for(const k of exits(s,u.loc))moves.set(k,[k])
   return {moves,targets}
 }
 function route(s,u,o){
   if(o.target==null)return []
   if(o.act==='infiltrate')return [o.target]
   const {moves,targets}=paths(s,u)
   return (o.act==='move'?moves:targets).get(o.target)||[]
 }
 function options(s,u){
   if(!u?.n||!u.red)return []
   const list=[{act:'hide'},{act:'rest'}]
   if(s.red[u.loc])list.push({act:'guard'})
   if(!s.t&&u.leader==='李先念')list.unshift({act:'breakout'})
   const {moves,targets}=paths(s,u)
   for(const target of targets.keys()){
     list.push({act:'strike',target},{act:'siege',target},{act:'raid',target})
     if(target!==u.loc&&C[u.loc].links.includes(target)&&(u.hidden||!s.red[u.loc]||trapped(s,u)))list.push({act:'infiltrate',target})
   }
   for(const target of moves.keys())if(target!==u.loc)list.push({act:'move',target})
   return list
 }
 function intel(s,u){
   if(u.red||!visible(s,u))return null
   const near=live(s).filter(a=>a.loc===u.loc||C[a.loc].links.includes(u.loc))
   const grade=near.some(a=>a.hidden||a.loc===u.loc)?2:near.length?1:0
   const round=(v,w)=>Math.round(v/w)*w
   const range=(v,w)=>[clamp(round(v,w)-w),clamp(round(v,w)+w)]
   const estimate=Math.max(1,round(u.n,[10,5,2][grade]))
   return {grade,label:['地方情报','前沿侦察','抵近侦察'][grade],n:estimate,
     eq:range(u.eq,[15,5,3][grade]),mor:range(u.mor,[20,10,8][grade])}
 }
 function valid(s,u,o){
   if(o?.act==='advance')return objectiveValid(s,u,o)
   return !!o&&options(s,u).some(a=>a.act===o.act&&a.target===o.target)
 }
 function describe(o){
   if(o.act==='advance')return (o.cautious?'择机进攻':'进攻')+(o.goal!=null?C[o.goal].name:o.z+'国军')
   return actions[o.act]+(o.target!=null?' '+C[o.target].name:'')
 }
 function conceal(s,u,id=u.loc){
   const c=C[id],enemy=at(s,id,false),near=exits(s,id,false).filter(k=>at(s,k,false).length)
   return clamp(Math.round(100-u.n*.135-u.fat*.2-(major(c)?12:0)-(s.red[id]?0:7)
     -enemy.length*12-near.length*3+(u.mor-65)*.2),25,97)
 }
 const gunsFactor=s=>.28+.72*s.guns/100
 const massFactor=s=>.38+.62*s.coord/100
 const jointFactor=s=>.45+.55*s.coord/100
 const power=u=>L.effective(u)*(.23+u.mor*.005+u.eq*.0055)*(1-u.fat*.005)*(W.police(u.i)?.15:W.local(u.i)?.55:1)
 const garrison=(s,c,red)=>{
   const base=red?(major(c)?52:31):(major(c)?88:37)+(hub(c)?18:0)
   const supply=red?.95+Math.min(.4,s.coord/250):1.17-.52*clamp((s.t-45)/108,0,1)
   return base*supply*(1-s.damage[c.id]*.003)
 }
 const river=c=>['南京','上海','武汉','芜湖','杭州','九江','安庆','宜昌','苏州','无锡','万县'].includes(c.name)
 const southern=c=>river(c)||['浙江','江西','湖南','福建'].includes(c.prov)||['华南','西南'].includes(c.zone)
 const pressure=(s,id)=>s.siege[id]||0
 const mass=(s,c)=>sum(at(s,c.id,false),u=>u.n)
 const big=(s,c)=>mass(s,c)>=80
 const warning=(s,c)=>!s.red[c.id]&&(major(c)&&s.guns<65||big(s,c)&&s.coord<65)
 const odds=ratio=>clamp(Math.round(100*ratio**2.6/(1+ratio**2.6)),1,98)
 // 合攻只取一支主力的全部战力，协同较差时后续梯队会折损。对两种困难分别乘算。
 function forecast(s,group,id,p){
   const c=C[id],defenders=at(s,id,false),men=sum(defenders,u=>u.n),large=men>=80
   const wall=major(c),ring=pressure(s,id),isolated=!exits(s,id,false).length
   const forces=group.map(u=>{
     const a=directive(u,p)
     return power(u)*(u.loc===id||C[u.loc].links.includes(id)?1:.91)*(a==='assault'?1.24:a==='mobile'&&!wall&&!large?1.18:1)*(u.hidden?1.22:1)
   }).sort((a,b)=>b-a)
   const joint=jointFactor(s)
   const raw=(forces[0]||0)+sum(forces.slice(1),v=>v)*joint
   const cityFactor=wall?gunsFactor(s):1,armyFactor=large?massFactor(s):1
   const across=s.t<146&&southern(c)&&group.every(u=>!southern(C[u.loc]))
   const attack=raw*cityFactor*armyFactor*(s.stock<8?.81:1)*(across?.38:1)
   const reserve=T.reserve(s,c)
   const defend=(garrison(s,c,false)+sum(defenders,power))*(1-ring*.115)*(isolated?.68:1)*reserve
   return {id,wall,large,men,ring,isolated,across,cityFactor,armyFactor,joint,attack,defend,reserve,
     chance:odds(attack/defend),loss:Math.round((.079+(1-cityFactor)*.16+(1-armyFactor)*.14)*100)}
 }
 function brief(s){
   const event=F.events.find(e=>e.t===s.t)
   const phase=F.phase(s.t),army=live(s)
   const frontier=ground.filter(c=>!s.red[c.id]&&(exits(s,c.id).length||at(s,c.id,true).length))
   const pick=frontier.length?frontier[s.t%frontier.length]:ground.find(c=>!s.red[c.id])
   const exhausted=army.filter(u=>u.fat>=44).length
   const surrounded=army.find(u=>trapped(s,u)&&!u.hidden)
   const last=s.log.at(-1)
   const lost=last?.lost.find(id=>major(C[id]))??last?.lost[0]
   const ring=frontier.find(c=>s.siege[c.id]>=3&&major(c))
   let title,body,z,place,acts
   if(event&&(!event.place||s.t===0||!s.red[N[event.place].id]||['延安','张家口','盐城','临沂','哈尔滨','莱芜'].includes(event.place))){
     ;({title,body,z,place,acts}=event)
   }else if(s.stock<12){
     title='前线催粮';z='全军';acts=['supply','mobile','disperse']
     body='仓库只余 '+s.stock+' 点军需。低于 8 点时，我军进攻战力降低 19%。动员支前可以迅速恢复供应。'
   }else if(lost!=null){
     const c=C[lost];title=c.name+'失守';z=c.zone;place=c.name
     body=c.prov+'来电，敌军已占'+c.name+'。'+(exits(s,lost).length?'邻近还有我方据点，可掩护部队转移，或寻机反击。':'周边交通已经断绝。留在敌后的部队可以就地隐蔽，等待接应。')
     acts=['mobile','disperse','hold']
   }else if(surrounded&&s.t%3===1){
     const u=surrounded;title=C[u.loc].name+'孤军';place=C[u.loc].name;z=region(u)
     body=u.leader+'部的退路被切断，'+num(u.n)+'人尚能行动。可令其隐蔽或潜行，等待外线打开通路。'
     acts=['disperse','mobile','train']
   }else if(ring&&s.t%2===0){
     title=ring.name+'攻坚';place=ring.name;z=ring.zone
     body='我军已在'+place+'形成包围，围城进度 '+pressure(s,ring.id)+'/6。'+(big(s,ring)?'城内仍有重兵，宜调邻近主力合攻。':'前线请示，是继续围困守军，还是趁机攻城？')
     acts=['siege','assault','guns']
   }else if(exhausted>=army.length*.42){
     title='轮换整补';z='全军';acts=['train','supply','hold']
     body='连续行军和作战后，已有 '+exhausted+' 支部队疲劳超过四成。各部请求轮换，优先把新兵和缴获的枪械补到前沿。'
   }else if(pick){
     const c=pick
     z=c.zone;place=c.name
     const heavy=major(c)||big(s,c)
     title=place+['方向','前线','来电','战局'][s.t%4]
     const men=sum(at(s,c.id,false),u=>intel(s,u)?.n||0)
     body=(men?'敌军在'+place+'集结约 '+num(men)+'人。':'侦察员报告，'+place+'由地方守备队驻守。')+
       (heavy&&s.guns<55?'强攻恐怕损失过重。可先练炮兵，或袭扰外围，寻找薄弱处。':heavy?'各部可以合攻，也可从外围下手，先切断援路。':'附近有 '+exits(s,c.id).length+' 条友军通路。'+phase.hint)
     acts=heavy&&s.guns<55?['guns','mobile','train']:s.t<52?['mobile','train','guns']:heavy?['siege','assault','train']:['mobile','assault','supply']
   }else{title='全局总结';body=phase.hint;z='全军';acts=['mobile','train','supply']}
   if(s.t&&s.stock<12)acts=['supply',...acts.filter(a=>a!=='supply').slice(0,2)]
   const choices=acts.map(act=>({act,z:['guns','train','supply'].includes(act)?'全军':z}))
   return {title,body,z,place,choices,phase}
 }
 // 广度优先查找能在己方交通线上抵达的前沿。优先就近调动，避免后方闲置。
 function routes(s,u,red,score,allow=null){
   const smart=red&&T.modern(s)
   const q=new Map([[u.loc,{d:0,first:null,next:null,cost:0}]])
   let best,value=-Infinity
   for(const [id,{d,first,next,cost}] of q){
     for(const k of C[id].links){
       if(allow&&!allow(C[k]))continue
       if(s.red[k]!==red){
         const rank=score(C[k],d)-cost*.2
         if(rank>value){best={target:k,first,next,d};value=rank}
       }else{
         const prev=q.get(k)
         if(prev&&(!smart||prev.d<=d))continue
         const risk=cost+(smart?Infra.aversion(s,k):0)
         if(!prev||risk<prev.cost)q.set(k,{d:d+1,first:first??k,next:d<speed(u)?k:next,cost:risk})
       }
     }
   }
   return best
 }


 // 作战目标可以跨周，结算引擎只执行其中本周合法的一步。撤销或改令后不再续发。
 const complete=(s,o)=>o.goal!=null?s.red[o.goal]:!ground.some(c=>c.zone===o.z&&!s.red[c.id])
 function continuing(s){
   if(s.end)return {}
   const entries=Object.entries(s.log?.at(-1)?.manual||{})
   return Object.fromEntries(entries.filter(([k,o])=>o.act==='advance'&&s.units[k].n&&!complete(s,o))
     .map(([k,o])=>[k,{...o}]))
 }
 function objectiveValid(s,u,o){
   if(!u?.n||!u.red||typeof o.cautious!=='boolean'||o.target!=null)return false
   if(o.goal!=null)return Number.isInteger(o.goal)&&!!C[o.goal]&&C[o.goal].zone!=='台湾'&&!s.red[o.goal]&&o.z==null
   return regions.includes(o.z)&&!complete(s,o)
 }
 const favorable=65
 const fresh=u=>u.fat<45&&u.mor>=50
 // 优先消灭有机动兵力的守军。只看本周确实能接战的据点。
 function opportunities(s,u,p,z,targets,automatic=false){
   let best,score=-Infinity
   for(const [id,path] of targets){
     const c=C[id]
     if(c.zone!==z)continue
     const f=forecast(s,[u],id,p)
     if(automatic&&(f.chance<favorable||T.defer(s,c)))continue
     // 战略防御阶段的额外出击只追击国军机动部队，普通据点仍按军委节奏。点名不受限。
     if(automatic&&s.t<52&&!f.men)continue
     const rank=(f.chance>=favorable?200:0)+(f.men?60:0)+f.chance-3*path.length-Infra.aversion(s,id)*4
     if(rank>score){best=f;score=rank}
   }
   return best
 }
 // 远程点名不能一步越过敌城。以沿途行军和攻坚代价选路，避免为抄近道久攻重兵坚城。
 function approach(s,u,goal){
   const via=new Map([[goal,{cost:0}]]),open=new Set([goal])
   while(open.size){
     let id
     for(const k of open)if(id==null||via.get(k).cost<via.get(id).cost)id=k
     if(id===u.loc)break
     open.delete(id)
     let cost=via.get(id).cost+1+Infra.aversion(s,id)
     if(id!==goal&&!s.red[id]){
       const known=sum(at(s,id,false),v=>intel(s,v)?.n||0)
       cost+=1.5+(major(C[id])?6:0)+Math.min(8,known*5/u.n)
     }
     for(const k of C[id].links){
       if(via.has(k)&&via.get(k).cost<=cost)continue
       via.set(k,{next:id,cost})
       open.add(k)
     }
   }
   return via
 }
 function advance(s,u,p,o){
   const {moves,targets}=paths(s,u)
   const result=(act,why,target)=>({o:target==null?{act}:{act,target},why,title:describe(o)})
   const wait=why=>result(u.hidden?'hide':u.fat>15||!s.red[u.loc]?'rest':'guard',why)
   if(!fresh(u))return result('rest',u.mor<50?'士气偏低，先整训':'疲劳较高，先整训')
   if(o.cautious&&s.stock<8)return wait('军需不足，等待补给')
   function engage(f){
     const why=C[f.id].name+'预计胜算 '+f.chance+'%'
     if(o.cautious&&f.chance<favorable)return wait(why+'，未达 '+favorable+'%')
     if(o.cautious||f.id===o.goal||f.chance>=60||f.ring===6&&f.chance>=25)
       return result('strike',why,f.id)
     return result('siege',why+'，先削弱沿途守军',f.id)
   }
   if(o.goal!=null&&targets.has(o.goal))return engage(forecast(s,[u],o.goal,p))
   let goal=o.goal,best
   if(goal==null){
     best=opportunities(s,u,p,o.z,targets)
     if(best&&(!o.cautious||best.chance>=favorable))return engage(best)
     // 经友军道路靠近本战区的其他前线，不为抵达战区擅攻其他战区。
     const r=routes(s,u,true,(c,d)=>{
       if(c.zone!==o.z||targets.has(c.id))return -Infinity
       if(o.cautious&&forecast(s,[u],c.id,p).chance<favorable)return -Infinity
       return -d
     })
     if(r?.next!=null)return result('move','向'+C[r.target].name+'方向集结',r.next)
     if(best)return engage(best)
     goal=ground.filter(c=>c.zone===o.z&&!s.red[c.id]).sort((a,b)=>W.dist(C[u.loc],a)-W.dist(C[u.loc],b))[0]?.id
   }
   if(goal==null)return wait('本区已无敌占据点')
   const via=approach(s,u,goal)
   let pos=u.loc
   while(s.red[pos]){
     const k=via.get(pos)?.next
     if(k==null)break
     if(!s.red[k]){
       if(targets.has(k)&&(o.goal!=null||C[k].zone===o.z)){
         const f=forecast(s,[u],k,p)
         if(!o.cautious||f.chance>=favorable||pos===u.loc)return engage(f)
       }
       break
     }
     if(!moves.has(k))break
     pos=k
   }
   if(pos!==u.loc)return result('move','沿友军交通线集结',pos)
   if(!s.red[u.loc]&&(o.goal!=null||C[u.loc].zone===o.z))return engage(forecast(s,[u],u.loc,p))
   return wait('通路受阻，可另行点名开路')
 }

 function autonomous(s,u,p,context){
   const a=directive(u,p),{targets}=paths(s,u)
   const modern=T.modern(s)&&p.goal==null
   const regroup=modern&&T.columns(u)&&!T.easternReady(s)&&T.outside(C[u.loc])
   const avoid=c=>modern&&(T.defer(s,c)||regroup&&!T.outside(c))
   if(!s.t&&u.leader==='李先念'&&a==='disperse')return {act:'breakout'}
   if(!s.t&&u.leader==='李先念'&&a==='mobile'&&p.goal==null)return {act:'raid',target:N.武汉.id}
   if(u.hidden&&u.stay)return {act:'hide'}
   const rest={act:'rest'},guard={act:s.red[u.loc]?'guard':'hide'}
   if(u.fat>=58||u.mor<44||a==='train'&&(u.fat>18||u.eq<64))return rest
   if(a==='hold')return targets.size?guard:rest
   if(a==='disperse'&&(!s.red[u.loc]||trapped(s,u)))return {act:'hide'}
   if(context.assigned[u.i])return context.assigned[u.i].o
   if(modern&&u.i===16&&s.t>=Math.max(s.v2Weeks||0,s.v3Weeks||0)&&T.outside(C[u.loc])&&
     fresh(u)&&s.stock>=8&&['mobile','assault','guns','supply'].includes(a)){
     const f=opportunities(s,u,p,'东北',targets,true)
     if(f){
       const o={act:'strike',target:f.id}
       context.assigned[u.i]={o,title:'主动出击',why:'东北战机，预计胜算 '+f.chance+'%'}
       return o
     }
   }
   // 可达指定目标的部队直接靠拢，无法直达时在通往该目标的邻近战线上寻找突破口。
   if(p.goal!=null&&s.red[u.loc]&&!targets.has(p.goal)){
     const r=routes(s,u,true,(c,d)=>c.id===p.goal?1000-d:-d)
     if(r?.target===p.goal&&r.next!=null&&(r.d<=3||local(u,p)))return {act:'move',target:r.next}
   }
   const score=(c,d)=>{
     if(avoid(c))return -Infinity
     let v=(p.z===c.zone?3:0)+pressure(s,c.id)*2+(hub(c)&&s.guns>55?5:0)-d*5
     if(modern){
       v-=Infra.aversion(s,c.id)*9
       if((context.superior&&T.north(c)||s.t>=166)&&mass(s,c))v+=8
       if(s.t>=115&&c.links.some(k=>!s.red[k]&&at(s,k,false).length&&exits(s,k,false).length===1))v+=6
     }
     if(p.goal!=null)v+=c.id===p.goal?120:Math.max(0,40-W.dist(c,C[p.goal])*5)
     if(s.t<146&&southern(c))v-=17
     if(major(c)&&s.guns<50)v-=7
     if(big(s,c)&&s.coord<65)v-=6
     return v
   }
   let pick,top=-Infinity
   for(const [target,path] of targets){
     const f=forecast(s,[u],target,p)
     const rank=score(C[target],path.length-1)+f.chance/4
     if(rank>top){top=rank;pick=f}
   }
   const tempo=modern&&s.t<115?(s.t<35?8:s.t<52?6:s.t<90?8:6):
     s.t<35?6:s.t<52?5:s.t<90?6:s.t<115?5:s.t<146?4:s.t<168?3:2
   const designated=pick&&p.goal===pick.id
   const chase=modern&&pick&&(s.t>=166||context.superior&&T.north(C[pick.id]))&&pick.men&&pick.chance>=65
   const active=((u.i*7+s.t)%tempo===0&&(!pick?.across||s.t%3===0))||a==='assault'||designated||chase
   if(pick){
     const {chance,id:target,ring}=pick
     if(designated&&p.act==='assault')return {act:'strike',target}
     if(designated&&p.act==='siege'&&ring<6)return {act:'siege',target}
     if(!active)return u.fat>18?rest:guard
     if(a==='disperse'&&chance<56){
       const rear=exits(s,u.loc).filter(k=>!regroup||T.outside(C[k])).sort((j,k)=>exits(s,k).length-exits(s,j).length)[0]
       return rear==null?{act:'hide'}:{act:'move',target:rear}
     }
     if(chance>=(a==='assault'?27:a==='siege'&&ring<3?80:60)||ring===6&&chance>=25)return {act:'strike',target}
     if((chance>15||s.t>60||a==='siege')&&ring<6&&u.n>=20)return {act:'siege',target}
     if(u.n>=12&&u.fat<35&&s.t%3!==0)return {act:'raid',target}
     if(!s.red[u.loc]&&exits(s,u.loc).length)return {act:'move',target:exits(s,u.loc)[0]}
   }
   if(s.red[u.loc]){
     const r=routes(s,u,true,score,regroup?T.outside:null)
     if(r?.first!=null){
       return {act:'move',target:r.next}
     }
   }
   return modern&&targets.size&&s.red[u.loc]&&u.fat<20?guard:rest
 }
 function plan(s,p=brief(s).choices[0],manual=continuing(s)){
   const reason=checkStrategy(s,p)
   if(reason)throw Error(reason)
   const army=live(s),orders={},groups={},battles={}
   for(const key of Object.keys(manual))if(!valid(s,s.units[key],manual[key]))throw Error('军令不可执行，请检查目标和路线')
   const context=T.tasks(s,p,manual,{live,directive,paths,forecast})
   for(const u of army){
     let order=manual[u.i]
     if(order?.act==='advance'){
       const task=context.assigned[u.i]=advance(s,u,p,order)
       order=task.o
       if(!valid(s,u,order))throw Error(u.leader+'部本周无法执行这项部署')
     }
     const o=orders[u.i]=order||autonomous(s,u,p,context)
     if(o.act==='strike')(groups[o.target]??=[]).push(u)
   }
   for(const [id,us] of Object.entries(groups))battles[id]=forecast(s,us,+id,p)
   return {p,manual,orders,groups,battles,tasks:context.assigned}
 }
 return {C,N,regions,clamp,sum,date,num,ground,total,limit,major,hub,live,count,strength,exits,at,visible,
   region,trapped,hit,local,directive,fee,actions,start,checkStrategy,options,valid,describe,conceal,
   gunsFactor,massFactor,jointFactor,power,garrison,pressure,mass,big,warning,odds,forecast,brief,routes,
   plan,speed,route,paths,intel,continuing,complete,favorable}
})(...(typeof module!='undefined'?[require('./world'),require('./fronts'),require('./designations'),require('./facilities')]:[World,Fronts,Designations,Facilities]))
if(typeof module!='undefined')module.exports=Rules
