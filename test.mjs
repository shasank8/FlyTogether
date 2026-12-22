import assert from 'node:assert/strict'
process.env.FT_DB=':memory:'
await import('./server.mjs')
let cookie='',group='FT-1048'
async function call(action,data={},fail=false){
 let r=await fetch('http://127.0.0.1:4318/api',{method:'POST',headers:{'Content-Type':'application/json',cookie},body:JSON.stringify({action,group,...data})})
 cookie=r.headers.get('set-cookie')?.split(';')[0]||cookie
 let d=await r.json()
 assert.equal(r.ok,!fail,action+' '+d.error)
 return d
}
const passenger=()=>call('login',{alias:'tara',emailCode:'123456',mobileCode:'654321'})
const owner=()=>call('staff',{role:'Owner'})
await call('join',{},true)
await passenger()
await call('join',{names:'Tara 24'})
await call('join',{names:'Tara 24'},true)
await call('deposit',{},true)
await owner()
await call('quote',{air:'IndiGo',fare:5000,time:'Morning'})
await call('publish')
await passenger()
await call('vote',{person:0,index:0})
await call('select',{index:0},true)
await owner()
await call('select',{index:0})
await passenger()
for(let a of ['accept','verify','deposit','balance'])await call(a)
await call('staff',{role:'Manager'})
assert.equal((await call('book',{member:0})).groups[0].members[0].paid,undefined)
await passenger()
await call('cancel',{reason:'Test'})
await owner()
await call('refund',{member:0,amount:6000,reason:'test'},true)
await call('refund',{member:0,amount:3000,reason:'partial'})
assert.equal((await passenger()).groups[0].mine[0].refund,3000)
console.log('Passed')


import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const host={},main={}
const ctx=vm.createContext({document:{querySelector:s=>s==='main'?main:host},scrollTo(){},console})
vm.runInContext(readFileSync('web.html','utf8').split('<script>')[1].split('</script>')[0].trim().slice(0,-6),ctx)
for(const data of [await passenger(),await owner(),await call('logout')]){
 ctx.data=data
 for(const page of ['Explore','Sign in','Demo desk','My groups','Payments','Bookings','Voting','Notifications','Support','Profile','Overview','Groups','Airlines','Negotiations','Results','Refunds','Revenue','Staff','Settings']){
 vm.runInContext('D=data;go('+JSON.stringify(page)+')',ctx)
 assert.ok(main.innerHTML.length>0)
 }
}
console.log('Screen generation passed')
process.exit()

