// 批复只改本周草案。增援、整训和战区方针仍由同一套军令校验、按周结算。
const Replies=((G,Intent)=>{
 const labels={aid:'调兵增援',relieve:'增援并轮休',rest:'准予休整',guard:'就地坚守',hide:'就地隐蔽',move:'转移驻地',
   siege:'围困守军',strike:'发起进攻',guns:'发展炮兵',supply:'动员支前',custom:'另拟军令',defer:'暂缓所请'}
 const owns=(obj,k)=>Object.hasOwn(obj,k)
 const equal=(a,b)=>a?.act===b?.act&&a?.target===b?.target&&a?.z===b?.z&&a?.goal===b?.goal&&a?.cautious===b?.cautious
 function choices(s,w,manual){
   const city=id=>G.label(s,G.C[id].name)
   const result=[]
   const add=(key,plans,reason='')=>result.push({key,label:labels[key],plans,reason})
   const units=w.units.map(i=>s.units[i]).filter(u=>u?.red&&u.n)
   const group=(us,order)=>Object.fromEntries(us.map(u=>[u.i,order]))
   const who=us=>us.map(u=>u.leader+'部').join('、')
   for(const key of w.requests){
     if(key==='aid'){
       // 已失守的城不当作友军驻地。向撤出的部队实际所在位置派援。
       const target=s.red[w.id]?w.id:units.find(u=>s.red[u.loc])?.loc
       if(target==null)continue
       const wait=units.filter(u=>u.loc===target&&!u.hidden)
       const move={act:'move',target}
       const reserves=G.live(s).filter(u=>!w.units.includes(u.i)&&u.loc!==target&&!u.hidden&&G.valid(s,u,move))
         .map(u=>({u,path:G.route(s,u,move)}))
         .sort((a,b)=>Number(!!manual[a.u.i])-Number(!!manual[b.u.i])||a.path.length-b.path.length||a.u.fat-b.u.fat||b.u.n-a.u.n)
       const plans=relieve=>reserves.map(({u,path})=>({
         label:u.leader+'部 · '+city(u.loc)+' · '+G.num(u.n)+' · 疲劳 '+u.fat+(manual[u.i]?' · 已有令':''),
         comment:'准。令'+u.leader+'部由'+city(u.loc)+'驰援'+city(target)+'。'+
           (wait.length?who(wait)+(relieve?'就地休整一周，由援军接防。':'原地坚守，接应援军。'):''),
         orders:{...group(wait,{act:relieve?'rest':'guard'}),[u.i]:move},
         hint:[u.loc,...path].map(city).join(' → ')+'　行军疲劳 +'+G.travelCost(s,u,move)
       }))
       add(key,plans(false),reserves.length?'':'本周没有能赶到'+city(target)+'的非隐蔽援军，可另令坚守或整训。')
       if(reserves.length&&wait.length)add('relieve',plans(true))
     }else if(key==='move'){
       const plans=[]
       for(const u of units)for(const o of G.options(s,u).filter(o=>o.act==='move')){
         plans.push({label:u.leader+'部 → '+city(o.target),orders:{[u.i]:o},
           comment:'准予转移。令'+u.leader+'部转至'+city(o.target)+'，到达后报。'})
       }
       if(plans.length)add(key,plans)
     }else if(key==='guns'||key==='supply'){
       const p={act:key,z:'全军'},reason=G.checkStrategy(s,p)
       const comment=key==='guns'?'加强全军炮兵训练，整备攻坚器材。':'令各地动员支前，接济前线粮秣。'
       add(key,[{p,orders:{},comment,hint:key==='guns'?'本周军需 −8，炮兵建设额外 +1.5。':'本周军需收入额外 +12。'}],reason)
     }else{
       const o=['siege','strike'].includes(key)?{act:key,target:w.id}:{act:key}
       const us=units.filter(u=>G.valid(s,u,o))
       if(!us.length)continue
       const text={rest:'就地休整一周，收容掉队人员，补齐装备。',guard:'坚守现驻地，巩固阵地。',
         hide:'就地分散隐蔽，保持联络。',siege:'围困'+city(w.id)+'，暂缓强攻。',strike:'进攻'+city(w.id)+'，战果随报。'}
       add(key,[{orders:group(us,o),comment:'令'+who(us)+text[key]}])
     }
   }
   add('custom',[])
   add('defer',[{orders:{},comment:'所请暂缓，仍按本周部署行动。'}])
   return result
 }
 function custom(s,text,p){
   const parsed=Intent.parse(s,text,p,{})
   return {orders:parsed.manual,...(parsed.p!==p?{p:parsed.p}:{}),comment:'令各部照办。'+text.trim()}
 }
 function matches(entry,p,manual){
   return (!entry.p||equal(entry.p,p))&&Object.entries(entry.orders).every(([i,o])=>equal(o,manual[i]))
 }
 function issue(s,desk,key,proposal){
   const {p,manual,replies}=desk
   if(s.end||!s.t||!/^[012]$/.test(key)||replies[key])throw Error('本电无法重复批复')
   const {orders,comment}=proposal
   for(const entry of Object.values(replies)){
     if(entry.p&&proposal.p)throw Error('已有批复指定全军方针，请先撤回原批复。')
     for(const i in orders)if(owns(entry.orders,i))throw Error(s.units[i].leader+'部已有批复，请先撤回原批复或另选部队。')
   }
   const next={p:proposal.p||p,manual:{...manual,...orders}}
   G.plan(s,next.p,next.manual)
   const old=Object.fromEntries(Object.keys(orders).map(i=>[i,manual[i]||null]))
   const entry={orders,comment,old,...(proposal.p?{p:proposal.p,oldPolicy:p}:{})}
   return {...next,replies:{...replies,[key]:entry}}
 }
 function withdraw(s,desk,key){
   const entry=desk.replies[key]
   if(!entry||!matches(entry,desk.p,desk.manual))throw Error('这封来电的部署已经改变')
   const replies={...desk.replies},manual={...desk.manual},p=entry.oldPolicy||desk.p
   for(const [i,o] of Object.entries(entry.old)){
     if(o)manual[i]=o
     else delete manual[i]
   }
   delete replies[key]
   G.plan(s,p,manual)
   return {p,manual,replies}
 }
 // 自动存档中的待签批复可撤回。读入时同时验证现令、撤回后的原令。
 function validDesk(s,desk){
   try{
     if(!desk||!s.t||s.end||typeof desk.manual!=='object'||!desk.manual)return false
     const {p,manual,replies}=desk
     G.plan(s,p,manual)
     if(!Object.keys(replies).length)return false
     const used=new Set()
     for(const [k,e] of Object.entries(replies)){
       if(!/^[012]$/.test(k)||typeof e.comment!=='string'||e.comment.length>1500||!matches(e,p,manual))return false
       if(!!e.p!==!!e.oldPolicy||Object.keys(e.orders).join()!==Object.keys(e.old).join())return false
       for(const name of [...Object.keys(e.orders),...(e.p?['policy']:[])]){
         if(used.has(name))return false
         used.add(name)
       }
       withdraw(s,desk,k)
     }
     return true
   }catch{return false}
 }
 return {choices,custom,issue,withdraw,matches,validDesk,equal}
})(...(typeof module!=='undefined'?[require('./campaign'),require('./intent')]:[Game,Intent]))
if(typeof module!=='undefined')module.exports=Replies
