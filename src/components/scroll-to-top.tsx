import { useLayoutEffect } from "react"
import { useLocation } from "react-router-dom"

/** Ensures every route navigation starts at the very top of the page. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useLayoutEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: "smooth" })
        return
      }
    }

    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }

    scrollToTop()
    const rafId = window.requestAnimationFrame(scrollToTop)
    return () => window.cancelAnimationFrame(rafId)
  }, [pathname, hash])

  return null
}
