import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { previewCues } from './preview-cues'
import { previewCatalog } from './roster-data'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode><App catalog={previewCatalog} cueManifest={previewCues} preview /></StrictMode>,
)
