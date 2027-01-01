// 战役方向沿用《剿匪风云》的周界。这里只产生未点名部队的建议令，改色仍需实际交战。
const Theater=((W,Infra)=>{
 const {cities:C,byName:N}=W
 const modern=s=>s.t>=(s.classicWeeks||0)
 const ids=text=>text.split(' ').map(n=>N[n].id)
 const north=c=>c.zone==='东北'||c.zone==='华北'
 const outside=c=>c.zone==='东北'||['通辽','海拉尔','赤峰'].includes(c.name)
 const columns=u=>u.i===16||u.i===23
 // 东北主力按在编的关外部队判断。隐蔽、整训和省际调动都不等于撤走。
 const northernGuard=s=>s.units.some(u=>u.red&&u.n>0&&columns(u)&&outside(C[u.loc]))
 const northRisk=s=>!modern(s)||s.t<(s.v2Weeks||0)?1:northernGuard(s)?0:.25
 const farWest=new Set(ids('大理 保山 腾冲'))
 const key={石家庄:69,延安:91,济南:115,锦州:119,长春:120,沈阳:121,徐州:123,天津:132,北平:133,南京:146,太原:146,武汉:148,西安:149,上海:150,青岛:152,广州:170,重庆:178,成都:179}
 const basinHeld=s=>!s.red[N.重庆.id]||!s.red[N.成都.id]
 const entry=c=>c.zone==='西南'?c.prov==='西藏'?163:170:c.zone==='华南'?c.prov==='海南'?177:146:0
 const landing=c=>['南京','上海','武汉','芜湖','杭州','九江','安庆','宜昌','苏州','无锡','万县'].includes(c.name)||['浙江','江西','湖南','福建'].includes(c.prov)||entry(c)>0
 const easternReady=s=>s.t>=131||s.neSince!=null&&s.t>=s.neSince+4
 const northSecure=s=>s.red[N.北平.id]&&s.red[N.天津.id]&&C.filter(c=>c.zone==='华北'&&s.red[c.id]).length>=15
 const supported=(s,c)=>c.links.some(k=>!s.red[k])
 function reserve(s,c){
   if(!modern(s))return 1
   const rear=supported(s,c),t=s.t
   if(c.name==='成都'&&t>=179&&t<183)return rear?1.7:1.15
   if(t<key[c.name])return rear?1.65:1.12
   if(t<entry(c))return rear?1.4:1.05
   return 1
 }
 function defer(s,c){
   if(c.zone==='台湾')return true
   if(farWest.has(c.id)&&basinHeld(s))return true
   const t=s.t
   if(t<entry(c))return true
   if(c.name==='重庆'&&t>=170&&s.red[N.万县.id]&&s.red[N.贵阳.id]&&!supported(s,c))return false
   if(t<key[c.name])return supported(s,c)||t<key[c.name]-2
   return t<146&&landing(c)
 }
 // 周初比较可战兵力。主力优势只改变是否主动追击，不给战斗结算额外加成。
 function advantage(s){
   if(s.t<27)return false
   let all=0,local=0
   for(const u of s.units){
     if(!u.n||u.fat>=58||u.mor<44||u.hidden&&u.stay)continue
     const n=u.red?u.n:-u.n
     all+=n
     if(north(C[u.loc]))local+=n
   }
   return all>0||s.t>=115&&local>0
 }
 const sectors=[
   [115,'东北战场',c=>c.zone==='东北'],
   [132,'平津外围',c=>c.prov==='河北'||outside(c)&&c.zone==='华北'],
   [145,'山西战场',c=>c.prov==='山西'],
   [148,'胶济线',c=>c.prov==='山东'],
   [152,'绥远方向',c=>c.name==='归绥'||c.name==='包头']
 ].map(([from,title,where])=>({from,title,goals:C.filter(where).map(c=>c.id)}))
 // 按道路长度、必经敌城数和路面损毁依次比较。途经敌占区时只向第一座敌城下令。
 function corridor(s,goal,allowed){
   const queue=[goal],via=new Map([[goal,{d:0,foes:0,cost:0}]])
   for(const id of queue){
     const tail=via.get(id),d=tail.d+1
     const foes=tail.foes+Number(!s.red[id]),cost=tail.cost+Infra.aversion(s,id)
     for(const k of C[id].links){
       if(allowed&&!allowed(C[k]))continue
       const old=via.get(k)
       if(old&&(old.d<d||old.foes<foes||old.foes===foes&&(s.red[old.next]>s.red[id]||s.red[old.next]===s.red[id]&&old.cost<=cost)))continue
       if(!old)queue.push(k)
       via.set(k,{next:id,d,foes,cost})
     }
   }
   return via
 }
 // 战役窗口同时允许几条战线推进。只分配实际能到达、没有另领命令的部队。
 function tasks(s,p,manual,api){
   const assigned={},t=s.t,superior=advantage(s)
   const result={assigned,superior}
   if(!modern(s)||t<52||p.goal!=null||p.z==='全军'&&['hold','disperse'].includes(p.act))return result
   const army=api.live(s).filter(u=>!manual[u.i]&&!(u.hidden&&u.stay)&&!['hold','disperse'].includes(api.directive(u,p)))
   const covered=new Set()
   function direct(title,goals,max,range,prefer=[],exclusive=false){
     const list=goals.filter(k=>!s.red[k]&&!covered.has(k))
     if(!list.length)return
     const target=list[0],local=outside(C[target])
     const via=corridor(s,target,local&&t<131?outside:null)
     const choices=[]
     for(const u of army){
       const r=via.get(u.loc)
       if(assigned[u.i]||!r||r.d>range||exclusive&&!prefer.includes(u.i))continue
       if(columns(u)&&!local&&!easternReady(s)&&outside(C[u.loc]))continue
       if(!s.red[u.loc]&&u.loc!==target)continue
       const fatigue=u.fat>=58||u.mor<44
       const score=r.d+r.foes*.8+(fatigue?2:0)-(prefer.includes(u.i)?2.4:0)-Math.min(u.n,160)/120
       choices.push({u,score,fatigue})
     }
     choices.sort((a,b)=>a.score-b.score)
     const attacks=new Map()
     for(const {u,fatigue} of choices.slice(0,max)){
       let id=u.loc,next
       const paths=api.paths(s,u)
       while(s.red[id]&&id!==target){
         const k=via.get(id)?.next
         if(k==null)break
         if(!s.red[k]){id=k;break}
         if(!paths.moves.has(k))break
         next=id=k
       }
       let o
       if(fatigue)o={act:'rest'}
       else if(!s.red[id]&&paths.targets.has(id)&&(!defer(s,C[id])||id===target&&t>=key[C[id].name]-2)){
         if(!defer(s,C[id])){
           if(!attacks.has(id))attacks.set(id,[])
           attacks.get(id).push(u)
         }
         o={act:'siege',target:id}
       }else if(next!=null)o={act:'move',target:next}
       else if(id===target&&s.red[u.loc])o={act:u.fat?'rest':'guard'}
       if(o)assigned[u.i]={o,title,goal:target}
     }
     for(const [id,team] of attacks){
       const f=api.forecast(s,team,id,p)
       const assault=f.chance>=(t>=115?54:62)||f.ring>=5
       for(const u of team){
         if(assault)assigned[u.i].o={act:'strike',target:id}
       }
       covered.add(id)
     }
   }
   const directNames=(title,names,...args)=>direct(title,ids(names),...args)
   if(t>=52&&t<66)directNames('挺进中原','商丘 淮北 阜阳 宣化店',1,6,[17],true)
   if(t>=62&&t<94)directNames('石家庄战役','石家庄',3,9,[17,22,25])
   if(t>=88&&t<110)directNames('转战陕北','延安 绥德',2,7,[21,24])
   if(t>=112&&t<124)directNames('济南战役','济南',2,5,[18,25])
   if(t>=115&&t<131){
     const split=t>=120&&!s.red[N.沈阳.id]&&(!s.red[N.锦州.id]||!s.red[N.长春.id])
     directNames('辽沈战役','锦州 长春 沈阳',split?1:2,7,[16,23])
     if(split)directNames('辽沈战役','沈阳 长春 锦州',2,6,[16,23])
   }
   if(t>=122&&t<137)directNames('淮海战役','徐州 宿县 蚌埠',3,6,[17,18,19])
   if(t>=128&&t<141)directNames('平津战役','天津 北平 张家口',3,7,[16,23,22])
   if(t>=135&&t<158)directNames(t<146?'江北集结':'渡江战役','南京 上海 杭州',3,12,[18,19])
   if(t>=138&&t<162)directNames(t<148?'江汉集结':'江汉方向','武汉 长沙 南昌',2,12,[16,23])
   for(const sector of sectors){
     if(t<sector.from)continue
     const left=sector.goals.filter(k=>!s.red[k]&&(!defer(s,C[k])||t>=key[C[k].name]-4))
     if(left.length){
       direct(sector.title,left,t>=145||superior?2:1,t>=131?30:14)
       if(t>=148&&left.length>1)direct(sector.title,left.slice(1),2,18)
     }
   }
   if(t>=149&&t<166)directNames('西北方向','西安 兰州 西宁 银川',2,7,[21,24])
   if(t>=166&&t<181)directNames('华南方向','广州 南宁',2,7,[16,23])
   if(t>=170&&basinHeld(s)){
     if(t<178)directNames('入川通道','贵阳 遵义 万县 宜宾',2,6,[17,20])
     if(t>=175)directNames('成渝战役','重庆 成都',3,9,[17,20,26])
   }
   if(t>=161){
     directNames('西部纵深','拉萨 日喀则 江孜 昌都',2,12,[21,24])
     directNames('沿海推进','湛江 海口 儋州 琼海 崖县',2,10,[16,23])
     directNames('滇南方向','曲靖 昆明 大理 保山 腾冲',2,8,[17,26])
   }
   return result
 }
 return {modern,north,outside,columns,northernGuard,northRisk,farWest,basinHeld,landing,easternReady,northSecure,reserve,defer,advantage,sectors,corridor,tasks}
})(...(typeof module!=='undefined'?[require('./world'),require('./facilities')]:[World,Facilities]))
if(typeof module!=='undefined')module.exports=Theater
