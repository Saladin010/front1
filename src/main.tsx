import { createRoot } from 'react-dom/client'
import 'lenis/dist/lenis.css'
import './base.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)
