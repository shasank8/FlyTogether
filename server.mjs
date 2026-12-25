import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomUUID as id} from 'node:crypto'
const port=process.env.FT_DB===':memory:'?4318:Number(process.env.FT_PORT||4317);const db=new DatabaseSync(process.env.FT_DB||'demo.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY,data TEXT)')
const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10)
const rights={Manager:'groups airlines support booking passengers',Support:'support',Finance:'status',Coordinator:'airlines groups',Custom:''}
const initial={users:{},staff:rights,logs:[],tickets:[],target:10,cap:30,fee:5,mode:'%',deposit:20,airlines:['IndiGo','Air India','Air India Express','Akasa Air','SpiceJet'],groups:['Bengaluru|New Delhi','Mumbai|Goa','Hyderabad|Mumbai','Chennai|Kolkata','Kochi|Bengaluru','Pune|Jaipur'].map((s,i)=>{
 const [from,to]=s.split('|')
 return {from,to,date:day(14+i),flex:2,time:'Any',air:'Any',base:[9,7,12,6,8,4][i],target:10,cap:30,estFare:[4250,3190,3480,4690,2490,3850][i],savePct:[18,22,16,15,20,14][i],id:'FT-'+(1048+i),members:[],quotes:[],stage:'Open',enquiry:i===2?'Automatic draft ready':''}
})}
// Supply sample estimates to older saved demos without changing any negotiated fare.
const samplePrices=new Map(initial.groups.map(({id,estFare,savePct})=>[id,{estFare,savePct}]))
const sessions=new Map()
const city=s=>({bangalore:'bengaluru',delhi:'new delhi'}[s.trim().toLowerCase()]||s.trim().toLowerCase())
function check(b,msg='Action unavailable. Check your details and current status.'){if(!b)throw Error(msg)}
const count=g=>g.base+g.members.filter(m=>!m.closed).reduce((n,m)=>n+m.names.length,0)
function processAction(d,p,key,res){
 let who=sessions.get(key),a=p.action
 const login=name=>{
 key=id();sessions.set(key,name);who=name
 res.setHeader('Set-Cookie','ft='+key+'; HttpOnly; SameSite=Strict; Path=/')
 }
 if(a==='login'){
 check(p.emailCode==='123456'&&p.mobileCode==='654321','Enter both demo codes.')
 check(/^\w[\w.-]{0,25}$/.test(p.alias),'Use a short fictional username.')
 const name='demo-'+p.alias.toLowerCase()
 d.users[name]??={name:p.name||p.alias,category:p.category,alerts:[],channels:'In-app'}
 login(name)
 }
 if(a==='staff'){check(p.role==='Owner'||Object.hasOwn(d.staff,p.role)&&d.staff[p.role]!==null);login(p.role)}
 if(a==='logout'){sessions.delete(key);who=null}
 const u=d.users[who],owner=who==='Owner',can=r=>owner||!!d.staff[who]?.split(' ').includes(r)
 const g=d.groups.find(x=>x.id===p.group),m=g?.members.find(x=>x.user===who&&!x.closed)
 const notify=(x,msg)=>{let user=d.users[x.user];user.alerts.unshift(day(0)+' · '+g.id+' · '+msg+' · '+user.channels)}
 const announce=msg=>g.members.filter(x=>!x.closed).forEach(x=>notify(x,msg))
 function threshold(x){if(count(x)>=x.target&&!x.enquiry)x.enquiry='Automatic draft ready'}
 if(a==='profile'){check(u);u.channels='In-app'+['Email','SMS','WhatsApp'].filter(c=>p[c]).map(c=>' + '+c).join('');u.name=p.name;u.category=p.category}
 if(['auto','join','create','invite'].includes(a)){
 check(u,'Sign in as a passenger first.')
 const names=p.names.split(',').map(s=>s.trim())
 check(names.every(s=>/^.{1,40} [0-9]{1,2}$/.test(s)),'Enter each fictional name followed by age, e.g. Tara 24, Dev 25.')
 const valid=x=>x.stage==='Open'&&x.date>=day(0)&&count(x)+names.length<=x.cap&&!x.members.some(y=>y.user===who&&!y.closed)
 let x=g
 if(a==='invite')x=d.groups.find(y=>y.code&&y.code===p.code.trim())
 if(a==='auto'||a==='create'){
 check(city(p.from)&&city(p.to)&&city(p.from)!==city(p.to)&&p.date>=day(0)&&Number.isFinite(Date.parse(p.date))&&[0,1,2,3].includes(+p.flex))
 x=a==='auto'&&d.groups.find(y=>valid(y)&&!y.code&&city(y.from)===city(p.from)&&city(y.to)===city(p.to)&&Math.abs(Date.parse(y.date)-Date.parse(p.date))<=Math.min(y.flex,+p.flex)*86400000&&['air','time'].every(k=>[p[k],'Any'].includes(y[k])||p[k]==='Any'))
 if(!x){
 x={id:'FT-'+id().slice(0,8),from:p.from,to:p.to,date:p.date,flex:+p.flex,time:p.time,air:p.air,base:0,target:d.target,cap:d.cap,members:[],quotes:[],stage:'Open',code:p.visibility==='Private'?id():null}
 d.groups.unshift(x)
 }}
 check(x&&valid(x)&&(!x.code||a==='create'||a==='invite'||a==='auto'),'Check invitation, capacity, date or existing membership.')
 x.members.push({user:who,names,votes:{},paid:0,status:'Joined'})
 threshold(x);u.alerts.unshift('Joined '+x.id+' for free')
 }
 if(a==='settings'){
 check(owner&&+p.target>=2&&+p.cap>=+p.target&&+p.cap<=999&&+p.deposit>0&&+p.deposit<100&&+p.fee>=0&&+p.fee<=10000)
 for(let k of ['target','cap','fee','deposit'])d[k]=+p[k]
 d.mode=p.mode
 }
 if(a==='rights'){check(owner&&Object.hasOwn(rights,p.role));d.staff[p.role]=p.disabled?null:p.permissions}
 if(a==='airline'){check(can('airlines')&&p.name.trim());d.airlines.push(p.name)}
 if(a==='enquire'){check(can('groups')&&g.stage==='Open');g.enquiry='Manual enquiry logged · '+p.note}
 if(a==='fail'){check(can('groups')&&g.stage==='Open'&&count(g)<g.target);g.stage='Below target';announce(g.stage)}
 if(a==='choice'){check(m&&g.stage==='Below target');m.choice=p.choice}
 if(a==='extend'){check(can('groups')&&g.stage==='Below target');g.stage='Open';announce('Reopened')}
 if(a==='quote'){
 check(can('airlines')&&g.stage==='Open'&&+p.fare>=100&&+p.fare<=1000000&&d.airlines.includes(p.air))
 g.quotes.push({air:p.air,fare:+p.fare,terms:p.terms,time:p.depart,bags:p.bags})
 }
 const q=g?.quotes[p.index]
 if(a==='publish'){check(can('groups')&&g.quotes.length&&g.stage==='Open');g.stage='Voting';announce('Voting is open')}
 if(a==='vote'){check(m&&g.stage==='Voting'&&q&&Object.hasOwn(m.names,p.person)&&p.person!=='length');m.votes[p.person]=p.index}
 if(a==='select'){
 check(owner&&g.stage==='Voting'&&q)
 g.final=q;g.stage='Final offer'
 for(const x of g.members.filter(y=>!y.closed)){
 x.fare=q.fare*x.names.length;x.fee=Math.round(d.mode==='%'?x.fare*d.fee/100:d.fee*x.names.length)
 x.total=x.fare+x.fee;x.deposit=Math.ceil(x.total*d.deposit/100);x.status='Review offer'
 }
 announce('Final offer ready')
 }
 const steps={accept:['Review offer','Accepted'],decline:['Review offer','Declined'],verify:['Accepted','Verified'],deposit:['Verified','Deposit paid'],balance:['Deposit paid','Paid']}
 if(Object.hasOwn(steps,a)){
 check(m&&m.status===steps[a][0]);m.status=steps[a][1]
 if(a==='deposit')m.paid=m.deposit
 if(a==='balance')m.paid=m.total
 if(a==='decline')m.closed=true
 notify(m,m.status)
 }
 if(a==='cancel'){check(m&&m.status!=='Cancellation requested');m.status='Cancellation requested';m.reason=p.reason;notify(m,m.status)}
 const member=g?.members[+p.member]
 if(a==='book'){check(can('booking')&&member.status==='Paid');member.ticket='DEMO-'+(p.reference||id().slice(0,8));member.status='Ticket issued';notify(member,member.status)}
 if(a==='refund'){check(owner&&member.status==='Cancellation requested'&&+p.amount>=0&&+p.amount<=member.paid&&p.reason.trim());member.refund=+p.amount;member.decision=p.reason;member.closed=true;member.status='Cancelled';notify(member,'Cancelled · refund ₹'+p.amount)}
 if(a==='ticket'){check(u);d.tickets.unshift({id:id(),user:who,channel:p.channel,messages:[p.message],status:'Open'})}
 if(a==='reply'){let t=d.tickets.find(t=>t.id===p.ticket);check(t&&(can('support')||t.user===who));t.messages.push(who+' · '+p.message);t.status=can('support')?p.status:'Open';d.users[t.user].alerts.unshift('Support · '+t.status)}
 if(a!=='read')d.logs.unshift([new Date().toISOString(),who,a,p.group,p.index,p.member].join(' '))
 return {who,u,owner,staff:owner?d.staff:null,roles:Object.keys(d.staff).filter(k=>d.staff[k]!==null),rights:d.staff[who],users:can('passengers')?Object.keys(d.users):[],logs:owner?d.logs.slice(0,100):[],tickets:d.tickets.filter(t=>can('support')||t.user===who),airlines:d.airlines,settings:owner?[d.target,d.cap,d.fee,d.mode,d.deposit]:null,groups:d.groups.filter(x=>!x.code||x.members.some(y=>y.user===who)||can('groups')||can('booking')||can('status')||can('airlines')).map(x=>{
 const mine=x.members.filter(y=>y.user===who)
 return {...samplePrices.get(x.id),...x,count:count(x),code:mine.length?x.code:undefined,private:!!x.code,enquiry:can('groups')?x.enquiry:undefined,quotes:can('airlines')||can('groups')||mine.length&&x.stage!=='Open'?x.quotes:[],final:mine.length||owner?x.final:null,mine,members:owner?x.members:can('booking')||can('status')||can('groups')?x.members.map(y=>({user:y.user,status:y.status,choice:y.choice})):[]}
 })}
}
export const server = http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 try{
 check(req.headers.host==='127.0.0.1:'+port)
 if(['/assets/flight.js','/assets/three.min.js','/assets/earth.jpg','/assets/clouds.jpg','/assets/night.jpg'].includes(req.url)){
  res.setHeader('Content-Type',req.url.endsWith('.jpg')?'image/jpeg':'text/javascript; charset=utf-8')
  return res.end(readFileSync(req.url.slice(1)))
 }
 if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(readFileSync('web.html'))}
 check(req.method==='POST'&&req.headers['content-type']==='application/json'&&(!req.headers.origin||req.headers.origin==='http://127.0.0.1:'+port))
 let body='';req.setEncoding('utf8');for await(const chunk of req){body+=chunk;check(body.length<20000)}
 let d=JSON.parse(db.prepare('SELECT data FROM state').get()?.data||JSON.stringify(initial))
 let p=JSON.parse(body),data=processAction(d,p,req.headers.cookie?.match(/ft=([^;]+)/)?.[1],res)
 if(p.action!=='read')db.prepare('INSERT OR REPLACE INTO state VALUES(1,?)').run(JSON.stringify(d))
 res.end(JSON.stringify(data))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
}).listen(port,'127.0.0.1')

