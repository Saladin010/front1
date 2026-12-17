import {createContext,useContext,useEffect,useRef,type ReactNode,type RefObject} from 'react'
import {motion,MotionConfig,useReducedMotion,type Transition} from 'framer-motion'
import Lenis from 'lenis'
import {appear} from './presets.json'

const {transition, ...visible}=appear.animate
export const reveal:Transition={...transition,type:'tween',ease:transition.ease as [number,number,number,number]}
// Tunable defaults where the capture only contains sampled positions.
export const spring:Transition={type:'spring',mass:1,stiffness:210,damping:29}
export const viewport={once:true,amount:0.12}
export const stagger=0.02
export const scrollOptions={lerp:0.1,smoothWheel:true,autoRaf:true,anchors:true}

const LenisContext=createContext<RefObject<Lenis|null>>({current:null})

export function useLenis(){
 return useContext(LenisContext)
}

export function Foundation({children}:{children?:ReactNode}){
 const reduced=useReducedMotion()
 const lenisRef=useRef<Lenis|null>(null)
 useEffect(()=>{
  if(reduced){
   lenisRef.current=null
   return
  }
  const scroll=new Lenis(scrollOptions)
  lenisRef.current=scroll
  return ()=>{
   scroll.destroy()
   lenisRef.current=null
  }
 },[reduced])
 return (
  <LenisContext.Provider value={lenisRef}>
   <MotionConfig transition={reveal} reducedMotion="user">{children}</MotionConfig>
  </LenisContext.Provider>
 )
}

type Props={children:ReactNode; className?:string; delay?:number}
export function RevealOnScroll({children,className,delay=0}:Props){
 const reduced=useReducedMotion()
 return <motion.div className={className} initial={reduced?false:appear.initial}
  whileInView={visible} viewport={viewport} transition={{...reveal,delay}}>{children}</motion.div>
}

export function WordReveal({children,className,delay=0}:Props & {children:string}){
 const reduced=useReducedMotion()
 return <motion.span className={className} initial={reduced?false:'hidden'} whileInView="shown"
  viewport={viewport} variants={{shown:{transition:{staggerChildren:stagger,delayChildren:delay}}}}>
  {children.split(/(\s+)/).map((word,i)=>i%2?word:
   <motion.span key={i} className="inline-block" transition={reveal}
    variants={{hidden:{y:20,opacity:0.001},shown:{y:0,opacity:1}}}>{word}</motion.span>)}
 </motion.span>
}
