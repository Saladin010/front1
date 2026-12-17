import fs from 'node:fs'
import {PNG} from 'pngjs'
const read=f=>JSON.parse(fs.readFileSync('_actual/'+f+'.json'))
const png=f=>PNG.sync.read(fs.readFileSync(f+'.png'))
const overview=new PNG({width:450,height:1712})
let html=`<!doctype html><html lang="ar" dir="rtl"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forma · مقارنة الصفحة</title>
<style>body{font:16px/1.8 system-ui;margin:auto;max-width:1100px;padding:3vw;color:#202020;background:#faf9f6}table{width:100%;white-space:nowrap;border-collapse:collapse}th,td{text-align:start;padding:8px;border-bottom:1px solid #ddd}a{color:#095960}p{max-width:80ch}div{overflow:auto}summary{cursor:pointer;color:#095960}figure{display:flex;direction:ltr;margin:0;align-items:flex-start}img{width:50%;height:auto}h2{border-top:1px solid;padding-top:1em;margin-top:2em}</style>
<h1>Forma Studio · مراجعة الصفحة الرئيسية</h1>
<p>في كل مقارنة يظهر المرجع يسارًا والتنفيذ يمينًا. خرائط الفروق تعرض أكبر فرق بين قنوات اللون مضروبًا في أربعة بالأحمر. عمود «أي فرق» يحسب حتى فرق درجة واحدة. كل الأعداد بالبكسل.</p>
<ul><li>الخطوط — فحص العائلة والحجم والوزن وارتفاع السطر وتباعد الحروف لكل نمط.</li>
<li>المحاذاة — تصحيح توسيط وصف آخر رقم على الموبايل، ومراجعة مواضع الأقسام وارتفاعاتها.</li>
<li>الألوان والحدود والظلال — تصحيح خلفية شريط التنقل بعد التمرير واستعادة شارة Framer بحوافها وظلها. الفحص البصري يشمل حدود الكروت.</li>
<li>الصور والأيقونات — مراجعة قص صور الخدمات، وحجم الشعار وطول خط زر القائمة، والتفاف النصوص. ما زالت هناك فروق في بعض حواف الحروف والصور.</li>
<li>الحركة — فحص فتح القائمة وإغلاقها، وثبات الخدمات، وانتقالات الأزرار والكروت والشهادات والأسئلة. القياسات تخص حالات مستقرة، ولا تثبت تطابق كل إطار أو توقيت النبضات.</li></ul>`
for(const mode of ['desktop','mobile']){
 const r=read(mode), b=read('before/'+mode),mobile=mode==='mobile'
 const ref=png('_reference/'+mode+'-full'),act=png('_actual/'+mode+'-full')
 if(ref.width!==act.width||ref.height!==act.height)throw Error('Full dimensions differ')
 let any=0,over=0,high=0
 for(let k=0;k<ref.data.length;k+=4){
  const d=Math.max(...[0,1,2].map(j=>Math.abs(ref.data[k+j]-act.data[k+j])))
  if(d)any++
  if(d>5)over++
  if(d>25)high++
 }
 const step=mobile?9:8
 for(const [i,p] of [ref,act].entries())for(let y=0;y<p.height;y+=step)for(let x=0;x<p.width;x+=step){
  let k=(y*p.width+x)*4
  overview.data.set(p.data.subarray(k,k+4),4*((y/step)*450+(mobile?362+i*44:i*180)+x/step))
 }
 console.log(mode,any,over,high,100*over/(act.width*act.height))
 html+=`<h2>${mobile?'الموبايل · 390 × 844':'الكمبيوتر · 1440 × 900'}</h2>
 <p>ارتفاع الصفحة ${act.height} بكسل. من إجمالي ${act.width*act.height} بكسل تغيّر ${any} بأي درجة، وتجاوز الفرق 5 درجات في ${over} بكسل (${(100*over/(act.width*act.height)).toFixed(4)}٪)، وتجاوز 25 في ${high}. لقطات الأقسام المرجعية منفصلة، وقد تختلف فيها مرحلة الحركة عن اللقطة الكاملة.</p>
 <p>اختلافات الأنماط ${r.typeChecks.filter(t=>t.mismatches.length).length} من ${r.typeChecks.length}، حالات تجاوز العرض ${r.overflow.length}، أخطاء الصفحة ${r.errors.length}، اختبارات التفاعل المسجلة ${r.interactions.length}.</p>
 <p><a href="${mode}.json">القياسات</a> · <a href="${mode}-full.png">الصفحة</a> · <a href="${mode}-header.png">الشريط</a> · <a href="${mode}-menu.png">القائمة</a> · <a href="${mode}-hero-hover.png">الزر</a> · <a href="${mode}-card-hover.png">الكارت</a></p>
 <details><summary>عرض الصفحة كاملة جنبًا إلى جنب</summary><figure><img src="../_reference/${mode}-full.png"><img src="${mode}-full.png"></figure></details>
 <div><table><tr><th>القسم</th><th>فرق الموضع / الارتفاع</th><th>أي فرق</th><th>فوق 5 قبل</th><th>فوق 5 الآن</th><th>فوق 25</th><th>خريطة</th></tr>`
 r.sections.forEach((s,i)=>{
  const f='section-'+String(i).padStart(2,'0')+'-'+s.name+'-'+mode
  html+=`<tr><td dir=ltr><a href="${f}-pair.png">${i} · ${s.name}</a></td><td>${s.dy} / ${s.dh}</td><td>${s.different}</td><td><a href="before/${f}-pair.png">${b.sections[i].over5}</a></td><td>${s.over5}</td><td>${s.over25}</td><td><a href="${f}-diff.png">الفرق</a></td></tr>`
 })
 html+='</table></div>'
}
fs.writeFileSync('_actual/overview.png',PNG.sync.write(overview))
fs.writeFileSync('_actual/index.html',html+'</html>')

