import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const output = '_actual/' + (process.argv[2] ? process.argv[2] + '/' : '')
fs.mkdirSync(output, {recursive:true})
const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
const reference=JSON.parse(fs.readFileSync('_reference/structure.json'))
const save=(name,data)=>fs.writeFileSync(output+name,JSON.stringify(data,null,2))
const read=name=>PNG.sync.read(fs.readFileSync('_reference/'+name+'.png'))
const write=(name,img)=>fs.writeFileSync(output+name+'.png',PNG.sync.write(img,{deflateLevel:2}))
const results={}
async function run(mode) {
 const {viewport,sections}=reference[mode]
 const {width,height}=viewport
 const mobile=mode==='mobile'
 const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
 p.setDefaultTimeout(8000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const pause=ms=>p.waitForTimeout(ms)
 await p.goto('http://127.0.0.1:5183/',{waitUntil:'networkidle',timeout:60000})
 await p.evaluate(async()=>{await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode()))})
 const scroll=async(y,behavior='instant')=>p.evaluate(([top,behavior])=>scrollTo({top,behavior}),[y,behavior])
 const layout=()=>p.evaluate(()=>({width:document.documentElement.scrollWidth, height:document.documentElement.scrollHeight,scrollY}))
 const start=await layout()
 const overflow=[]
 for(let y=0;y<start.height;y+=Math.floor(height*.55)){
   await scroll(y,'smooth')
   await pause(400)
   const box=await layout()
   if(box.width>width)overflow.push(box)
 }
 await pause(1500)
 await scroll(0,'smooth')
 await p.waitForFunction(()=>scrollY===0)
 await pause(1900)
 const rects=await p.locator('header.studio-header,#root > section,footer.studio-footer').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().toJSON()))
 const actual=PNG.sync.read(await p.screenshot({fullPage:true,path:output+mode+'-full.png',timeout:60000}))
 const report=results[mode]={viewport,start,overflow,errors,sections:[],interactions:[]}
 for(const [i,s] of sections.entries()){
  const name='section-'+String(i).padStart(2,'0')+'-'+s.name+'-'+mode
  const ref=read(name),r=rects[i], y=Math.round(r.y),h=Math.round(r.y+r.height)-y
  const img=new PNG({width,height:h})
  PNG.bitblt(actual,img,0,y,width,Math.min(h,actual.height-y),0,0)
  write(name,img)
  const diff=new PNG({width,height:Math.max(ref.height,h)}),pair=new PNG({width:width*2,height:diff.height})
  PNG.bitblt(ref,pair,0,0,width,ref.height,0,0)
  PNG.bitblt(img,pair,0,0,width,h,width,0)
  let different=0,over5=0,over25=0,max=0,sum=0
  for(let k=0;k<diff.data.length;k+=4){
   const delta=Math.max(Math.abs(img.data[k]-ref.data[k]),Math.abs(img.data[k+1]-ref.data[k+1]),Math.abs(img.data[k+2]-ref.data[k+2]))|| (k>=img.data.length||k>=ref.data.length?255:0)
   if(delta)different++
   if(delta>5)over5++
   if(delta>25)over25++
   sum+=delta;max=Math.max(max,delta)
   diff.data[k]=Math.min(255,delta*4);diff.data[k+3]=255
  }
  write(name+'-diff',diff)
  write(name+'-pair',pair)
  const stats={name:s.name,y:r.y,height:r.height,dy:r.y-s.y,dh:r.height-s.height,different,over5,over25,max,mean:sum/(width*h)}
  report.sections.push(stats)
  console.log(mode,s.name,stats.dy,stats.dh,different,over5,over25,max)
 }
 save(mode+'.json',report)
 const tokens=JSON.parse(fs.readFileSync('_reference/tokens.json'))[mode]
 const classes={brand:[43,43],body:[49,60],action:[131,84],display:[144,97],caption:[156,109],h2:[163,116],metric:[203,156],lead:[223,176],h1:[296,249],h3:[443,396],h4:[545,498],quote:[645,598],h5:[700,653],title:[766,719],input:[798,751],wordmark:[931,884]}
 report.typeChecks=[]
 for(const [name,ids] of Object.entries(classes)){
 const expected=tokens.styles[tokens.elements[ids[mobile?1:0]].style]
 const measured=await p.locator('.type-'+name+':visible').first().evaluate(el=>Object.fromEntries(['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing'].map(k=>[k,getComputedStyle(el)[k]])))
 const mismatches=Object.keys(measured).filter(k=>measured[k]!==expected[k]&&!(k==='letterSpacing'&&expected[k]==='normal'&&measured[k]==='0px'))
 report.typeChecks.push({name,measured,mismatches})
 }
 report.images=await p.evaluate(()=>[...document.images].map(i=>({url:i.currentSrc,fit:getComputedStyle(i).objectFit,width:i.getBoundingClientRect().width,height:i.getBoundingClientRect().height})))
 const record=(test,value)=>{report.interactions.push({test,value});save(mode+'.json',report)}
 const checkWidth=async label=>{const box=await layout();if(box.width!==width)overflow.push({label,...box})}
 const measure=async(selector,index=0)=>p.locator(selector).nth(index).evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,line:s.lineHeight,tracking:s.letterSpacing,color:s.color,background:s.backgroundColor,border:s.border,radius:s.borderRadius,shadow:s.boxShadow,padding:s.padding,gap:s.gap,transform:s.transform,transition:s.transitionDuration}})
 report.styles={}
 for(const selector of ['.studio-brand','.studio-intro p','.studio-image','#about h2','#about .about-number','#projects h2','.work-line','.service-card','.service-card h3','.process-step h3','.reviews-body blockquote','.review-rating','.faq-item button','#cta-title','footer h2','footer input','.footer-bottom p']){
 report.styles[selector]=await measure(selector)
 }
 const menu=async()=>{
 const toggle=p.locator('.studio-toggle')
 if(mobile)await toggle.tap();else await toggle.click()
 await pause(1500)
 const count=await p.locator('#studio-menu a').count()
 await checkWidth('open menu')
 await p.screenshot({path:output+mode+'-menu.png'})
 if(mobile)await toggle.tap();else await toggle.click()
 await p.locator('#studio-menu').waitFor({state:'detached'})
 await pause(700)
 record('menu',{count,closed:await toggle.getAttribute('aria-expanded')})
 }
 if(mobile)await menu()
 await scroll(height+180);await pause(1200)
 record('header after hero',await measure('.studio-header'))
 await p.locator('.studio-header').screenshot({path:output+mode+'-header.png'})
 if(!mobile)await menu()
 await scroll(0);await pause(900)
 const center=async el=>{await p.mouse.move(2,2);await el.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await pause(280)}
 const hover=async(el,ms=1200)=>{await center(el);await el.hover();await pause(ms);await checkWidth('hover')}
 if(!mobile){
  const link=p.locator('.studio-pages a').first()
  await hover(link,540)
  record('navbar roll',await measure('.studio-pages a span'))
 }
 for(const selector of ['#hero','#about','#projects','#process','#cta','footer']){
   const el=p.locator(selector+' .action').first()
   if(selector==='#hero'){await scroll(0);await el.hover();await pause(1100)}else await hover(el)
   const rule=await measure(selector+' .rule')
   const arrow=await el.locator('svg').count()?await measure(selector+' svg.arrow-icon, '+selector+' .arrow svg'):null
   record(selector+' hover',{hovered:await el.evaluate(e=>e.matches(':hover')),arrow:arrow?.transform,line:rule.transform})
   await el.screenshot({path:output+mode+'-'+selector.replace('#','')+'-hover.png'})
 }
 for(const [i,el] of (await p.locator('.work-card').all()).entries()){
   await hover(el,1650)
   record('card '+i,await el.evaluate(e=>({hovered:e.matches(':hover'),translate:getComputedStyle(e.querySelector('.work-line')).transform,color:getComputedStyle(e.querySelector('.work-line:last-child span')).color})))
   if(!i)await el.screenshot({path:output+mode+'-card-hover.png'})
 }
 await scroll(rects[4].y+1150);await pause(600)
 record('sticky',await p.locator('.service-heading,.service-card').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().y)))
 const slides=[]
 for(const direction of [1,1,1,0,0,0]){
  const btn=p.locator('#testimonials button').nth(direction)
  await center(btn);await btn.click();await pause(700)
  slides.push(await p.locator('#testimonials figcaption p').first().innerText())
  await checkWidth('testimonial')
 }
 record('testimonials',slides)
 for(const el of await p.locator('#faq button').all()){
  const init=await el.getAttribute('aria-expanded')
  await center(el);await el.click();await pause(550)
  assert.notEqual(await el.getAttribute('aria-expanded'),init)
  await checkWidth('faq')
  await el.press('Enter');await pause(550)
  assert.equal(await el.getAttribute('aria-expanded'),init)
 }
 record('FAQ','5 toggles and Enter passed')
 await p.locator('footer input').fill('invalid')
 record('email validation',await p.locator('footer input').evaluate(e=>!e.validity.valid))
 await checkWidth('footer')
 assert.equal(overflow.length,0)
 assert.equal(errors.length,0)
 save(mode+'.json',report)
 await p.close()
}
try { await Promise.all(['desktop','mobile'].map(run)) } finally { await browser.close() }

