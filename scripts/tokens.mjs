import {readFileSync, writeFileSync} from 'node:fs'
const read = name => JSON.parse(readFileSync('_reference/'+name+'.json'))
const {desktop:d,mobile:m}=read('tokens')
const motion=read('motion').desktop
const structure=read('structure')
const styles=[...d.styles,...m.styles]
const vars={}, theme={}, rules=[]
function token(group,name,value){
 const id='ref-'+group+'-'+name
 vars[id]=value
 ;(theme[group]??={})['ref-'+name]='var(--'+id+')'
}
const unique=xs=>[...new Set(xs)]
const key=v=>v.replaceAll('px','').replaceAll('.','_').replaceAll(' ','-').replace('%','pct')
const colors=unique(JSON.stringify([d.palette,m.palette,styles]).match(/rgba?\([^)]+\)|#[0-9a-fA-F]{6}/g))
for(const color of colors){
 const name=color.startsWith('#')?color.slice(1):color.match(/[\d.]+/g).map((n,i)=>i<3?Number(n).toString(16).padStart(2,'0'):'-'+Math.round(Number(n)*100)).join('')
 token('colors',name,color)
}
for(const prop of ['padding','margin','gap','rowGap','columnGap','borderRadius','maxWidth','boxShadow','textShadow']){
 const values=unique(styles.map(s=>s[prop]).filter(Boolean))
 values.forEach((v,i)=>{
  token(prop,prop.includes('Shadow')?i:key(v),v)
  if(['padding','margin','gap','rowGap','columnGap'].includes(prop)){
   for(const part of v.split(' '))if(part.endsWith('px'))token('spacing',key(part),part)
  }
 })
}
const style=(t,n)=>t.styles[t.elements[n].style]
const types={brand:[43,43],body:[49,60],action:[131,84],display:[144,97],caption:[156,109],h2:[163,116],metric:[203,156],lead:[223,176],h1:[296,249],h3:[443,396],h4:[545,498],quote:[645,598],h5:[700,653],title:[766,719],input:[798,751],base:[815,768],wordmark:[931,884]}
function fluid(small,large){
 if(small===large)return small
 const a=parseFloat(small)||0,b=parseFloat(large)||0
 const slope=(b-a)/(d.viewport.width-m.viewport.width)
 return 'clamp('+Math.min(a,b)+'px, calc('+(a-390*slope)+'px + '+100*slope+'vw), '+Math.max(a,b)+'px)'
}
for(const [name,[wide,narrow]] of Object.entries(types)){
 const a=style(m,narrow),b=style(d,wide)
 const props=['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing']
 const css=props.map(p=>{
  const id='type-'+name+'-'+p
  vars[id]=fluid(a[p],b[p])
  return p.replace(/[A-Z]/g,x=>'-'+x.toLowerCase())+':var(--'+id+')'
 })
 rules.push('.type-'+name+'{'+css.join(';')+'}')
}
const fonts=unique([...d.faces,...m.faces])
const appear=Object.values(JSON.parse(motion.appear))[0]
const {duration,ease}=appear.default.animate.transition
vars['ease-reveal']='cubic-bezier('+ease.join(',')+')'
vars['duration-reveal']=duration+'s'
vars.gutter=fluid(style(m,98).padding.split(' ')[1],style(d,145).padding.split(' ')[1])
// Normalize recorded movement. Extend incomplete traces to their resting positions.
for(const [name,i,j,axis,distance,ms] of [['roll',1,2,6,-44.8125,417.9],['arrow',8,7,5,20,1000],['line',15,5,5,691,820]]){
 const points=motion.hover[i].curves.find(c=>c.j===j).points
 const stops=points.filter(p=>p[0]<ms).map(p=>((p[axis]-points[0][axis])/distance).toFixed(6)+' '+(100*p[0]/ms).toFixed(3)+'%')
 vars['ease-'+name]='linear('+stops.join(',')+',1 100%)'
 vars['duration-'+name]=ms+'ms'
}
const fit={}
for(const mode of ['mobile','desktop']){
 fit[mode]=structure[mode].sections.flatMap(section=>section.svgs.filter(s=>s.raw.includes('foreignObject')).map(s=>s.raw.match(/viewBox="([^"]+)"/)[1]))
}
const output=(file,value)=>writeFileSync('src/'+file,value+'\n')
output('reference.css',[...fonts,':root {',...Object.entries(vars).map(([k,v])=>'  --'+k+': '+v+';'),'}',...rules,motion.keyframes.find(k=>k.startsWith('@keyframes pulse'))].join('\n'))
output('theme.json',JSON.stringify(theme,null,2))
output('presets.json',JSON.stringify({appear:appear.default,fit},null,2))
console.log(Object.keys(theme.colors).length,'colors,',Object.keys(theme.spacing).length,'spacing values,',Object.keys(types).length,'type styles,',fonts.length,'font faces')

