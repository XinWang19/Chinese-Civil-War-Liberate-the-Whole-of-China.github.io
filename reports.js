// 根据该周已结算的记录拟电。只读周初、周末及上一周，回看旧报不引用后来的情报。
const Reports=(G=>{
 const {C,live,exits,major,hub,intel}=G
 function people(n){
   if(n>=1000)return G.num(n)+'人'
   const digits='零一二三四五六七八九',wan=Math.floor(n/10),tens=Math.floor(wan/10)
   const high=tens?(tens>1?digits[tens]:'')+'十':''
   return high+(wan%10?digits[wan%10]:'')+(wan?'万':'')+(n%10?digits[n%10]+'千':'')+'人'
 }
 const sender=u=>u.name+' · '+u.leader+'部'
 const fateText=fate=>fate==='逃跑'?'脱逃，去向未明':fate
 // 只查该周末能看到的残部。不以部队转运人员赴台推断主官也已赴台。
 function retreats(a,end,id){
   if(!a.battles.some(r=>r.red&&r.win&&!r.peaceful&&r.id===id))return []
   return G.at(a.frame,id,false).flatMap(before=>{
     const u=end.units[before.i]
     if(!u.n||u.loc===id)return []
     const where=G.visible(end,u)?'退至'+G.label(a.frame,C[u.loc].name):'撤出，去向待查'
     return [before.leader+'率余部'+where]
   })
 }
 function fateNotice(a,site){
   const byFate=new Map()
   for(const f of site.officers){
     if(!byFate.has(f.fate))byFate.set(f.fate,[])
     byFate.get(f.fate).push(a.frame.units[f.i].leader)
   }
   return [...byFate].map(([fate,leaders])=>leaders.join('、')+fateText(fate)+'。').join('')
 }
 function actionReport(a,site){
   const place=G.label(a.frame,C[site.id].name)
   const leaders=site.who.map(i=>a.frame.units[i].leader+'部')
   const who=leaders.length>3?leaders.slice(0,2).join('、')+'等'+leaders.length+'部':leaders.join('、')
   const action=a.battles.find(r=>r.red&&r.id===site.id)
   const where=action?.win&&!action.peaceful?'攻克'+place:'在'+place+'一带作战'
   const count=site.officers.length
   const result=site.disarmed?'敌军退路被截，余部'+people(site.disarmed)+'放下武器。':''
   const own=action?.ours?'我攻城部队减员'+people(action.ours)+'。':''
   return (who||'我军')+where+'，成建制歼灭敌军'+count+'部，计约'+people(site.n)+'。'+result+own
 }
 function week(a,end,previous){
   const v=a.frame,army=live(v),inbox=[]
   const place=id=>G.label(v,C[id].name)
   const list=ids=>[...new Set(ids)].map(place).join('、')
   const names=ids=>ids.map(i=>v.units[i].leader+'部').join('、')
   const pick=(id,...lines)=>lines[(v.t+id)%lines.length]
   // 点名部队、重大伤亡和主战场优先。同一地点只摘一份，其他战果仍见逐项记录。
   function file(score,kind,id,units,title,from,body,requests=[]){
     const named=units.some(i=>a.manual[i])
     inbox.push({score:score+(named?80:0),kind,id,units,title,from,body,requests})
   }
   function nextOrder(i,id){
     const o=a.manual[i]
     if(o?.act!=='advance'||!end.units[i].n||end.end)return ''
     if(o.goal!=null&&o.goal!==id&&!G.complete(end,o))
       return v.units[i].leader+'部仍奉命向'+place(o.goal)+'推进。'
     return ''
   }
   function losses(r){
     const ours=r.ours?'此役我部减员'+people(r.ours)+'。':''
     if(r.ours>=8)return ours+pick(r.id,'各团正按花名册逐连清点，伤病、失联人数待分报。','请后方增派担架队，沿途各站预备热水和铺草。')
     if(r.theirs)return ours+'据前沿估计，敌机动部队交战减员约'+people(r.theirs)+'。'
     return ours
   }
   function battle(r){
     const {id,win,peaceful}=r,c=C[id],city=place(id),ours=r.red?r.who:r.defenders
     const from=ours.length===1?sender(v.units[ours[0]]):c.zone+'前线指挥所'
     const force=ours.length>3?names(ours.slice(0,2))+'等'+ours.length+'部':names(ours)
     const score=37+(major(c)?10:0)+(peaceful?22:0)+Math.min(r.ours,18)+Math.min(r.theirs,10)
     const last=previous?.battles.find(x=>x.id===id)
     let title,body
     if(r.red){
       const origins=ours.map(i=>v.units[i].loc).filter(k=>k!==id)
       const via=ours.length===1?G.route(v,v.units[ours[0]],a.orders[ours[0]]).slice(0,-1):[]
       const march=origins.length===ours.length?'由'+list(origins)+(via.length?'经'+list(via):'出动')+'，':''
       const joint=ours.length>1?'合攻':'进攻'
       const repeat=last?.red&&!last.win?'再度':last&&!last.red&&!last.win?'回师':''
       if(peaceful){
         title=city+'和平解放'
         body=city+'守军接受改编，'+force+'已进城接防。'+
           (r.theirs?'据交接名册，守军约'+people(r.theirs)+'。':'')+
           '城防图、印信和仓库清册分项点交。请调友军接防，准我部就地整补。'
       }else if(win){
         title=(last&&!last.red&&!last.win?'收复':'攻克')+city
         const site=a.annihilations?.find(b=>b.id===id)
         const confirmed=site?'歼敌约'+people(site.n)+'。'+fateNotice(a,site):''
         const handover=hub(c)?'兵站人员正在核收仓粮，沿途粮车可向此地接运。':
           major(c)?'接防各部已分头看守电厂、水厂和仓库，等候接管。':
           pick(id,'各营正清点缴获，枪械、弹药分开造册。','先头部队已到城内，电话班正往前架线。','城内各处仓库已派人看守，所存粮秣尚待清点。')
         const entry=last&&!last.red&&!last.win?'夺回'+city+'，上周丢失的阵地已收复。':
           v.siege[id]>=3?'突破守军防线，围困多时的'+city+'已告攻克。':
           ours.some(i=>v.units[i].hidden)?'由隐蔽处发起突击，现已占领'+city+'。':
           pick(id,'攻入'+city+'，城防现归我掌握。','攻克'+city+'，各营正分区接防。','已占领'+city+'，入城部队正收拢建制。')
         body=force+march+(ours.length>1?'合力':'')+entry+confirmed+losses(site?{...r,theirs:0}:r)
         body+=ours.map(i=>nextOrder(i,id)).find(Boolean)||(r.ours>=8?'':handover)
       }else{
         title=city+'攻坚未克'
         const obstacle=r.wall&&v.guns<65?'敌堡火力未能压住，步兵请求炮火支援。':
           r.large&&v.coord<65?'当面敌军兵力雄厚，各部接合处联络不畅。':
           v.stock<8?'前方粮弹接济不上，请军委催运。':
           pick(id,'前沿仍受守军火力封锁。','各部已停止强攻，正在清点人员。','城外阵地反复争夺，城内仍由敌军把守。')
         body=force+march+repeat+joint+city+'未克。'+obstacle+losses(r)
         if(r.ours<8)body+=exits(end,id,false).length?'请示可否先围困守军，待整补后再攻。':'周围各路已断，守敌已无外援通路。'
       }
     }else{
       const enemy=v.units[r.who[0]],base=place(enemy.loc)
       const approach='敌'+enemy.leader+'部由'+base+'向'+city+'进犯。'
       if(win){
         title='守住'+city
         body=approach+(force||'当地守备部队')+'击退来敌，阵地仍在我手。'+losses(r)
         if(r.ours<8)body+=pick(id,'各连正补修掩体，担架队留在前沿待命。','缴来的枪弹已交各连补用，数目另报。','入夜按班轮换，电话线沿阵地重新架设。')
       }else{
         title=city+'失守'
         const remaining=ours.map(i=>end.units[i]).filter(u=>u.n)
         const back=remaining.filter(u=>u.loc!==id)
         const cut=remaining.filter(u=>u.loc===id)
         body=approach+(last?.red&&last.win?'上周收复的'+city+'又告失守。':city+'已为敌占。')
         if(back.length)body+=names(back.map(u=>u.i))+'现已转至'+list(back.map(u=>u.loc))+'。'
         if(cut.length)body+=names(cut.map(u=>u.i))+'退路被截，'+(cut.every(u=>u.hidden)?'已就地隐蔽。':'仍在当地，急盼接应。')
         if(ours.length&&!remaining.length)body+=force+'已无成建制部队可报。'
         if(!ours.length)body+=pick(id,'此役由地方部队守城，机动部队未参战。','当地守备部队未能守住城防，损失尚待查明。','地方部队独力守城，城内联络现已中断。')
         body+=losses(r)
       }
     }
     const active=ours.map(i=>end.units[i]).filter(u=>u.n)
     const requests=[]
     if(win){
       if(!peaceful)body+=exits(end,id,false).length?'请调一部增援'+city+'，接替我部警戒。':'请示能否留驻整补。'
       requests.push('aid','rest','guard')
     }else if(active.length){
       const rear=active.find(u=>end.red[u.loc])
       if(r.red){
         if(r.ours>=8||active.some(u=>u.fat>=45))body+='请准我部休整一周。'
         requests.push('rest','siege','aid')
         if(r.wall&&v.guns<65)requests.push('guns')
         if(v.stock<8)requests.push('supply')
       }else if(rear){
         body+='请调友军增援'+place(rear.loc)+'，掩护收容。'
         requests.push('aid','guard','rest')
       }else requests.push('hide','move')
     }
     file(score,peaceful?'接防':win?'战况':'急电',id,ours,title,from,body,requests)
   }
   for(const r of a.battles)battle(r)

   for(const u of army){
     const i=u.i,o=a.orders[i],now=end.units[i],id=o.target??now.loc,city=place(id),who=u.leader+'部'
     if(o.act==='breakout'){
       const routes=[i,26,27],columns=routes.map(k=>end.units[k])
       const positions=columns.map((x,j)=>x.leader+(j===2?'旅':'部')+['已抵','转至','进至'][j]+place(x.loc)).join('，')
       const seen=columns.filter(x=>!x.hidden)
       const contact=seen.length?names(seen.map(x=>x.i))+'行踪已露，请注意接应。':'三路均已隐蔽。各部按约定时刻通报，掉队人员由沿途交通站收容。'
       file(75,'急电',u.loc,routes,place(u.loc)+'分路突围',u.name,'奉令分路突围。'+positions+'。'+contact+'请示各部是否就地隐蔽待命。',['hide','rest'])
     }
     if(o.act==='siege'&&!a.battles.some(r=>r.id===id)){
       const roads=exits(end,id,false)
       const ring=!roads.length?'外围各路已断，守敌已无通路可退。':roads.length===1?
         '仅通往'+place(roads[0])+'一路仍在敌手，尚不能报合围。':
         '通往'+list(roads.slice(0,2))+'等处的道路仍在敌手，须防援敌。'
       const line=end.siege[id]>=4?
         pick(id,'阵地已推近城沿，请示继续围困还是发起总攻。','请示能否继续围城，争取守军放下武器。'):
         pick(id,'民工夜间把粮送到围城各部，空车接运伤员。','各营轮班挖交通壕，粮秣仍由后方分段接送。','野战电话已通到前沿，另留通信员徒步传递急件。')
       file(23+end.siege[id]*2,'围城',id,[i],city+'外围情况',sender(u),
         who+(v.siege[id]?'继续围困':'奉命围困')+city+'。'+ring+line,['siege','strike','rest'])
     }
     if(o.act==='move'&&now.n){
       const path=G.route(v,u,o)
       const via=path.length>1?'，经'+list(path.slice(0,-1)):''
       const arrived=now.loc===id
       const delay=now.fat>=45?'行军掉队的战士陆续赶上，请准就地歇脚，待后队收拢。':
         path.some(k=>v.damage[k]>=60)?'沿途道路破坏严重，辎重须分段转运。':
         pick(id,'宿营地按连分派，后续粮车凭路条交接。','前队到站即派人回迎辎重，沿途留有路标。','各营正清点人马，请将下一批粮秣送往新驻地。')
       const result=arrived?'到达'+city+'。'+delay:'到达'+city+'后又转至'+place(now.loc)+'。'
       file(10+path.length*4+(now.fat>=45?8:0),'行军',id,[i],who+'转移',sender(u),
         who+'自'+place(u.loc)+'出发'+via+'，'+result+nextOrder(i,id),now.fat>=45?['rest','guard']:['guard','rest','supply'])
     }
     if((o.act==='hide'||o.act==='infiltrate'||/隐蔽失效/.test(now.signal))&&now.n){
       const location=place(now.loc)
       const lead=o.act==='infiltrate'?who+'由'+place(u.loc)+'潜行至'+location+'。':who+'现驻'+location+'一带。'
       const text=now.hidden?
         pick(i,'部队分散宿营，尚未暴露。电台只在约定时刻通报。','各部已隐蔽，炊事班分户做饭，联络员照旧往返。','我部仍未暴露。各连分散在村内，来往公文由交通员转送。'):
         (/搜索/.test(now.signal)?'经敌搜索，原隐蔽地点已暴露。':'未能隐蔽，行踪已为敌察知。')+'请示是否另择地点转移。'
       const score=!now.hidden?33:o.act==='infiltrate'?26:u.hidden?2:17
       file(score,now.hidden?'联络':'急电',now.loc,[i],who+(now.hidden?'隐蔽回电':'行踪暴露'),sender(u),lead+text,now.hidden?['hide','move']:['move','hide'])
     }
   }
   for(const r of a.raids||[]){
     const u=v.units[r.i],city=place(r.id)
     const result=r.loot?'缴获的军需物资已送回，枪械留队补用，余物交军需处清点。':
       '行动受挫，此次减员'+people(r.loss)+'。各连正分头收容失散人员。'
     file(31,'战况',r.id,[r.i],city+(r.loot?'袭扰得手':'袭扰受挫'),sender(u),
       u.leader+'部奉命袭扰'+city+'外围。'+result,['rest','hide'])
   }
   // 地方情报只引用本周末我方已能抵近侦察的目标，用地图相同的估算口径。
   for(const enemy of live(end,false)){
     const seen=intel(end,enemy)
     if(!seen?.grade)continue
     const id=enemy.loc,city=place(id)
     const nearby=live(end).filter(u=>u.loc===id||C[u.loc].links.includes(id))
     const scout=nearby.find(u=>u.hidden)||nearby[0]
     const arms=seen.eq[0]>=60?'枪械较齐':seen.eq[1]<50?'装备较差':'装备不一'
     const morale=seen.mor[1]<45?'士气低落':seen.mor[0]>=60?'士气尚盛':'士气难作准断'
     const strength='敌'+enemy.leader+'部约有'+people(seen.n)+'，'+arms+'，'+morale+'。'
     const before=v.units[enemy.i],moved=before.loc!==id&&intel(v,before)
     const caveat=moved?'上次在'+place(before.loc)+'见到该部，现已转至此地。':
       pick(id,'人数系按所见队伍估计，尚待复核。','各部番号尚在查对，所报数目仅供参酌。','此数只计该部，地方守备未列在内。')
     file(10+seen.grade*4+(moved?11:0)+(v.t+enemy.i)%6,'侦察',id,[],city+'敌情',scout.leader+'部侦察科',
       (scout.loc===id?'据当地侦察员报，':'据'+place(scout.loc)+'前哨报，')+city+'一带'+strength+caveat)
   }

   const worn=live(end).filter(u=>u.fat>=45).sort((x,y)=>y.fat-x.fat)
   const resting=army.filter(u=>a.orders[u.i].act==='rest'&&end.units[u.i].n&&u.fat>=30&&end.units[u.i].fat<u.fat)
     .sort((x,y)=>y.fat-x.fat)
   if(resting.length){
     const u=resting[0],now=end.units[u.i]
     file(15,'整训',now.loc,[u.i],place(now.loc)+'整补',sender(u),
       u.leader+'部奉命整训，现有'+people(now.n)+'。'+pick(u.i,'各连洗晒被服，军械员逐枪检查。','老战士分班带新兵，先练行军集合，再练实弹射击。','各营补做鞋袜，卫生员挨班检查脚伤。')+
       (now.fat>=45?'疲劳尚未消除，请缓调。':'体力已有恢复，下一步行动听候指示。'),['rest','guard'])
   }
   if(worn.length){
     const u=worn[0]
     file(25+Math.min(12,worn.length*3),'军务',u.loc,[u.i],place(u.loc)+'请休整',sender(u),
       '本部现驻'+place(u.loc)+'，实有'+people(u.n)+'。'+pick(u.i,'战士脚伤渐多，收容队尚在沿途接应。','各连报来，战士一停下便倚着背包打盹。','前队宿营时，后队往往还在路上。')+
       '如任务许可，请准短期休整，补齐鞋袜干粮。',['rest','guard','aid'])
   }
   const roads=a.works?.damaged.filter(([,old,n])=>n>=30&&n>old).sort((x,y)=>y[2]-x[2])
   if(roads?.length){
     const [id,,damage]=roads[0]
     file(damage>=60?35:18,'交通',id,[],place(id)+'道路受损','交通科',
       place(id)+'一带经反复争夺，路面、桥涵均有损坏。'+(damage>=60?'重车通过困难，运粮队请改用驮运。':'请各站备好木料和工具，先抢修险段。')+
       (end.red[id]?'担架队与粮车分时通行，免在路口拥挤。':'当地尚在敌手，通车日期无从估计。'))
   }
   const tight=end.stock<12
   const rear=a.p.act==='supply'?'各地支前队已把粮秣分批送到兵站。':a.loot?'本周缴获的物资已列入收支表。':'各站粮秣收支已核齐。'
   const ration=tight?(end.stock?'现存军需只余'+end.stock+'点':'库存军需已告罄')+'，请速动员支前，先接济前沿。':
     pick(v.t%5,'沿途设站换肩，回程担架就便接运伤病员。','各站按部队实有人数发粮，新到人员另造花名册。','粮食、被服分批起运，交接凭据随车带回。')
   file(tight?61:a.p.act==='supply'?28:9,'军需',null,[],tight?'前线催粮':'支前运输','军需处',rear+ration,['supply'])
   if(a.recruits){
     const text=a.integrated?'收编人员'+people(a.integrated)+'另造名册，分批补入各部。':''
     file(a.p.act==='train'||a.integrated>=10?30:8,'军务',null,[],'兵员补充','军务处',
       '本周动员新兵'+people(a.recruits)+'。'+text+pick(v.t%7,'各部请把识字和懂修枪的同志单列，分派到通信班和军械所。','各连按老带新编组，行军时新兵由老战士照应。','新兵已随队报到，家信由各连收齐，交交通站转寄。'))
   }
   const selected=[]
   for(const wire of inbox.sort((x,y)=>y.score-x.score)){
     if(selected.length===3)break
     if(selected.some(w=>(wire.id!=null&&w.id===wire.id)||wire.units.some(i=>w.units.includes(i))))continue
     if(selected.filter(w=>w.kind===wire.kind).length>=(['急电','战况'].includes(wire.kind)?2:1))continue
     selected.push(wire)
   }
   return selected
 }
 return {week,fateText,fateNotice,actionReport,retreats}
})(typeof module!=='undefined'?require('./campaign'):Game)
if(typeof module!=='undefined')module.exports=Reports
