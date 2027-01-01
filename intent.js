// 本机核对整份草案。先识别战区、部队和意图，再按最终方针预演本周能执行的一步。
const Intent=((G,W,F)=>{
 const attack=/发动进攻|发起进攻|进攻|攻击|出击|攻打|强攻|攻取|攻克|攻占|攻下|解放|夺取|夺回|收复|拿下|打下|反攻|反击|猛攻|总攻|突击|打击|消灭|歼灭|全歼|围歼|聚歼|追歼|剿灭|清剿|击溃|消滅|殲滅/
 const unitWords=[
   ['breakout',/分路突围|突围/],['infiltrate',/潜行|渗透|潜入/],['hide',/隐蔽|隐藏|隐伏|潜伏/],
   ['raid',/袭扰|游击|袭击|破袭/],['siege',/围城打援|围城|合围|包围|围困|围攻/],
   ['guard',/固守|驻守|坚守|防御/],['rest',/整训|休整|整补|扩编|补充/],
   ['move',/移动|转移|调往|开赴|增援|行军|调防|驰援|撤到|撤退|进驻/],
   ['strike',attack]
 ]
 const policyWords=[
   ['guns',/炮兵|练炮|重炮/],['supply',/支前|筹粮|筹集军需|筹款/],['train',/扩军整训|整训|扩军|整补|休整/],
   ['mobile',/运动歼敌|运动|歼敌|游击|袭扰/],['disperse',/避强转移|转移|撤退|突围|避强/],['siege',/围城打援|围城|打援|围困|合围|包围/],
   ['hold',/坚守|固守|防御/],['assault',attack]
 ]
 const condition=/(?:如果|若是|若|当|如|在|待|遇)?(?:(?:战局|局势|形势|局面|战况|条件|情况|时机|战机)(?:对我军?|比较|较为)?有利|有利(?:的)?(?:战局|局势|形势|局面|战况|条件|情况|时机|战机)?|有(?:机会|把握|胜算|战机)|条件允许|时机成熟)(?:的情况下|的条件下|之下|时机|的时候|时|下)?(?:再|则|就)?|伺机|择机|相机|见机|视情(?:况)?|寻找战机/
 const foe=/国民党军队?|国民党部队|国民党守军|国军|敌方部队|敌军|敌人|敌兵|敌部|守敌|驻军|守军|驻敌|蒋军|敌寇|敌/
 function parse(s,text,policy,draft=G.continuing(s)){
   let p=policy,strategic=false
   const manual={...draft},seen=new Set(),messages=[]
   const lines=text.normalize('NFKC').replace(/[^\S\n\r]/g,'')
     .replace(/(时|下|则|战机|有利|时候),(?=主动|自行|自主|进攻|出击|攻击|歼灭|消灭|围歼|再|就)/g,'$1')
     .split(/[。;,\n\r]+/).filter(Boolean)
   if(!lines.length)throw Error('请先写下军令')
   for(const raw of lines){
     const error=m=>{throw Error('「'+raw+'」'+m)}
     if(/不|取消|禁止|切勿|勿|不要|停止|放弃|避免|暂缓|莫要/.test(raw))error('请直接写出要执行的动作')
     const line=raw.replaceAll('北京','北平').replaceAll('肖劲光','萧劲光').replace(/[!！]+$/,'')
     const u0=G.live(s).filter(u=>line.includes(u.leader))
     let rest=line
     if(!u0.length){
       const matches=G.live(s).filter(u=>line.includes(u.name)).sort((a,b)=>b.name.length-a.name.length)
       if(matches.length)u0.push(...matches.filter(u=>u.name===matches[0].name))
     }
     if(u0.length>1)error('请分行点名，每行只指挥一部')
     const u=u0[0]
     if(u)rest=rest.replace(u.leader,'').replace(u.name,'')
     if(!u&&(s.units.some(v=>!v.red&&(line.includes(v.leader)||line.includes(v.name)))||/^(?:命令|令)?(?:国军|敌军|国民党军)/.test(line)))error('不能指挥国军')
     const cities=G.ground.filter(c=>rest.includes(c.name))
     if(cities.length>1)error('只需写目标地名')
     const c=cities[0],z=G.regions.find(k=>rest.includes(k))
     if(c&&z&&c.zone!==z)error(c.name+'位于'+c.zone+'战区')
     if(c)rest=rest.replace(c.name+'市','').replace(c.name,'')
     if(z)rest=rest.replace(z,'')
     const cautious=condition.test(rest)
     rest=rest.replace(condition,'').replace(/(?:进攻|攻击|攻打)并(?:歼灭|消灭)/,'歼灭')
     if(u)rest=rest.replace(/(?:运动)?歼敌/,'歼灭敌军')
     if(attack.test(rest)&&foe.test(rest))rest=rest.replace(/驻守(?:在|于)?/,'驻')
     const verbs=(u?unitWords:policyWords).filter(([,re])=>re.test(rest))
     if(verbs.length!==1)error('请给出一个明确的动作')
     const [act,re]=verbs[0]
     if(cautious&&act!=='strike')error('择机进攻请点名一支我军部队')
     const enemy=foe.test(rest)
     if(!u&&/^(?:国军|敌军|国民党军)/.test(rest))error('不能指挥国军')
     let remain=rest.replace(re,'')
     if(['strike','assault','siege','raid'].includes(act)){
       remain=remain.replace(foe,'').replace(/主动|自主|自行|发起|发动|驻扎在|驻扎|驻|残部|残余|当地|该地|全部|一带|地区|境内|附近|方面|守备|所部|等$/g,'')
     }
     remain=remain.replace(/毛主席|中央军委|全军|军委|战区|方向|命令|指示|部队|立即|原地|就地|主力|向|到|令|部|在|对|往|去|请|率|的|集中|兵力|大力|发展|动员|要地|打援|歼敌|扩军|避强/g,'')
     if(remain)error('未能识别“'+remain+'”，请核对部队、动作和目标')
     if(u){
       if(seen.has(u.i))error('同一部队每周只能执行一项命令')
       let o={act}
       if(act==='strike'){
         if(c&&s.red[c.id])error(c.name+'已由我军掌握，请改选敌占据点')
         if(c&&!cautious&&G.paths(s,u).targets.has(c.id))o.target=c.id
         else if(c)o={act:'advance',goal:c.id,cautious}
         else if(z||enemy||cautious||/主动出击/.test(rest)){
           const zone=z||G.region(u)
           if(!G.ground.some(a=>a.zone===zone&&!s.red[a.id]))error(zone+'已无敌占据点')
           o={act:'advance',z:zone,cautious}
         }else error('请指定目标城市或战区')
       }else if(G.hit(act)||['move','infiltrate'].includes(act)){
         if(!c)error('请指定目标城市')
         o.target=c.id
       }else if(c&&c.id!==u.loc)error('此命令只用于本部驻地')
       if(!G.valid(s,u,o))error('目标或路线不可行，可从部队页选择')
       seen.add(u.i);manual[u.i]=o
       messages.push({u,o})
     }else{
       if(strategic)error('每周只选一项大战略方针')
       p={act,z:z||c?.zone||'全军'}
       if(c){
         if(!['mobile','siege','assault'].includes(act))error('请指定战区或全军')
         p.goal=c.id
       }
       const msg=G.checkStrategy(s,p)
       if(msg)error(msg)
       messages.push(p.z+' · '+F.policies[act][0]+(c?' · '+c.name:''))
       strategic=true
     }
   }
   const b=G.plan(s,p,manual)
   const explain=m=>{
     if(typeof m==='string')return m
     const {u,o}=m,task=b.tasks[u.i]
     const title=u.leader+' · '+G.describe(o)
     if(o.act==='advance')return title+'（持续）\n本周'+G.describe(task.o)+' · '+task.why
     if(o.act==='strike')return title+' · 预计胜算 '+b.battles[o.target].chance+'%'
     return title
   }
   return {p,manual,messages:messages.map(m=>G.label(s,explain(m)))}
 }
 return {parse}
})(...(typeof module!='undefined'?[require('./campaign'),require('./world'),require('./fronts')]:[Game,World,Fronts]))
if(typeof module!='undefined')module.exports=Intent
