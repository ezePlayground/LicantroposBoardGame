import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { releaseCues } from './release-cues'
import { releaseCatalog } from './roster-data'
import './styles.css'

const canvas = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim()
document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = canvas

createRoot(document.getElementById('root')!).render(
  <StrictMode><App catalog={releaseCatalog} cueManifest={releaseCues} spanishOnly /></StrictMode>,
)
