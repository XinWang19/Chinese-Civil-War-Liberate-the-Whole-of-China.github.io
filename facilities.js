// 城市节点兼指周边地区。设施按周结算，在敌我之间易手不会重置。
const Facilities=(W=>{
 const riverWeek=37 // 1946.06.29 起算，1947.03.15 合龙
 const floodplain=new Set(['郑州','开封','阜阳','蚌埠','淮阴'].map(name=>W.byName[name].id))
 const flood=(t,id)=>t<riverWeek&&floodplain.has(id)
 const floor=(t,id)=>flood(t,id)?12:0
 const initial=t=>W.cities.map(c=>floor(t,c.id))
 const rating=value=>value>=60?'重损':value>=30?'中损':value?'轻损':'完好'
 function aversion(s,id){
   const damage=s.damage[id]
   return damage<60?0:.35+(damage-60)/100
 }
 function motionRisk(s,from,to){
   const damage=Math.max(s.damage[from],s.damage[to])
   return damage<60?0:15+Math.round((damage-60)*.75)
 }
 function weekly(s){
   // 机动按周初路况判断。同一地的反复争夺累加，周末一次结算。
   const hits=new Map()
   function battle(id,value){
     hits.set(id,(hits.get(id)||0)+value)
   }
   function finish(){
     const damaged=[]
     let repaired=0
     for(const c of W.cities){
       const id=c.id,old=s.damage[id]
       const next=hits.has(id)?Math.min(100,old+hits.get(id)):Math.max(floor(s.t+1,id),old-2)
       s.damage[id]=next
       if(next>old)damaged.push([id,old,next])
       if(next<old)repaired++
     }
     if(damaged.length||repaired)return {damaged,repaired}
   }
   return {battle,finish}
 }
 return {riverWeek,flood,initial,rating,weekly,aversion,motionRisk}
})(typeof module!=='undefined'?require('./world'):World)
if(typeof module!=='undefined')module.exports=Facilities
