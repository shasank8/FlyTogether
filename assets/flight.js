// Local procedural flight deck. All dimensions are in metres in the airfield scene.
window.flightScene=function(host,mode,complete){
 const T=THREE,V=T.Vector3,scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,1800)
 const renderer=new T.WebGLRenderer({antialias:innerWidth>740,alpha:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 host.prepend(canvas)
 const mobile=host.clientWidth<740,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 const resources=new Set(), fast=mobile?30:60
 const make=x=>(resources.add(x),x)
 const metal=(color,roughness=.38,metalness=.25)=>make(new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide}))
 const flat=color=>make(new T.MeshBasicMaterial({color,side:T.DoubleSide}))
 const add=(parent,obj,x=0,y=0,z=0)=>{parent.add(obj);obj.position.set(x,y,z);return obj}
 const mesh=(p,g,m,...args)=>add(p,new T.Mesh(make(g),m),...args)
 const group=(p,...args)=>add(p,new T.Group(),...args)
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,24,16)
 function box(p,m,x,y,z,w,h,d){let b=mesh(p,cube,m,x,y,z);b.scale.set(w,h,d);return b}
 function oval(p,m,x,y,z,w,h,d){let b=mesh(p,sphere,m,x,y,z);b.scale.set(w,h,d);return b}
 function texture(w,h,paint){
  let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
  let tex=make(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;return tex
 }
 const sun=add(scene,new T.DirectionalLight(0xffe4be,3.4),18,28,12)
 add(scene,new T.HemisphereLight(0xfff4ed,0x596379,1.55))
 const ray=new T.Raycaster(),cursor=new T.Vector2(),gold=flat(0xffcf78)
 let frame=0,active=true,last=0,begin=0,move=()=>{},focus=()=>{},zoom=()=>{},take=()=>{},hit=()=>{},px=0,py=0,night=false
 function resize(){cam.aspect=host.clientWidth/host.clientHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.2:1.65));renderer.setSize(host.clientWidth,host.clientHeight,false)}
 const ro=new ResizeObserver(resize);ro.observe(host);resize()
 const io=new IntersectionObserver(([s])=>active=s.isIntersecting);io.observe(host)
 function point(ev){const r=canvas.getBoundingClientRect();cursor.set(2*(ev.clientX-r.left)/r.width-1,1-2*(ev.clientY-r.top)/r.height);ray.setFromCamera(cursor,cam)}
 canvas.onpointermove=ev=>{point(ev);px=cursor.x;py=cursor.y}
 canvas.onclick=ev=>{point(ev);hit()}
 if(mode==='earth'){
  const world=group(scene),pins=[],routes=group(world)
  const land=metal(0xffffff,1,0)
  land.map=make(new T.TextureLoader().load(window.earthFile||'assets/earth.jpg'))
  land.map.colorSpace=T.SRGBColorSpace
  land.emissiveMap=make(new T.TextureLoader().load(window.nightFile||'assets/night.jpg'))
  land.emissiveMap.colorSpace=T.SRGBColorSpace
  land.emissive.set(0xffdc95)
  land.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.0 - smoothstep(-0.22,0.24,dot(normal,normalize(vec3(-4.,3.,2.))));')
  }
  const cloudLayer=mesh(world,new T.SphereGeometry(1.005,48,32),make(new T.MeshLambertMaterial({alphaMap:make(new T.TextureLoader().load(window.cloudFile||'assets/clouds.jpg')),transparent:true,depthWrite:false,opacity:.44})))
  const stars=make(new T.BufferGeometry())
  stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2700},()=>Math.random()*40-20),3))
  add(scene,new T.Points(stars,make(new T.PointsMaterial({color:0xa1cbef,size:.023}))))
  mesh(world,new T.SphereGeometry(1,72,48),land)
  mesh(world,new T.SphereGeometry(1.026,56,40),make(new T.ShaderMaterial({
   transparent:true,depthWrite:false,vertexShader:'varying vec3 n; void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 n;void main(){gl_FragColor=vec4(.27,.66,1.,.65*pow(1.-abs(normalize(n).z),3.));}'})))
  const loc=k=>{let [a,b]=geo[k].map(n=>n*Math.PI/180);return new V(Math.cos(a)*Math.cos(b),Math.sin(a),-Math.cos(a)*Math.sin(b))}
  for(let k in geo){let pin=oval(world,gold,...loc(k).multiplyScalar(1.018).toArray(),.011,.011,.011);pin.name=k;pins.push(pin)}
  function path(a,b,m){
   let x=loc(a),y=loc(b)
   const pts=Array.from({length:61},(_,i)=>x.clone().lerp(y,i/60).normalize().multiplyScalar(1.012+Math.sin(i*Math.PI/60)*x.distanceTo(y)*.32))
   const curve=new T.CatmullRomCurve3(pts)
   mesh(routes,new T.TubeGeometry(curve,56,.0025,5,false),m);return curve
  }
  const blue=flat(0x72cfff),green=flat(0x87ffcc)
  let curve,tx=.35,ty=-3,z=3,drag,travel=0
  const jet=group(world)
  box(jet,gold,0,0,0,.012,.012,.047);box(jet,gold,0,0,0,.05,.006,.011)
  focus=(a,b)=>{
   for(const obj of [...routes.children]){obj.geometry.dispose();resources.delete(obj.geometry);routes.remove(obj)}
   for(const g of publicGroups()){const x=airport(g.from),y=airport(g.to);if(geo[x]&&geo[y])path(x,y,g.count>=g.target?green:blue)}
   jet.visible=!!(geo[a]&&geo[b]&&a!==b)
   curve=jet.visible?path(a,b,gold):null
   if(!geo[a]&&!geo[b])return
   const center=curve?curve.getPoint(.5).normalize():loc(geo[a]?a:b)
   tx=Math.asin(center.y);ty=-Math.atan2(center.x,center.z)
   z=curve?Math.min(4,1.55+loc(a).distanceTo(loc(b))*2):2.4
  }
  world.rotation.order='XYZ'
  zoom=n=>z=T.MathUtils.clamp(z+n,1.38,4.6)
  canvas.onpointerdown=ev=>{travel=0;drag=[ev.clientX,ev.clientY];canvas.setPointerCapture(ev.pointerId)}
  canvas.onpointerup=canvas.onpointercancel=()=>drag=null
  canvas.onpointermove=ev=>{if(drag){const dx=ev.clientX-drag[0],dy=ev.clientY-drag[1];travel+=Math.abs(dx)+Math.abs(dy);ty+=dx*.004;tx=T.MathUtils.clamp(tx+dy*.004,-1.5,1.5);drag=[ev.clientX,ev.clientY]}}
  hit=()=>{let h=ray.intersectObjects(pins)[0];if(h&&travel<6&&h.point.z>0)choosePort(h.object.name)}
  cam.position.z=3;sun.position.set(-4,3,3)
  move=t=>{cloudLayer.rotation.y=t*.009;let k=reduce?1:.085;world.rotation.x+=(tx-world.rotation.x)*k;world.rotation.y+=Math.atan2(Math.sin(ty-world.rotation.y),Math.cos(ty-world.rotation.y))*k;cam.position.z+=(z-cam.position.z)*k
   if(curve){let u=(t*.17)%1;jet.position.copy(curve.getPoint(u));jet.quaternion.setFromUnitVectors(new V(0,0,1),curve.getTangent(u))}}
 }else{
  const air=group(scene,0,3.9,0),gear=group(air),fans=[],ground=group(scene)
  const pearl=metal(0xeeeae2,.24,.36),ink=metal(0x0b2038,.23,.36),tire=metal(0x11151d),trim=metal(0xd8a95b),steel=metal(0xabc0d0,.25,.6)
  function hull(profile,m,p=air,x=0,y=0,z=0){
   let o=mesh(p,new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),48),m,x,y,z)
   o.rotation.z=-Math.PI/2;return o
  }
  hull([[-19,.03],[-18,.38],[-14,1.15],[-10,1.8],[-7,1.98],[11,1.98],[13,1.9],[14,1.72],[15,1.38],[16,1.05],[16.8,.7],[17.2,.32],[17.26,0]],pearl)
  function foil(vertices,material,depth=0.14){
   let shape=new T.Shape(vertices.map(v=>new T.Vector2(...v)))
   return mesh(air,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),material,0,0,-depth/2)
  }
  foil([[-18,0],[-19.5,8],[-17.6,8],[-11,1]],ink)
  foil([[-19.19,6.5],[-19.34,7.3],[-17.1,7.3],[-16.4,6.5]],trim,.18)
  let label=texture(1024,160,c=>{c.fillStyle='#122441';c.font='bold 124px Arial';c.fillText('FLYTOGETHER',12,128)})
  let type=make(new T.MeshBasicMaterial({map:label,transparent:true}))
  for(const s of [-1,1]){
   let wing=foil([[4,1],[-5,17],[-6.4,17],[-3.7,1]],steel,.29)
   wing.rotation.x=s*1.49;wing.position.y=-1
   let tail=foil([[-13,0],[-18,7],[-19,7],[-17,0]],pearl)
   tail.rotation.x=s*1.42
   box(air,ink,-5.75,1.17,s*17,1.42,1.8,.12).rotation.x=s*.23
   oval(air,flat(s===1?0xff3429:0x45ff9e),-5,1.95,s*17.2,.14,.12,.12)
   for(let i=0;i<37;i++)oval(air,ink,-9+i*.58,.14,s*(i<3?1.86+i*.045:1.966),.145,.21,.052)
   box(air,trim,2,-.29,s*1.95,19,.07,.042)
   let title=mesh(air,new T.PlaneGeometry(7.5,1.13),type,6,.93,s*1.94);title.rotation.y=s===1?0:Math.PI
   for(let i=0;i<3;i++){let glass=box(air,ink,14.3+i*.56,.64,s*[1.49,1.25,.96][i],.61,.59,.16);glass.rotation.y=s*.46;glass.rotation.z=-.22}
   box(air,steel,.6,-1.1,s*6,3,1,.45)
   hull([[-2,.8],[-1,1.15],[1,1.28],[1.8,1.16],[1.9,1.02],[1,.96]],ink,air,1,-1.83,s*6)
   hull([[1.74,1.19],[1.88,1.14],[1.92,1.05],[1.7,1]],steel,air,1,-1.83,s*6)
   const fan=group(air,2.53,-1.83,s*6);fans.push(fan)
   oval(fan,tire,0,0,0,.07,1,1);oval(fan,steel,.12,0,0,.24,.21,.21)
   for(let i=0;i<22;i++){const blade=group(fan);blade.rotation.x=i*Math.PI/11;box(blade,steel,.08,.59,0,.04,.78,.071).rotation.y=.4}
   for(let x of [-2,12]){
    let z=s*(x<0?3:.26)
    box(gear,steel,x,-2.5,z,.18,2,.18)
    for(let dx of x<0?[-.54,.54]:[0]){
     oval(gear,tire,x+dx,-3.37,z,.53,.53,.25)
     oval(gear,steel,x+dx,-3.37,z+s*.23,.28,.28,.04)
    }
   }
  }
  // Batch repeated window and engine components in their parent's coordinate space.
  function batch(parent){
   const sets=new Map()
   for(const obj of parent.children)if(obj.isMesh){
    const key=obj.geometry.uuid+obj.material.uuid
    if(!sets.has(key))sets.set(key,[])
    sets.get(key).push(obj)
   }
   for(const items of sets.values())if(items.length>2){
    const inst=make(new T.InstancedMesh(items[0].geometry,items[0].material,items.length))
    items.forEach((item,i)=>{item.updateMatrix();inst.setMatrixAt(i,item.matrix);parent.remove(item)})
    parent.add(inst)
   }
  }
  batch(air);batch(gear)
  const haze=make(new T.FogExp2(0xd9a783,.006))
  scene.fog=haze
  const skyMap=texture(2048,1024,(c,w,h)=>{
   let grad=c.createLinearGradient(0,240,0,560)
   ;['#162849','#5e7897','#fba776','#ffdea5'].forEach((col,i)=>grad.addColorStop([0,.55,.8,.88][i],col))
   c.fillStyle=grad;c.fillRect(0,0,w,h)
   for(let i=0;i<950;i++){c.fillStyle='rgba(255,235,219,.035)';c.beginPath();c.ellipse(Math.random()*w,320+Math.random()*191,10+Math.random()*90,1+Math.random()*5,0,0,7);c.fill()}
  })
  skyMap.mapping=T.EquirectangularReflectionMapping;scene.environment=skyMap;scene.background=skyMap
  const runway=texture(1024,512,(c,w,h)=>{
   c.fillStyle='#222739';c.fillRect(0,0,w,h)
   for(let i=0;i<16000;i++){c.fillStyle='rgba(219,190,162,.095)';c.fillRect(Math.random()*w,Math.random()*h,Math.random()*10,1)}
   c.fillStyle='#e5d4b7';c.fillRect(250,255,520,4)
   for(const y of [92,420])c.fillRect(0,y,w,2)
  })
  runway.wrapS=T.RepeatWrapping;runway.repeat.x=38
  const road=metal(0xdddddd,.26,.54);road.map=runway
  box(ground,road,0,-.12,0,1800,.2,130)
  const glow=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffce82aa');g.addColorStop(1,'#ff982000');c.fillStyle=g;c.fillRect(0,0,128,128)})
  let halo=make(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  const light=(p,x,y,z,w,h)=>{let l=add(p,new T.Sprite(halo),x,y,z);l.scale.set(w,h,1);return l}
  const beacon=light(air,0,2.08,0,2,2)
  for(let x=-160;x<550;x+=10)for(let z of [-20,20]){
    light(ground,x,.2,z,2,2);let o=mesh(ground,new T.PlaneGeometry(.65,6),make(new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,opacity:.64})),x,.02,z+3);o.rotation.x=-Math.PI/2
  }
  for(let i=-5;i<20;i++){
   const x=i*28,h=5+(i*i%5)
   box(ground,ink,x,h/2,-67,27,h,9)
   box(ground,gold,x,h*.75,-62.4,26,.48,.1)
   box(ground,steel,x,h,-67,29,.48,13)
  }
  box(ground,steel,-33,10,-52,3,20,3);box(ground,ink,-33,20,-52,8,4,7);box(ground,gold,-33,21,-52,8.1,.42,7.1)
  batch(ground)
  const cloudBank=group(scene)
  const mist=make(new T.SpriteMaterial({map:glow,transparent:true,opacity:.15,depthWrite:false}))
  for(let i=0;i<24;i++)add(cloudBank,new T.Sprite(mist),i*14-160,16+Math.sin(i)*6,-110).scale.set(78,19,1)
  if(mode==='terminal'){
   box(scene,ink,0,-.1,37,100,.3,18)
   box(scene,ink,0,10,37,100,.4,22)
   for(let x=-45;x<=45;x+=9){
    box(scene,steel,x,5,29,.17,10,.17)
    box(scene,gold,x,9.7,35,.12,.12,9)
    box(scene,steel,x,5,38,.6,10,.6)
   }
   box(scene,steel,0,7,29,90,.12,.12)
   box(scene,trim,0,1.1,30,90,.09,.09)
   batch(scene)
  }
  const shadow=oval(scene,make(new T.MeshBasicMaterial({color:0x03060c,transparent:true,opacity:.58})),0,.04,0,19,.04,6)
  take=()=>{if(!begin)begin=performance.now()}
  hit=()=>{if(ray.intersectObject(air,true).length)host.querySelector('.launch')?.click()}
  move=t=>{
   const u=begin?Math.min(1,(performance.now()-begin)/5300):0,lift=Math.max(0,(u-.47)/.53)
   const night=host.classList.contains('night')
   renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=night?.22:1
   scene.backgroundIntensity=night?.05:1;scene.environmentIntensity=night?.1:1
   haze.color.set(night?0x152134:0xe7b48d)
   cloudBank.position.x=12*Math.sin(t*.05)
   ground.position.x=-320*u*u;air.position.y=3.9+32*lift*lift;air.rotation.z=Math.min(.22,lift*.69)
   gear.scale.y=Math.max(.001,1-lift*1.9);shadow.material.opacity=.58*(1-lift)
   fans.forEach(f=>f.rotation.x=t*1.3+u*u*168)
   beacon.visible=Math.sin(t*(u?13:5))>.5
   const narrow=cam.aspect<1,range=narrow?Math.max(49,50/cam.aspect):Math.max(42,78/cam.aspect)
   cam.position.set(29-47*u+(reduce?0:px*2+Math.sin(t*.26)),(narrow?6:3)+air.position.y-3.9-lift*6+(reduce?0:py),range-7*u)
   cam.lookAt(narrow?0:-8,air.position.y+(narrow?range*.078:2.5),0)
   host.style.setProperty('--cloud',Math.max(0,(u-.78)/.22))
   if(mode==='terminal'){
    cam.position.set(4*Math.sin(t*.16)+px*2,2.1,36)
    cam.lookAt(px*9,4+py,0)
   }
   if(u===1)complete()
  }
 }
 let stopped=false
 function loop(t){
  if(stopped)return
  frame=requestAnimationFrame(loop)
  if(!active||document.hidden||t-last<1000/fast-1)return
  last=t;move(reduce?0:t/1000);if(!stopped)renderer.render(scene,cam)
 }
 frame=requestAnimationFrame(loop)
 return {take,zoom,focus,stop(){stopped=true;cancelAnimationFrame(frame);io.disconnect();ro.disconnect();resources.forEach(x=>x.dispose?.());renderer.dispose();renderer.forceContextLoss();canvas.remove()}}
}
