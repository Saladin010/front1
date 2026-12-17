import {createRequire} from 'node:module'
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'
const req=createRequire(import.meta.url)
let chromium
try {({chromium}=req('playwright'))} catch {({chromium}=req(path.join(os.tmpdir(),'forma-pw/node_modules/playwright')))}
const browser=await chromium.launch(fs.existsSync(chromium.executablePath())?{}:{channel:'msedge'})
const url='https://formastudio.framer.ai/'
for(const [mode,width,height] of [['desktop',1440,900],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390})
 const save=(name,data)=>fs.writeFileSync('_reference/'+name,JSON.stringify(data,null,2))
 const fonts=new Set(), failures=[]
 page.on('response',r=>{if(r.request().resourceType()==='font'||r.url().includes('fonts.googleapis'))fonts.add(r.url())
 if(r.status()>=400)failures.push([r.status(),r.url()])})
 await page.goto(url,{waitUntil:'networkidle',timeout:100000})
 await page.evaluate(async()=>{
 await document.fonts.ready
 const main=[...document.querySelectorAll('[data-framer-name=main]')].find(e=>e.offsetHeight>2000)
 const root=main.parentElement.parentElement
 const flow=e=>e.offsetHeight>100&&getComputedStyle(e).position!=='fixed'
 const top=[...main.children].flatMap(e=>getComputedStyle(e).display==='contents'?[...e.children]:[e]).filter(flow)
 const tail=[...root.children].filter(flow).filter(e=>!e.contains(main))
 const nav=[...root.children].find(e=>getComputedStyle(e).position==='fixed'&&e.offsetHeight)
 window.parts=[nav,...top,...tail]
 window.names=parts.map((e,i)=>i===0?'navigation':e.dataset.framerName||e.id||['faq','cta','footer'][i-top.length-1])
 window.all=()=>[...document.querySelectorAll('*')]
 window.label=e=>[e.localName,e.id,e.dataset.framerName,e.getAttribute('class')?.split(' ')[0]].join('|')
 window.historyFrames={}
 window.sample=()=>{
 for(const [id,e] of [...document.querySelectorAll('#main *')].entries()){
 const s=getComputedStyle(e)
 if(!e.style.transform&&!e.style.opacity&&s.transform==='none'&&s.position!=='sticky'&&!e.hasAttribute('data-framer-appear-id'))continue
 const key=id+' '+label(e), row=[s.transform,s.opacity,s.filter,s.translate,s.scale,s.clipPath]
 const frames=historyFrames[key]??=[]
 if(!frames.length||JSON.stringify(frames.at(-1).slice(2))!==JSON.stringify(row))frames.push([scrollY,Math.round(performance.now()),...row])
 }}
 sample()
 })
 const pause=ms=>page.waitForTimeout(ms)
 const scroll=async y=>{await page.evaluate(y=>scrollTo({top:y,behavior:'smooth'}),y);await pause(400);await page.evaluate(()=>sample())}
 const refresh=process.argv.includes('--refresh-motion')
 if(!refresh)for(let y=0;;y+=Math.floor(height*.55)){
 await scroll(y)
 if(await page.evaluate(()=>scrollY+innerHeight>=document.documentElement.scrollHeight-1))break
 }
 await pause(1400)
 if(!refresh)await page.evaluate(async()=>{sample();await Promise.allSettled([...document.images].filter(e=>e.offsetWidth).map(e=>e.decode()));await document.fonts.ready})
 await scroll(0)
 await page.waitForFunction(()=>scrollY===0)
 await pause(1800)
 const map=await page.evaluate(()=>{sample();return parts.map((e,i)=>{const {y,height}=e.getBoundingClientRect();return {name:names[i],y,height,framerName:e.dataset.framerName||null,id:e.id}})})
 console.log(mode,map,failures)
 if(!refresh)await page.screenshot({path:'_reference/'+mode+'-full.png',fullPage:true,timeout:60000})
 if(!refresh)for(const [i,{name,y,height:h}] of map.entries()){
 const start=Math.round(y)
 await page.screenshot({path:'_reference/section-'+String(i).padStart(2,'0')+'-'+name+'-'+mode+'.png',clip:{x:0,y:start,width,height:Math.round(y+h)-start},fullPage:true})
 }
 const data=await page.evaluate(map=>{
 const nodes=all(),ids=new Map(nodes.map((e,i)=>[e,i])),id=e=>ids.get(e)
 const list=(e,s)=>[e,...e.querySelectorAll(s)].filter(t=>t.matches(s))
 const rect=e=>{const {x,y,width,height}=e.getBoundingClientRect();return {x,y,width,height}}
 const structure=parts.map((e,i)=>({...map[i],node:id(e),text:e.innerText,
 blocks:list(e,'[data-framer-name],h1,h2,h3,h4,h5,h6,p,a,button,input,video').filter(t=>t.getClientRects().length).map(t=>({node:id(t),parent:id(t.parentElement),tag:t.localName,name:t.dataset.framerName,href:t.href?.baseVal??t.href,placeholder:t.placeholder,src:t.currentSrc||undefined,text:t.matches('p,h1,h2,h3,h4,h5,h6,a,button')?t.innerText:undefined,...rect(t)})),
 images:list(e,'img').map(t=>({node:id(t),alt:t.alt,url:t.currentSrc||t.src,src:t.src,srcset:t.srcset,naturalWidth:t.naturalWidth,naturalHeight:t.naturalHeight,aspectRatio:t.naturalHeight?t.naturalWidth/t.naturalHeight:null,...rect(t)})),
 svgs:list(e,'svg').map(t=>({node:id(t),raw:t.outerHTML}))}))
 const styles=[],motions=[],elements=[],palette={},markers=[],pseudo=[],keyframes=[],faces=[],rules=[],errors=[]
 const read=(s,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,s[k]]))
 const intern=(a,v)=>{const key=JSON.stringify(v);let i=a.indexOf(key);if(i<0)i=a.push(key)-1;return i}
 const motionKeys='transition transitionProperty transitionDuration transitionTimingFunction transitionDelay animation animationName animationDuration animationTimingFunction animationIterationCount animationTimeline transform transformOrigin translate scale rotate perspective willChange opacity filter clipPath'
 const styleKeys='fontFamily fontSize fontWeight fontStyle lineHeight letterSpacing textAlign textTransform textDecoration color backgroundColor backgroundImage backgroundSize fill stroke borderTop borderRight borderBottom borderLeft borderRadius boxShadow textShadow outline opacity display position top right bottom left zIndex width height minWidth maxWidth minHeight maxHeight margin padding gap rowGap columnGap gridTemplateColumns gridTemplateRows flexDirection flexWrap justifyContent alignItems overflow objectFit objectPosition cursor backdropFilter'
 for(const e of nodes){
 const s=getComputedStyle(e),style=read(s,styleKeys)
 if(s.display.includes('grid'))style.columnCount=s.gridTemplateColumns==='none'?0:s.gridTemplateColumns.split(/ (?![^()]*\))/).length
 const categories=[]
 if(e.matches('h1,h2,h3,h4,h5,h6,p,a,button,input,textarea,body,section'))categories.push(e.localName)
 if(e.matches('[role=button],a')&&s.cursor==='pointer'&&e.offsetHeight>=25)categories.push('button-like')
 if(e.matches('a')&&e.offsetHeight>100||/card/i.test(e.dataset.framerName||''))categories.push('card')
 if(parts.includes(e))categories.push('section')
 if(parseFloat(s.borderWidth)||s.getPropertyValue('--border-color'))categories.push('border')
 elements.push({node:id(e),parent:id(e.parentElement),label:label(e),categories,style:intern(styles,style),motion:intern(motions,read(s,motionKeys)),rendered:!!e.getClientRects().length})
 const colors=s=>{for(const key of ['color','backgroundColor','backgroundImage','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','fill','stroke','boxShadow','textShadow','outlineColor','--border-color']){
 const v=s.getPropertyValue(key)||s[key];if(v&&v!=='none')(palette[key]??=new Set()).add(v)}}
 colors(s)
 for(const p of ['::before','::after',...(e.matches('input,textarea')?['::placeholder']:[])]){
 const ps=getComputedStyle(e,p)
 if(ps.content==='none'&&p!=='::placeholder')continue
 colors(ps);pseudo.push({node:id(e),pseudo:p,style:intern(styles,read(ps,styleKeys)),motion:intern(motions,read(ps,motionKeys))})
 }
 const attrs=Object.fromEntries([...e.attributes].filter(a=>/appear|scroll|sticky|ticker|marquee|loop/i.test(a.name+' '+a.value)&&a.name!=='style').map(a=>[a.name,a.value]))
 if(Object.keys(attrs).length||['fixed','sticky'].includes(s.position)||s.animationIterationCount.includes('infinite'))markers.push({node:id(e),label:label(e),attrs,position:s.position,top:s.top})
 }
 function scan(sheet,scope=[]){
 try{for(const r of sheet.cssRules){
 if(r.type===7)keyframes.push(r.cssText)
 else if(r.type===5)faces.push(r.cssText)
 else if(r.styleSheet)scan(r.styleSheet,scope)
 else if(r.cssRules?.length)scan(r,[...scope,r.conditionText])
 else if(r.style&&/transition|animation|transform|will-change|translate:|scale:|rotate:/.test(r.style.cssText))rules.push({scope,css:r.cssText})
 }}catch(err){errors.push([sheet.href,String(err)])}}
 for(const sheet of document.styleSheets)scan(sheet)
 const animations=document.getAnimations().map(a=>({node:id(a.effect?.target),name:a.animationName||a.id,timing:a.effect?.getTiming(),loop:a.effect?.getTiming().iterations===Infinity,frames:a.effect?.getKeyframes()}))
 return {structure:{sections:structure,svgDefinitions:[...document.querySelectorAll('#svg-templates svg')].map(e=>e.outerHTML)},
 tokens:{fonts:[...document.fonts].map(f=>({family:f.family,status:f.status,weight:f.weight,style:f.style})),faces,palette:Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,[...v]])),styles:styles.map(JSON.parse),elements,pseudo},
 motion:{appear:document.getElementById('__framer__appearAnimationsContent')?.textContent, motions:motions.map(JSON.parse),index:'See tokens.elements and tokens.pseudo for motion indexes. Labels are tag|id|Framer name|first class.',markers,keyframes,rules,errors,animations,scrollColumns:['scrollY','timeMs','transform','opacity','filter','translate','scale','clipPath'],scrollSamples:Object.fromEntries(Object.entries(historyFrames).filter(([,v])=>v.length>1))}}
 },map)
 data.tokens.fontUrls=[...fonts]
 data.tokens.httpFailures=failures
 data.motion.hover=[]
 const targets=await page.evaluate(()=>{
 window.targets=[...document.querySelectorAll('#main a,#main button,#main [role=button],#main [data-framer-name*="card" i]')].filter(e=>e.offsetHeight&&(parts[0].contains(e)||e.offsetHeight>=25||e.matches('button,[role=button]')))
 window.capture=e=>[e,...e.querySelectorAll('*')].map(t=>{
 const s=getComputedStyle(t),r=t.getBoundingClientRect(),o=e.getBoundingClientRect()
 return {label:label(t),x:r.x-o.x,y:r.y-o.y,width:r.width,height:r.height,...Object.fromEntries('color backgroundColor backgroundImage border borderRadius boxShadow opacity transform scale translate rotate transition transitionDuration transitionTimingFunction fill stroke filter --border-color'.split(' ').map(k=>[k,s[k]||s.getPropertyValue(k)]))}
 })
 return targets.map(e=>({node:all().indexOf(e),label:label(e),text:e.innerText,href:e.href}))
 })
 for(const [i,target] of targets.entries()){
 await page.mouse.move(1,1)
 await page.evaluate(i=>parts[1].contains(targets[i])?scrollTo({top:0,behavior:'instant'}):targets[i].scrollIntoView({block:'center',behavior:'instant'}),i)
 await pause(350)
 const [before,x,y]=await page.evaluate(i=>{const e=targets[i],r=e.getBoundingClientRect();for(const fx of [.5,.2,.8,.05,.95])for(const fy of [.5,.2,.8]){
 const x=r.x+r.width*fx,y=r.y+r.height*fy
 if(e.contains(document.elementFromPoint(x,y)))return [capture(e),x,y]
 }
 return [capture(e),r.x+r.width/2,r.y+r.height/2]},i)
 await page.evaluate(i=>{
 const e=targets[i]
 window.trace=[]
 e.addEventListener('pointerenter',()=>{
 const start=performance.now()
 function tick(){
 const ms=performance.now()-start
 trace.push([+ms.toFixed(1),capture(e).map(v=>[v.transform,v.opacity,v.color,v.backgroundColor,v.x,v.y])])
 if(ms<760)requestAnimationFrame(tick)
 }
 tick()
 },{once:true})
 },i)
 await page.mouse.move(x,y)
 const start=Date.now(),samples=[]
 for(const t of [50,180,400,850]){
 await pause(Math.max(0,t-(Date.now()-start)))
 const sample=await page.evaluate(({i,before})=>{
 const e=targets[i],changes=[]
 capture(e).forEach((v,j)=>{const delta={}
 for(const [k,value] of Object.entries(v))if(value!==before[j]?.[k])delta[k]=[before[j]?.[k],value]
 if(Object.keys(delta).length)changes.push({j,label:v.label,delta})})
 return {hovered:e.matches(':hover'),changes,animations:e.getAnimations({subtree:true}).map(a=>({target:label(a.effect.target),timing:a.effect.getTiming(),frames:a.effect.getKeyframes()}))}
 },{i,before})
 samples.push({ms:Date.now()-start,...sample})
 }
 const curves=await page.evaluate(()=>{
 const curves=[]
 for(let j=0;j<(trace[0]?.[1].length||0);j++){
 const points=trace.map(([ms,values])=>[ms,...(values[j]||[])])
 const changes=points.filter((p,i)=>!i||p.slice(1).some((v,k)=>v!==points[i-1][k+1]))
 if(changes.length>1)curves.push({j,lastChangeMs:changes.at(-1)[0],points:changes})
 }
 return curves
 })
 data.motion.hover.push({...target,samples,curves})
 }
 console.log(mode,'hover',targets.length,'missed',data.motion.hover.filter(h=>!h.samples.at(-1).hovered).map(h=>h.text))
 data.motion.curveColumns=['ms from pointerenter','transform','opacity','color','backgroundColor','relativeX','relativeY']
 if(refresh){
 const prev=JSON.parse(fs.readFileSync('_reference/motion.json'))
 Object.assign(prev[mode],{rules:data.motion.rules,appear:data.motion.appear,hover:data.motion.hover,curveColumns:data.motion.curveColumns})
 for(const a of prev[mode].animations)if(a.timing.iterations===null)a.timing.iterations='infinite'
 save('motion.json',prev)
 await page.close()
 continue
 }
 for(const [key,value] of Object.entries(data)){
 const file='_reference/'+key+'.json', prior=mode==='desktop'?{url}:JSON.parse(fs.readFileSync(file))
 save(key+'.json',{...prior,[mode]:{viewport:{width,height},...value}})
 }
 await page.close()
}
await browser.close()

