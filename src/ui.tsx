import type {ComponentPropsWithoutRef,MouseEvent,ReactNode} from 'react'
import {fit} from './presets.json'
import {isInternalHref,shouldInterceptClick,useRouter} from './router'

type Tone={tone?:'light'|'dark'}
type Anchor=ComponentPropsWithoutRef<'a'>
type ButtonProps=Tone & {arrow?:boolean} & ((Anchor & {href:string}) | (ComponentPropsWithoutRef<'button'> & {href?:never}))

function Arrow(){
 return <svg viewBox="0 0 24 24" fill="transparent" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
  <g transform="translate(7 7)"><path d="M0 0H10V10"/><path d="M0 10L10 0"/></g>
 </svg>
}
export function Button({tone='light',arrow=true,className='',children,...props}:ButtonProps){
 const {navigate}=useRouter()
 const classes=['action','type-action',tone,arrow?'with-arrow':'plain',className].join(' ')
 const body=<>{children}{arrow&&<span className="arrow" aria-hidden="true"><Arrow/><Arrow/></span>}<span aria-hidden="true" className="rule"/></>
 if(props.href!==undefined){
  const {href,onClick,target,...anchorProps}=props
  const handleClick=(event:MouseEvent<HTMLAnchorElement>)=>{
   onClick?.(event)
   if(isInternalHref(href)&&shouldInterceptClick(event,target)){
    event.preventDefault()
    navigate(href)
   }
  }
  return <a {...anchorProps} href={href} target={target} onClick={handleClick} className={classes}>{body}</a>
 }
 return <button type="button" {...props} className={classes}>{body}</button>
}
export function Link({className='',children,href,onClick,target,...props}:Anchor & {children:string}){
 const {navigate}=useRouter()
 const handleClick=(event:MouseEvent<HTMLAnchorElement>)=>{
  onClick?.(event)
  if(isInternalHref(href)&&shouldInterceptClick(event,target)){
   event.preventDefault()
   navigate(href)
  }
 }
 return <a {...props} href={href} target={target} onClick={handleClick} className={'roll type-body '+className}>
  <span>{children}</span><span aria-hidden="true">{children}</span>
 </a>
}
export function Badge({tone='dark',className='',children,...props}:Tone & ComponentPropsWithoutRef<'span'>){
 return <span {...props} className={'badge type-caption '+tone+' '+className}>
  <span className="dot" aria-hidden="true"/>{children}
 </span>
}
export function Container({children,className='',...props}:ComponentPropsWithoutRef<'div'>){
 return <div {...props} className={'frame '+className}><div className="mx-auto w-full max-w-ref-1440">{children}</div></div>
}
export function FitText({variant,children}:{variant:'display'|'wordmark';children:ReactNode}){
 const i=variant==='display'?0:1
 return <span className="fit-text">{(['mobile','desktop'] as const).map(mode=>
  <svg key={mode} className={'fit-'+mode} viewBox={fit[mode][i]} width="100%">
   <foreignObject width="100%" height="100%" overflow="visible"><p className={'type-'+variant}>{children}</p></foreignObject>
  </svg>)}</span>
}
