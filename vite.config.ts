import {defineConfig} from 'vite'
export default defineConfig({
 server:{watch:{ignored:['**/_actual/**']}},
 build:{rollupOptions:{
  onwarn(warning,warn){
   // Client-only entry. Framer Motion's server component directives are redundant here.
   if(warning.code==='MODULE_LEVEL_DIRECTIVE' && warning.id?.includes('/framer-motion/') && warning.message.includes('use client'))return
   warn(warning)
  }
 }}
})

