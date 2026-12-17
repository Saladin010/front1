const ref = require('./src/theme.json')
module.exports = {
 content:['./index.html','./src/**/*.{tsx,ts}'],
 theme:{extend:{
  ...ref,
  fontFamily:{sans:['"Mona Sans"','"Mona Sans Placeholder"','sans-serif'],input:['Inter','sans-serif']},
  transitionTimingFunction:Object.fromEntries(['roll','arrow','line','reveal'].map(k=>[k,'var(--ease-'+k+')']))
 }},
 plugins:[require('tailwindcss/plugin')(({matchUtilities})=>{
  for(const prop of ['rowGap','columnGap','textShadow']){
   matchUtilities({[prop.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())]:v=>({[prop]:v})},{values:ref[prop]})
  }
 })]
}
