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
const write=(name,img)=>fs.writeFileSync(output+name+'.png',PNG.sync.write(img))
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
 
 const part=mobile?2:4
 const s=sections[part]
 const ref=read('section-0'+part+'-'+s.name+'-'+mode)
 for(let y=s.y-350;y<s.y+s.height;y+=460){await scroll(y);await pause(160)}
 await pause(1800);await scroll(0);await pause(1500)
 const variations=['.service-layout{will-change:auto}', '.service-heading,.service-card:last-child{will-change:transform}', '.service-layout{will-change:auto}.service-heading,.service-card{will-change:transform}', '.service-stack{will-change:transform}', '.service-layout{transform:translateY(-.375px)}'].map(c=>'.service-heading,.service-card:last-child{transform:none}'+c)
 for(const css of ['body{}',...variations]){
 const tag=await p.addStyleTag({content:css})
 await pause(220);const img=PNG.sync.read(await p.screenshot({fullPage:true}))
 let bands=[0,0,0,0]
 for(let k=0;k<ref.data.length;k+=4){
 const y=Math.floor(k/4/width),x=k/4%width
 const delta=Math.abs(img.data[k+4*width*Math.round(s.y)]-ref.data[k])
 if(delta>5)bands[mobile?y<920?0:y<1090?1:y<1260?2:3:x<620?0:y<1930?1:x<1003?2:3]++
 }
 console.log(mode,css,bands)
 await tag.evaluate(e=>e.remove())
 }
}
try{await Promise.all(['desktop'].map(run))}finally{await browser.close()}


