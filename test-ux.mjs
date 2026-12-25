import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const source=readFileSync('FlyTogether-Mobile.html','utf8').split('<script>')[1].split('</script>')[0]
const elements={},store=new Map(),hashes=[]
const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
const location={hash:''},change=(_,__,url)=>{location.hash=url;hashes.push(url)}
const shell={document:{querySelector:k=>elements[k]??={}},location,history:{pushState:change,replaceState:change},crypto,localStorage:storage,sessionStorage:storage,toast:{},setTimeout(){},clearTimeout(){},scrollTo(){},window:{addEventListener(k,f){shell.onchange=f}}}
let ctx
const run=s=>vm.runInContext(s,ctx)
function load(){ctx=vm.createContext({...shell});run(source)}
const body=()=>elements.main.innerHTML
const n=()=>body().match(/class="flight"/g)?.length||0
load()
assert.equal(n(),6)
{
 const output={},input={value:'2',checkValidity:()=>true}
 const panel=elements['#travel']={showModal(){this.open=true},close(){this.open=false},
  querySelector:k=>k==='input'?input:k==='output'?output:{focus(){}},
  querySelectorAll:()=>[{value:'Goa',selectedIndex:0},{selectedIndex:0}]}
 assert.match(elements.header.innerHTML,/Open travel menu/)
 run('openTravel()')
 assert.equal(panel.innerHTML.match(/travelChoice\(/g).length,11)
 for(const [i,total] of [[1,'4,000'],[2,'3,000'],[3,'8,250']]){
  run('travelChoice('+i+')')
  assert.ok(output.innerHTML.includes(total),output.innerHTML)
 }
 input.value='ft-1048'
 run('travelChoice(5)')
 assert.match(output.innerHTML,/Bengaluru/)
 run('travelChoice(6)')
 assert.ok(panel.innerHTML.indexOf('2,490')<panel.innerHTML.indexOf('4,250'))
 run("remember(profileKey()+'saved',['FT-1048']);travelChoice(7)")
 assert.match(panel.innerHTML,/FT-1048/)
 run("remember(profileKey()+'saved',[]);setMenuLanguage(true)")
 assert.match(panel.innerHTML,/उड़ानें/)
 run('setMenuLanguage(false);drawer().close()')
 console.log('Travel menu, estimates, group tracking, fare sorting, wishlist and Hindi labels passed.')
}
assert.ok(body().includes('Target met')&&body().includes('18 of 30 seats left'))
assert.ok(body().includes('BLR')&&body().includes('DEL'))
assert.ok(elements.header.innerHTML.includes('aria-current="page"'))
assert.ok(!elements.header.innerHTML.includes('Demo desk'))
run("find({from:'blr',to:'DEL',date:D.groups[0].date,air:'Any',time:'Any',flex:'0'})")
assert.equal(n(),1)
assert.ok(body().includes('1 matching group<'))
run("find({...search,to:'London'})")
assert.equal(n(),0)
assert.ok(body().includes('Start this group'))
run('startGroup()')
assert.equal(location.hash,'#/sign-in')
run("send('login',{alias:'toni',emailCode:'123456',mobileCode:'654321'},pending)")
assert.ok(body().includes('value="London"'))
run("send('logout',{},'Explore')")
run("home(); quick='Target met';results()")
assert.equal(n(),1)
run("home();order='Most joined';results()")
assert.ok(body().indexOf('FT-1050')<body().indexOf('FT-1048'))
run("go('groups/FT-1048')")
assert.equal(location.hash,'#/groups/FT-1048')
assert.ok(body().includes('Sign in to join'))
load()
assert.ok(body().includes('Sign in to join'))
run("signin(page);send('login',{alias:'sample',emailCode:'123456',mobileCode:'654321'},pending)")
assert.ok(body().includes('Join free'))
load()
assert.ok(body().includes('Join free'))
location.hash='#/how-it-works';shell.onchange()
assert.ok(body().includes('Compare offers'))
location.hash='#/groups/FT-1048';shell.onchange()
assert.ok(body().includes('Join free'))
run("send('join',{group:'FT-1048',names:'Sam 24'},'My groups')")
assert.ok(body().includes('10 travellers'))
run("send('logout',{},'Explore');go('Demo desk')")
assert.ok(body().includes('Super Admin'))
console.log('Search, dates, result counts, pending route, details, session restoration, navigation and joining passed.')
run('home()')
assert.equal((body().match(/class="picker"/g)||[]).length,6)
assert.match(body(),/class="day"><svg/)
assert.ok(elements.header.innerHTML.includes('Explore'))
for(const text of ['Free to join','No automatic booking','You approve the final fare'])assert.ok(body().includes(text))
run("find({from:'Delhi',to:'London',date:D.groups[0].date,flex:'1',time:'Any',air:'Any'})")
assert.ok(!body().includes('class="subnav"')&&!body().includes('class="sort"'))
run("go('How it works')")
assert.equal((body().match(/How it works/g)||[]).length,1)
run("go('Sign in')")
assert.match(body(),/class="picker".*name="category"/)
assert.equal(run("let mockSelect={previousElementSibling:{},selectedOptions:[{textContent:'Student'}]};syncPicker(mockSelect);mockSelect.previousElementSibling.textContent"),'Student')
console.log('Picker text, calendar, empty state, nav, trust items and headings passed.')
run('home()')
for(const [i,[fare,pct]] of [[4250,18],[3190,22],[3480,16],[4690,15],[2490,20],[3850,14]].entries()){
 const html=run('flight(D.groups['+i+'])')
 assert.ok(html.includes('Est. ₹'+fare.toLocaleString('en-IN')))
 assert.ok(html.includes('Save ~'+pct+'%'))
}
assert.ok(body().includes('sample estimates per traveller'))
assert.equal(run("airportMatches('').map(x=>x[0]).join(',')"),'BLR,DEL,BOM,GOI,HYD,MAA,CCU,COK')
assert.equal(run("airportMatches('mum').flat().join(' ')"),'BOM Mumbai')
assert.equal(run("airportMatches('delhi')[0][0]"),'DEL')
assert.equal(run("place('New Town')"),'New Town')
assert.equal(run("let inp={value:'mum',focus(){}};pickAir({parentElement:{previousElementSibling:inp},dataset:{code:'BOM'}});inp.value"),'Mumbai')
assert.equal(run(`let choice={dataset:{code:'GOI'},id:'to-GOI',getAttribute(){return this.active},setAttribute(k,v){this.active=v},scrollIntoView(){}}
let menu={hidden:false,children:[choice]};choice.parentElement=menu;menu.previousElementSibling=inp;inp.nextElementSibling=menu;inp.setAttribute=()=>{}
for (const key of ['ArrowDown','Enter'])airportKey({key,preventDefault(){}},inp)
inp.value`),'Goa')
for(const t of ['Morning (6 AM–12 PM)','Afternoon (12–6 PM)','Evening (6 PM–12 AM)'])assert.ok(body().includes(t))
const custom=run("flight({...D.groups[0],air:'IndiGo',time:'Morning',estFare:null})")
assert.ok(custom.includes('airdot')&&custom.includes('Morning (6 AM–12 PM)')&&custom.includes('Fare pending quote')&&!custom.includes('Save ~'))
console.log('All six sample estimates, airport suggestions, selection, time windows, airline chip and missing fare fallback passed.')

run("home(); deck='intro'; document.createElement=()=>({}); document.querySelector('main').querySelector=()=>null; render()")
assert.ok(body().includes('Tap the aircraft'))
run("switchDeck('welcome')")
assert.ok(body().includes('Welcome aboard'))
run("switchDeck('earth')")
assert.ok(body().includes('GROUP FLIGHT MAP'))
run("switchDeck('terminal')")
assert.ok(body().includes('CONCOURSE A'))
run("switchDeck('quick');find({from:'BLR',to:'DEL',date:D.groups[0].date,time:'Any',air:'Any',flex:'0',budget:2000})")
assert.equal(n(),0)
run("find({...search,budget:5000,people:2,trip:'Round trip',returnDate:D.groups[2].date})")
assert.equal(n(),1)
assert.ok(body().includes('Search return'))
run("let fallback={classList:{add(x){this.value=x}},querySelector:()=>null};let signal={};fallback.querySelector=k=>k==='.signal'?signal:null;main.querySelector=()=>fallback;mountDeck()")
assert.ok(run("signal.textContent.includes('unavailable')"))
location.hash='#/'
shell.matchMedia=()=>({matches:true})
store.clear()
load()
assert.equal(run('deck'),'quick')
console.log('Intro, onboarding, terminal, route planning, fallback and reduced motion logic passed.')
