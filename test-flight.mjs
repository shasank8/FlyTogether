import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Exercise real Three.js scene construction and transforms without a GPU.
let tick,now=100,draws=0,finish=false
const ctx=vm.createContext({console:{log(){},warn(){},error:console.error},innerWidth:1280,devicePixelRatio:1,
 performance:{now:()=>now},matchMedia:()=>({matches:false}),requestAnimationFrame:fn=>{tick=fn;return 1},cancelAnimationFrame(){},
 ResizeObserver:class{observe(){}disconnect(){}},IntersectionObserver:class{observe(){}disconnect(){}},
 document:{createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})},
 geo:{BLR:[13,77],DEL:[28,77]},publicGroups:()=>[],airport:()=>null})
vm.runInContext('this.window=this',ctx)
const file=s=>readFileSync('assets/'+s,'utf8')
vm.runInContext(file('three.min.js'),ctx)
ctx.THREE.WebGLRenderer=class{
 domElement={remove(){}}
 setSize(){}setPixelRatio(){}dispose(){}forceContextLoss(){}
 render(scene,cam){
  scene.updateMatrixWorld();cam.updateMatrixWorld()
  scene.traverse(obj=>assert.ok(obj.matrixWorld.elements.every(Number.isFinite)))
  assert.ok(cam.matrixWorld.elements.every(Number.isFinite))
  assert.ok(scene.children.length>=3);draws++
 }
}
ctx.THREE.TextureLoader.prototype.load=()=>new ctx.THREE.Texture()
vm.runInContext(file('flight.js'),ctx)
for(const mode of ['intro','earth','terminal']){
 const api=ctx.flightScene({clientWidth:1000,clientHeight:650,prepend(){},classList:{contains:()=>false},style:{setProperty(){}}},mode,()=>finish=true)
 tick(now);api.focus('BLR','DEL');api.zoom(.3);api.take()
 for(let i=0;i<54;i++){now+=100;tick(now)}
 api.stop()
}
assert.ok(draws>=100&&finish)
console.log('Three.js mesh transforms, takeoff completion, globe route and disposal passed (renderer stub).')
