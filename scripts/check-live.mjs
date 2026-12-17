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
await page.goto(url,{waitUntil:'networkidle'})
await page.waitForTimeout(1700)
const header=page.locator('header:visible').first()
if(mode==='mobile')break
await page.evaluate(()=>scrollTo(0,1550));await page.waitForTimeout(1500)
await page.mouse.click(1334,35);await page.waitForTimeout(1600)
await page.screenshot({path:'_actual/live-menu-desktop.png'})
console.log(await header.evaluate(e=>[...e.querySelectorAll('a')].map(t=>[t.innerText.split('\n')[0],t.getBoundingClientRect().x,t.getBoundingClientRect().y,t.offsetHeight,getComputedStyle(t.querySelector('p')).fontSize])))
break
}await browser.close()
