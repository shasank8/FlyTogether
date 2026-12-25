import { readFileSync, writeFileSync } from 'node:fs'
const server=readFileSync('server.mjs','utf8')
const domain=server.slice(server.indexOf('const day='),server.indexOf('export const server'))
if(!domain.includes('function processAction')||domain.includes('http.createServer')) throw Error('Check server boundaries')
const demo=`
const mobileDemo=(()=>{
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
${domain}
const storageKey='ft-phone-1',tabKey='ft-demo-tab'
let key, saved=JSON.stringify(initial),persistent=true
try {saved=localStorage.getItem(storageKey)||saved} catch {persistent=false}
try {
  const who=sessionStorage.getItem(tabKey)
  if(who && (who.startsWith('demo-') || who==='Owner'||Object.hasOwn(rights,who))){
    key=id()
    sessions.set(key,who)
  }
} catch {}
return payload=>{
  const d=JSON.parse(saved)
  const result=processAction(d,payload,key,{setHeader(_,v){key=v.split(';')[0].slice(3)}})
  if(payload.action!=='read'){
    saved=JSON.stringify(d)
    try{localStorage.setItem(storageKey,saved)}catch{persistent=false}
    try{
      if(result.who)sessionStorage.setItem(tabKey,result.who)
      else sessionStorage.removeItem(tabKey)
    }catch{}
  }
  result.temporary=!persistent
  return result
}
})()
`
let html=readFileSync('web.html','utf8')
 .replace('<script>',()=>'<script>'+demo)
 .replace(/const result=await .*?\.json\(\)/,'const result=mobileDemo({...data,action})')
if(html.includes('fetch(')||!html.includes('const result=mobileDemo('))throw Error('Unexpected server dependency')
const inline=(file,type)=>'data:'+type+';base64,'+readFileSync('assets/'+file).toString('base64')
const files={cloudFile:inline('clouds.jpg','image/jpeg'),nightFile:inline('night.jpg','image/jpeg'),threeFile:inline('three.min.js','text/javascript'),sceneFile:inline('flight.js','text/javascript'),earthFile:inline('earth.jpg','image/jpeg')}
html=html.replace('<script>',()=>'<script>if(typeof window!=="undefined") Object.assign(window,'+JSON.stringify(files)+');')
writeFileSync('FlyTogether-Mobile.html',html)
