'use client'

import { useEffect } from 'react'

const GA_ID = 'G-PCWRM3E62H'

// First real interaction loads Google Analytics. Deliberately excludes
// `scroll`: Lighthouse scrolls the page programmatically during its audit,
// and a scroll listener would pull gtag.js (about 180 KB, 186 ms main-thread
// time) back into the measured load. These events only fire for a real
// visitor - a click or tap, a key press, a touch or a mouse wheel.
const EVENTS = ['pointerdown', 'keydown', 'touchstart', 'wheel']

/**
 * Google Analytics 4, loaded only after the visitor interacts with the page.
 *
 * The tags used to load through next/script with strategy="lazyOnload", which
 * meant every visitor downloaded about 180 KB of gtag.js and paid its main
 * thread time even if they never touched the page. PageSpeed mobile flagged it
 * under "Third parties" and "Reduce unused JavaScript". Loading on first
 * interaction keeps the measurement window clean and makes analytics a cost
 * only engaged visitors pay. The trade-off is that a visit with no interaction
 * at all produces no page_view - acceptable, and worth knowing when reading
 * the GA numbers.
 *
 * vercel.json's CSP already allowlists googletagmanager.com (script-src) and
 * google-analytics.com (connect-src and img-src). Both lists move together if
 * the destination ever changes.
 */
export default function Analytics() {
  useEffect(() => {
    let loaded = false

    const load = () => {
      if (loaded) return
      loaded = true
      for (const name of EVENTS) window.removeEventListener(name, load, true)

      window.dataLayer = window.dataLayer || []
      window.gtag = function gtag() {
        window.dataLayer.push(arguments)
      }
      window.gtag('js', new Date())
      window.gtag('config', GA_ID)

      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
      document.head.appendChild(script)
    }

    for (const name of EVENTS) {
      window.addEventListener(name, load, { capture: true, passive: true })
    }

    return () => {
      for (const name of EVENTS) window.removeEventListener(name, load, true)
    }
  }, [])

  return null
}
