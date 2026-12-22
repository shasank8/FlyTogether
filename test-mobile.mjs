import vm from 'node:vm'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('FlyTogether-Mobile.html','utf8')
assert.ok(!html.includes('fetch('))
const main={},header={},toast={},items=new Map()
const script=html.split('<script>')[1].split('</script>')[0]
function open(){
 const ctx=vm.createContext({document:{querySelector:s=>s==='main'?main:header},crypto,localStorage:{getItem:k=>items.get(k),setItem:(k,v)=>items.set(k,v)},setTimeout(){},clearTimeout(){},scrollTo(){},toast})
 vm.runInContext(script,ctx)
 return (action,data={},next='Explore')=>{
 ctx.args=[action,data,next]
 vm.runInContext('send(...args)',ctx)
 assert.ok(!toast.textContent?.includes('Error'),toast.textContent)
 return vm.runInContext('D',ctx)
 }
}
const login={emailCode:'123456',mobileCode:'654321',alias:'tara',name:'Tara',category:'Student'}
let send=open()
assert.match(main.innerHTML,/Bengaluru/)
send('login',login)
assert.match(main.innerHTML,/View group/)
send('read',{},'groups/FT-1048')
assert.match(main.innerHTML,/Join free/)
send('join',{group:'FT-1048',names:'Tara 24'},'My groups')
assert.match(main.innerHTML,/10 travellers/)
send('logout')
send=open()
assert.equal(send('login',login).groups[0].mine.length,1)
send('staff',{role:'Owner'},'Negotiations')
assert.match(main.innerHTML,/Add quote/)
console.log('Mobile demo passed initial render, sign-in, join, restore and staff controls.')

