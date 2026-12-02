import { useEffect } from 'react'

const FOCUSABLE = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled])', 'select:not([disabled])',
  'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])',
].join(',')

const visible = (el) => el.getClientRects().length > 0

/**
 * Piège le focus clavier dans `ref` tant que le composant est monté.
 * - à l'ouverture : focus sur `initialFocus` (sinon le 1er élément focusable) ;
 * - Tab / Maj+Tab bouclent à l'intérieur ;
 * - à la fermeture : focus rendu à `returnFocus` (sinon à l'élément actif à l'ouverture).
 * `returnFocus` est lu au moment de la fermeture : on peut le mettre à jour entre-temps.
 */
export default function useFocusTrap(ref, { initialFocus, returnFocus } = {}) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const opener = document.activeElement

    const start = initialFocus?.current || root.querySelector(FOCUSABLE) || root
    start.focus({ preventScroll: true })

    const onKey = (e) => {
      if (e.key !== 'Tab') return
      const items = [...root.querySelectorAll(FOCUSABLE)].filter(visible)
      if (items.length === 0) { e.preventDefault(); return }
      const first = items[0]
      const last = items[items.length - 1]
      const inside = root.contains(document.activeElement)
      if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('keydown', onKey)
      // volontaire : on veut la valeur à jour au moment de la fermeture
      // eslint-disable-next-line react-hooks/exhaustive-deps
      const target = returnFocus?.current || opener
      if (target && target.isConnected && typeof target.focus === 'function') target.focus()
    }
  }, [ref, initialFocus, returnFocus])
}
