import { motion, useReducedMotion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { PenTool, Lightbulb, Share2 } from 'lucide-react'
import Bricks from '../components/Bricks'
import DeskScene from '../components/DeskScene'
import { langOf } from '../components/lang'
import './Hero.css'

const ROLES = ['développeur', 'étudiant en informatique', 'amateur de vanilla latté', 'fan de la prestigieuse Karmine Corp', '개발자', "coréen à ses heures perdues"]

/* Machine à écrire : un tour complet de la liste, puis arrêt sur le premier mot
   (pas de contenu qui bouge indéfiniment — WCAG 2.2.2). Statique si l'OS demande moins d'animations.
   Tous les changements d'état passent par un timer : aucun setState synchrone dans l'effet. */
function useTypewriter(words, speed = 90, pause = 1400) {
  const reduced = useReducedMotion()
  const [s, setS] = useState({ i: 0, text: '', deleting: false })

  useEffect(() => {
    if (reduced) return
    const word = words[s.i % words.length]
    const lapDone = s.i === words.length // revenu au premier mot après un tour
    if (!s.deleting && s.text === word) {
      if (lapDone) return
      const t = setTimeout(() => setS((p) => ({ ...p, deleting: true })), pause)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setS((p) => {
      if (p.deleting && p.text === '') return { i: p.i + 1, text: '', deleting: false }
      return { ...p, text: p.deleting ? word.slice(0, p.text.length - 1) : word.slice(0, p.text.length + 1) }
    }), s.deleting ? speed / 2 : speed)
    return () => clearTimeout(t)
  }, [s, words, speed, pause, reduced])

  return reduced ? words[0] : s.text
}

const fade = (delay) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
})
// Le nom est l'élément LCP : il glisse sans partir d'une opacité nulle, donc il est peint tout de suite
const rise = { initial: { y: 30 }, animate: { y: 0 }, transition: { duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] } }

const TRIO = [
  { icon: PenTool, title: 'Créer', desc: 'Donner vie aux idées.' },
  { icon: Lightbulb, title: 'Apprendre', desc: 'Explorer sans relâche.' },
  { icon: Share2, title: 'Partager', desc: 'Transmettre mes trouvailles.' },
]

export default function Hero() {
  const role = useTypewriter(ROLES)
  return (
    <section id="hero" className="hero">
      <div className="hero__panel">
        <Bricks />
        <div className="hero__content">
          <div className="hero__main">
            <div className="hero__text">
              <motion.p className="mono" {...fade(0.3)}>&gt; portfolio _</motion.p>
              <motion.h1 className="hero__name" {...rise}>Jérémy <br />DELFINO</motion.h1>
              <motion.p className="hero__lead" {...fade(0.55)}>
                Étudiant en informatique <span aria-hidden="true">&amp;&amp;</span><span className="sr-only">et</span> développeur freelance.
              </motion.p>
              <motion.div className="hero__cta" {...fade(0.7)}>
                <a href="#projects" className="btn btn--primary btn--lg">Voir mes projets</a>
                <a href="#contact" className="btn btn--ghost btn--lg">Me contacter</a>
              </motion.div>
            </div>
            <motion.div className="hero__visual" {...fade(0.5)}>
              <p className="sr-only">
                Sur l’écran défilent :{' '}
                {ROLES.map((r, i) => (
                  <span key={r} lang={langOf(r)}>{r}{i < ROLES.length - 1 ? ', ' : '.'}</span>
                ))}
              </p>
              <DeskScene role={role} />
            </motion.div>
          </div>
          <div className="hero__trio">
            {TRIO.map(({ icon: Icon, title, desc }, i) => (
              <motion.article key={title} className="trio" {...fade(0.85 + i * 0.12)}>
                <div className="trio__icon" aria-hidden="true"><Icon size={28} strokeWidth={2.2} /></div>
                <div><p className="trio__title">{title}</p><p className="trio__desc">{desc}</p></div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
