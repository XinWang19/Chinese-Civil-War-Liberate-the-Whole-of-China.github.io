// 国军战损与后方名册。岛上守军从大陆实数中转出，不放进陆战数组。
const LateWar=((W,D)=>{
 const {cities:C,byName:N}=W
 const fates=new Map([
   ...['张灵甫','邱清泉','黄百韬'].map(n=>[n,'被击毙']),
   ...['杜聿明','黄维','徐远举'].map(n=>[n,'被俘']),
   ...['傅作义','卢汉','张轸','陈明仁','程潜','龚楚','罗新元','陇生文'].map(n=>[n,'投降'])
 ])
 // raw 缺失表示正在重放旧版周次。训练、转运和伤亡均以千人为单位。
 const readiness=u=>u.red||u.raw==null?1:Math.min(1,u.mor/24)*Math.min(1,u.eq/24)
 const broken=u=>readiness(u)<=.5
 const effective=u=>(u.n-Math.min(u.n,u.raw||0)*2/3)*readiness(u)
 const scatter=u=>Math.max(0,Math.min(u.n-1,Math.ceil(u.n*(.45-.4*readiness(u)))))
 const quota=c=>c.major?42:24
 const levels=[[2,3,2,1],[4,5,3,2],[6,7,4,3]]
 function replenish(s,a,R){
   const week=s.t+1,left=R.total-R.count(s)
   for(const u of R.live(s,false))u.raw=Math.floor((u.raw||0)/2)
   if(week<157||!s.northSecure||(!s.tier&&!s.red[N.南京.id]&&left>60))return
   const tier=Math.max(s.tier||0,week>=173||left<=20?3:week>=165||left<=36?2:1)
   const [places,batch,morale,equipment]=levels[tier-1],queue=[]
   for(const u of R.live(s,false)){
     const gap=u.base-u.n
     if(gap<=0||R.trapped(s,u)||!a.frame.units[u.i].n)continue
     const transferred=a.ship?.i===u.i?a.ship.n:0
     const loss=Math.max(0,a.frame.units[u.i].n-u.n-transferred)
     const heavy=loss>=8||loss*4>=u.n+loss||a.scattered?.includes(u.i)
     const urgent=heavy||u.n*2<=u.base
     const n=Math.min(gap,batch*(urgent?2:1),heavy?Math.floor(loss*.5):Infinity)
     const front=!!R.exits(s,u.loc).length
     if(n)queue.push({u,gap,urgent,heavy:!!heavy,front,n})
   }
   queue.sort((a,b)=>b.heavy-a.heavy||b.urgent-a.urgent||b.front-a.front||b.gap-a.gap)
   const used=new Set()
   const available=id=>!s.red[id]&&!used.has(id)&&(s.levied?.[id]||0)<quota(C[id])
   for(const {u,n,urgent} of queue){
     const id=available(u.loc)?u.loc:urgent?C[u.loc].links.find(available):null
     if(id==null)continue
     s.levied??={}
     const size=Math.min(n,quota(C[id])-(s.levied[id]||0))
     s.levied[id]=(s.levied[id]||0)+size
     used.add(id)
     u.raw+=size;u.n+=size
     const ratio=Math.min(1,size/batch)
     u.mor-=Math.min(Math.max(0,u.mor-20),Math.ceil(morale*ratio))
     u.eq=Math.max(0,u.eq-Math.ceil(equipment*ratio))
     ;(a.levies??=[]).push({i:u.i,id,n:size})
     s.tier=tier
     if(used.size===places)break
   }
 }
 // 海路须有实际控制的港口，且大陆部队须能通过己方道路抵达。每批保留大陆原部。
 const ports='青岛 上海 宁波 福州 厦门 广州 汕头 湛江 海口'.split(' ').map(n=>N[n].id)
 function evacuate(s,a,R,lose){
   if(s.t<135||(s.t-135)%4!==0||!s.northSecure)return
   const roads=new Map()
   for(const k of ports)if(!s.red[k])roads.set(k,{port:k,d:0})
   for(const [id,p] of roads){
     if(p.d>=3)continue
     for(const k of C[id].links)if(!s.red[k]&&!roads.has(k))roads.set(k,{port:p.port,d:p.d+1})
   }
   const v=R.live(s,false).filter(u=>roads.has(u.loc)&&!W.local(u.i)&&u.n>=10&&!broken(u))
     .sort((a,b)=>b.n-a.n)[0]
   if(!v)return
   const n=lose(v,Math.min(6+Math.floor(s.t/25),Math.floor(v.n*.2)))
   s.evac=(s.evac||0)+n
   a.ship={i:v.i,n,from:v.loc,port:roads.get(v.loc).port}
   a.lines.push('海防情报，敌'+v.leader+'部经'+C[a.ship.port].name+'转运一批人员赴台。')
   if(s.evac===n)a.news.push('台北出现胡琏所部，撤台人员正在重组')
 }
 function island(s){
   if(!s.evac)return null
   const vacant=!s.units.find(u=>u.leader==='黄维')?.n
   return {i:-1,red:false,name:D.islandName(s.t,vacant),leader:'胡琏',loc:N.台北.id,n:s.evac,estimate:Math.max(1,Math.round(s.evac/5)*5)}
 }
 function report(s,a){
   // 按敌军番号核销一次。战斗减员和退路断绝后放下武器的余部同属周初兵力。
   const sites=new Map()
   for(const before of a.frame.units){
     if(before.red||!before.n)continue
     const u=s.units[before.i]
     if(u.n)continue
     const raid=a.raids?.find(r=>r.destroyed===u.i)
     const loc=raid?.id??before.loc
     const peaceful=!raid&&a.battles.some(b=>b.peaceful&&b.id===loc)
     const fate=peaceful?'和平改编':fates.get(u.leader)||'逃跑'
     const loss=before.n+(a.replacements?.[u.i]||0)
     const record={i:u.i,loc,n:loss,fate}
     ;(a.fates??=[]).push(record)
     if(peaceful)continue
     if(!sites.has(loc))sites.set(loc,{id:loc,n:0,disarmed:0,officers:[]})
     const site=sites.get(loc)
     site.n+=loss
     site.disarmed+=a.disarmed?.[u.i]||0
     site.officers.push(record)
   }
   if(sites.size){
     a.annihilations=[...sites.values()].sort((x,y)=>y.n-x.n)
     for(const site of a.annihilations){
       site.who=a.frame.units.filter(u=>u.red&&u.n&&a.orders[u.i]?.target===site.id&&
         ['strike','raid','siege'].includes(a.orders[u.i].act)).map(u=>u.i)
       site.officers.sort((x,y)=>y.n-x.n)
     }
   }
 }
 return {readiness,broken,effective,scatter,replenish,evacuate,island,report}
})(...(typeof module!=='undefined'?[require('./world'),require('./designations')]:[World,Designations]))
if(typeof module!=='undefined')module.exports=LateWar
