// 每周结算后才记入大事。日历事件保留准确日，战局事件取实际达成条件的周末。
const Chronicle=(()=>{
 const week=day=>Math.ceil((Date.parse(day.replaceAll('.','-')+'T00:00:00Z')-Date.UTC(1946,5,29))/604800000)
 const label=(v,text)=>v.annals?.capital?text.replaceAll('北平','北京'):text
 const entries=[
   ['declaration','1947.10.10','解放军总部发表宣言','总部电',
    '中国人民解放军总部发表宣言，把解放全中国的目标传达到各部。各野战军的战报陆续送达军委，地图上标着各路主力的进军方向。'],
   ['appeal','1948.04.30','中共中央发布“五一口号”','中央电',
    '中共中央提出召开新的政治协商会议，商讨成立民主联合政府。各民主党派和无党派民主人士陆续响应，协商建国的筹备工作由此展开。'],
   ['beiping',null,'北平解放','平津前线',
    '北平的城防已经移交我军。军委收到城内来电，接管工作从车站、电台和供水供电设施开始。'],
   ['plenum','1949.03.05','中共七届二中全会召开','中央电',
    '会议讨论工作重心从乡村转向城市。接管城市后，维持交通、恢复生产和保障居民生活，也成了各地接管人员的任务。'],
   ['nanjing',null,'南京解放','南京前线',
    '我军已进驻南京。前线电台重新接通市区线路，江南各路部队继续报告行军位置。'],
   ['cppcc','1949.09.21','中国人民政治协商会议开幕','北平电',
    '中国人民政治协商会议第一届全体会议在北平开幕。与会代表共同商议新中国的国家制度、国都和国旗，并筹组中央人民政府。'],
   ['capital','1949.09.27','定都北京，确定国旗','政协决议',
    '会议决定以北平为首都，即日起改名北京，国旗采用五星红旗。军委地图随即更新。'],
   ['charter','1949.09.29','通过《共同纲领》','政协决议',
    '政协第一届全体会议通过《共同纲领》，规定新中国的国家性质、政权组织和基本政策。'],
   ['waiting',null,'建国筹备 · 静候首都战报','军委简报',
    '本局首都仍在国军手中，典礼暂缓。军委将在我军取得该城后的首个结算日补发有关公报。'],
   ['founding','1949.10.01','中华人民共和国成立','开国大典',
    '下午三时，北京天安门广场举行开国大典。毛泽东在城楼上宣告中华人民共和国中央人民政府成立，按动电钮，五星红旗升起。五十四门礼炮齐鸣二十八响，随后举行阅兵和群众游行。'],
   ['holiday','1949.12.02','确定国庆日','中央人民政府',
    '中央人民政府委员会通过决议，从一九五〇年起，每年十月一日为中华人民共和国国庆日。']
 ].map(([id,day,title,from,body])=>({id,day,title,from,body,due:day?week(day):null}))
 const openingWeek=week('1949.10.01')
 const inCapital=new Set(['cppcc','capital','charter','founding'])
 function record(s,a,R){
   const owns=name=>s.red[R.N[name].id]
   const victory=s.end==='大陆全境解放'
   if(s.end&&!victory)return
   for(const e of entries){
     if(s.annals?.[e.id])continue
     const after=victory&&e.id==='founding'&&s.t<e.due
     if(!after&&e.due!=null&&s.t<e.due)continue
     if(e.id==='beiping'&&!owns('北平')||e.id==='nanjing'&&!owns('南京'))continue
     if(inCapital.has(e.id)&&!owns('北平'))continue
     if(e.id==='waiting'&&(s.t!==openingWeek||owns('北平')))continue
     if(e.id==='holiday'&&!s.annals?.founding)continue
     const now=R.date(s.t)
     const delayed=!after&&e.due!=null&&(s.t>e.due||
       inCapital.has(e.id)&&a.taken.includes(R.N.北平.id)&&e.day<now)
     const date=e.day&&!delayed?e.day:now
     const detail={...e,date,after,delayed}
     if(e.id==='beiping'&&!a.battles.some(b=>b.id===R.N.北平.id&&b.peaceful)){
       detail.body='我军已进入北平，城防交接正在进行。各部奉命保护城内文物和公共设施，接管人员正赶赴车站和电台。'
     }
     if(e.id==='plenum'&&owns('石家庄'))detail.from='西柏坡电'
     if(e.id==='founding'&&delayed)detail.body='北京天安门广场举行开国大典。毛泽东在天安门城楼上宣告中华人民共和国中央人民政府成立，五星红旗在广场升起。'
     if(e.id==='holiday'&&delayed)detail.body='中央人民政府委员会通过决议，确定每年十月一日为中华人民共和国国庆日。'
     ;(s.annals??={})[e.id]=s.t
     ;(a.events??=[]).push(detail)
   }
   if(a.events)a.news.unshift(...a.events.map(e=>e.title).reverse())
 }
 return {record,label}
})()
if(typeof module!=='undefined')module.exports=Chronicle
