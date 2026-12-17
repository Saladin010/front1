import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { useReducedMotion } from 'framer-motion'
import { useLenis } from './motion'

export type RouterState = {
  pathname: string
  hash: string
  navigate: (to: string) => void
  isActive: (href: string) => boolean
}

const RouterContext = createContext<RouterState>({
  pathname: '/',
  hash: '',
  navigate: () => {},
  isActive: () => false,
})

export function normalizePath(path: string): string {
  const clean = (path.split('?')[0] || '/').trim()
  if (clean.length > 1) return clean.replace(/\/+$/, '') || '/'
  return clean || '/'
}

export function isInternalHref(href?: string): href is string {
  return Boolean(href && (href.startsWith('/') || href.startsWith('#')))
}

export function parseHref(href: string, currentPathname: string): { pathname: string; hash: string } {
  if (href.startsWith('#')) {
    return { pathname: normalizePath(currentPathname), hash: href }
  }
  const url = new URL(href, typeof window !== 'undefined' ? window.location.origin : 'http://localhost')
  return { pathname: normalizePath(url.pathname), hash: url.hash }
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const lenisRef = useLenis()
  const reduced = useReducedMotion()
  const [locationState, setLocationState] = useState(() => ({
    pathname: typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
    hash: typeof window !== 'undefined' ? window.location.hash : '',
    navKey: 0,
  }))
  const prevPathRef = useRef(locationState.pathname)
  const mountedRef = useRef(false)

  useEffect(() => {
    const onPopState = () => {
      setLocationState(prev => ({
        pathname: normalizePath(window.location.pathname),
        hash: window.location.hash,
        navKey: prev.navKey + 1,
      }))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((to: string) => {
    if (!isInternalHref(to)) {
      window.location.assign(to)
      return
    }
    const currentPath = normalizePath(window.location.pathname)
    const { pathname: nextPath, hash: nextHash } = parseHref(to, currentPath)
    const nextUrl = nextPath + nextHash
    const currentUrl = currentPath + window.location.hash
    if (nextUrl !== currentUrl) {
      window.history.pushState(null, '', nextUrl)
    }
    setLocationState(prev => ({
      pathname: nextPath,
      hash: nextHash,
      navKey: prev.navKey + 1,
    }))
  }, [])

  useEffect(() => {
    const { pathname, hash } = locationState
    const pathChanged = prevPathRef.current !== pathname
    prevPathRef.current = pathname

    const isInitialLoad = !mountedRef.current
    mountedRef.current = true

    if (isInitialLoad && !hash) return

    const lenis = lenisRef.current

    if (pathChanged) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo(0, 0)
      }
    }

    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      lenisRef.current?.resize()
      if (hash) {
        const targetId = decodeURIComponent(hash.slice(1))
        const scrollToElement = () => {
          const el = document.getElementById(targetId)
          if (!el) return false
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el)
          } else {
            el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
          }
          return true
        }
        if (!scrollToElement()) {
          raf2 = requestAnimationFrame(() => {
            scrollToElement()
          })
        }
      } else if (!pathChanged) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0)
        } else {
          window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
        }
      }
    })

    return () => {
      cancelAnimationFrame(raf1)
      if (raf2) cancelAnimationFrame(raf2)
    }
  }, [locationState, lenisRef, reduced])

  const isActive = useCallback(
    (href: string) => {
      if (!isInternalHref(href)) return false
      const { pathname: targetPath, hash: targetHash } = parseHref(href, locationState.pathname)
      const currentPath = locationState.pathname

      if (targetPath === '/' && targetHash === '#service') {
        return (currentPath === '/' || currentPath === '/home') && locationState.hash === '#service'
      }
      if (targetPath === '/' && (!targetHash || targetHash === '#hero')) {
        return (currentPath === '/' || currentPath === '/home') && locationState.hash !== '#service'
      }
      if (targetPath === '/projects') {
        return currentPath === '/projects' || currentPath === '/projects/project' || currentPath.startsWith('/projects/')
      }
      if (targetPath === '/privacy-policy') {
        return currentPath === '/privacy-policy' || currentPath === '/legals/privay-policy' || currentPath === '/legals/privacy-policy'
      }
      if (targetPath === '/terms-conditions') {
        return currentPath === '/terms-conditions' || currentPath === '/legals/terms-conditions'
      }
      return currentPath === targetPath
    },
    [locationState.pathname, locationState.hash]
  )

  const value = useMemo<RouterState>(
    () => ({
      pathname: locationState.pathname,
      hash: locationState.hash,
      navigate,
      isActive,
    }),
    [locationState.pathname, locationState.hash, navigate, isActive]
  )

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter() {
  return useContext(RouterContext)
}

export function shouldInterceptClick(event: MouseEvent<HTMLAnchorElement>, target?: string): boolean {
  if (event.defaultPrevented) return false
  if (event.button !== 0) return false
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
  if (target && target !== '_self') return false
  return true
}
