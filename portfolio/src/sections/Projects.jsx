import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Code2, ImagePlus, Maximize2, Star, X } from 'lucide-react'
import Bricks from '../components/Bricks'
import useFocusTrap from '../components/useFocusTrap'
import './Projects.css'

/* ──────────────────────────────────────────────────────────────────
   Deux façons de fournir les images d'un projet :

   1) public/  →  publicSeq('milo', 3, { ext: 'webp' })
      Génère /milo/01.webp … /milo/03.webp. Indique le nombre exact
      d'images (chaque fichier absent coûte une requête en erreur).
      Vite ne sait PAS lister public/ : c'est le seul moyen.
      Format conseillé : WebP, 1600 px de large max
      (ex. `cwebp -q 80 -resize 1600 0 01.png -o 01.webp`).

   2) src/assets/projets/<dossier>/  →  gallery: 'milo'
      Vraiment automatique (glob à la compilation), aucun count.
   ────────────────────────────────────────────────────────────────── */

// respecte le base path Vite (déploiement en sous-dossier)
const publicUrl = (p) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`

const publicSeq = (folder, count, { ext = 'png', pad = 2 } = {}) =>
  Array.from({ length: count }, (_, i) =>
    publicUrl(`${folder}/${String(i + 1).padStart(pad, '0')}.${ext}`)
  )

const FILES = import.meta.glob(
  '../assets/projets/*/*.{png,jpg,jpeg,webp,avif,gif}',
  { eager: true, import: 'default' }
)

const GALLERIES = Object.entries(FILES).reduce((acc, [path, src]) => {
  const folder = path.split('/').at(-2)          // .../projets/milo/01.png → 'milo'
  ;(acc[folder] ||= []).push({ path, src })
  return acc
}, {})

// tri naturel : 2.png avant 10.png
Object.values(GALLERIES).forEach((list) =>
  list.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }))
)

/** Priorité : images[] → gallery (src/assets) → image (string) → placeholder */
const resolveShots = (p) => {
  if (p.images?.length) return p.images
  if (p.gallery && GALLERIES[p.gallery]) return GALLERIES[p.gallery].map((f) => f.src)
  if (p.image) return [p.image]
  return []
}

/* ──────────────────────────────────────────────────────────────────
   👉 ZONE À ÉDITER — tes projets.
   images  : publicSeq('milo', 3, { ext: 'webp' })  → public/milo/01.webp, 02.webp…
   gallery : nom du dossier dans src/assets/projets/
   fit     : 'contain' (défaut) → image entière + fond flouté
             'cover'            → remplit le cadre, recadre les bords
   accent  : 'sage' | 'sand' | 'forest'  (couleur de l'onglet)
   featured: true → onglet et page marqués « projet phare »
   links   : { demo, code } → URL, ou null pour masquer le bouton
   ────────────────────────────────────────────────────────────────── */
const PROJECTS = [
  {
    id: 'locke', name: 'LOCKE', year: '2026', type: 'Web app · Next.js 16 · TypeScript',
    accent: 'sage', featured: true, images: publicSeq('locke', 7, { ext: 'webp' }), fit: 'contain',
    pitch: 'Une plateforme de scouting LoL qui aide les joueurs soloQ ambitieux et les équipes européennes à se trouver.',
    challenge: 'Un joueur soloQ ne sait pas ce qui le sépare de la marche suivante (ERL2, puis ERL, puis LEC). Un coach n\'a pas d\'outil simple pour repérer des talents, comparer des profils et voir quels contrats arrivent à échéance.',
    solution: 'Une landing cinématique pilotée par le scroll (GSAP, Three.js), puis deux espaces : coach (recrutement, candidatures) et joueur (profil, plan de progression, ProQueue en 5v5). La saison pro 2026, importée de Leaguepedia, alimente mon modèle d\'analyse : note par match à l\'échelle LEC, archétypes de jeu, pro au style le plus proche, synergies et matchups par champion.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'GSAP', 'Three.js', 'TanStack Query', 'Zod', 'Playwright'],
    result: 'En bêta, avec de vraies données : 10 ligues, 3 803 matchs et 520 titulaires. Interface FR / EN et responsive.',
    links: { demo: null, code: null },
  },
  {
    id: 'junglegap', name: 'JungleGap', year: '2025', type: 'Web app · React - Backend : Python FastAPI',
    accent: 'sand', featured: true, images: publicSeq('junglegap', 7, { ext: 'webp' }), fit: 'contain',
    pitch: 'Site communautaire pour la communauté LoL FR : simulateur de draft et de winrate, carrière de joueur pro, mini-jeux et prédictions sur les matchs.',
    challenge: 'Un site pour passer le temps des queues, préparer ses drafts et parier sur les games de vos streamers et amis.',
    solution: 'Un simulateur de draft : je récupère les données des parties, puis j\'estime le winrate d\'une composition selon les champions choisis, leurs synergies et leurs anti-synergies. Une simulation de carrière de joueur pro (forme, motivation, mercato, compétitions). Un profil utilisateur personnalisable avec les artworks de la communauté, des mini-jeux style LoLdle, l\'historique des parties et des paris fictifs sur les matchs pros et ceux de vos amis.',
    stack: ['React', 'Vite', 'Python', 'FastAPI', 'Node.js', 'PostgreSQL'],
    result: 'Lancement de la bêta en 2026. Pas de sortie officielle, faute de financement.',
    links: { demo: null, code: null },
  },
  {
    id: 'milo', name: 'Milo Education', year: '2025', type: 'Web app / Mobile · React',
    accent: 'sage', featured: true, images: publicSeq('milo', 3, { ext: 'webp' }), fit: 'contain',
    pitch: 'Un compagnon de devoir et de révisions pour les collégiens.',
    challenge: 'Rendre l\'apprentissage ludique et personnalisé, avec un assistant IA qui aide à comprendre les cours, faire les devoirs et réviser pour les contrôles, le tout à faible coût.',
    solution: 'Une mascotte 3D vous accompagne dans votre apprentissage, avec des explications interactives, des quiz personnalisés et un suivi de vos progrès. Un mode multijoueur permet de réviser entre amis et de se challenger sur les quiz.',
    stack: ['TypeScript', 'React', 'Canvas API', 'Framer Motion'],
    result: '30 Bêta-Testeurs, 2 partenaires nous suivent déjà pour cette bêta.',
    links: { demo: 'https://www.milo-education.fr', code: null },
  },
  {
    id: 'pokerancher', name: 'PokéRancher', year: '2026', type: 'Jeu Web / Backend : Python FastAPI',
    accent: 'sand', images: publicSeq('pokerancher', 3, { ext: 'webp' }), fit: 'contain',
    pitch: 'Un jeu idle et de collection de Pokémon, avec un système de ranch et d\'élevage, d\'exploration et de combat.',
    challenge: 'Créer un jeu Pokémon original, avec un gameplay addictif et une progression gratifiante, tout en respectant l\'univers Pokémon.',
    solution: 'Un ranch où vous pouvez élever vos Pokémon, les faire combattre et les faire explorer pour trouver de nouveaux Pokémon. Un système de quêtes et d\'événements pour garder les joueurs engagés. Un backend robuste pour gérer les données des joueurs et des Pokémon.',
    stack: ['TypeScript', 'React', 'Python', 'FastAPI', 'PostgreSQL'],
    result: 'Le jeu est en développement, avec une version alpha prévue pour 2027.',
    links: { demo: null, code: null },
  },
]

const ACCENT = { sage: 'var(--c-sage)', sand: 'var(--c-sand)', forest: 'var(--c-forest)' }

const spread = {
  enter: (dir) => ({ rotateY: dir >= 0 ? -16 : 16, x: dir >= 0 ? 60 : -60, opacity: 0 }),
  center: { rotateY: 0, x: 0, opacity: 1 },
  exit: (dir) => ({ rotateY: dir >= 0 ? 16 : -16, x: dir >= 0 ? -60 : 60, opacity: 0 }),
}

const slide = {
  enter: (dir) => ({ x: dir >= 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir >= 0 ? -40 : 40, opacity: 0 }),
}

const Spiral = () => (
  <svg className="book__spiral" viewBox="0 0 24 460" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 13 }).map((_, i) => {
      const y = 22 + i * 34
      return (
        <g key={i}>
          <path d={`M5 ${y} q14 -8 14 0`} fill="none" stroke="var(--c-ink)" strokeWidth="2.4" />
          <ellipse cx="12" cy={y + 6} rx="9" ry="5" fill="none" stroke="var(--c-ink)" strokeWidth="2.4" />
        </g>
      )
    })}
  </svg>
)

const CoffeeRing = () => (
  <svg className="coffee-ring" width="70" height="70" viewBox="0 0 70 70" fill="none" aria-hidden="true">
    <circle cx="35" cy="35" r="26" fill="none" stroke="#9C6B3F" strokeWidth="4" strokeOpacity="0.28" strokeDasharray="3 6" />
    <circle cx="35" cy="35" r="20" fill="none" stroke="#9C6B3F" strokeWidth="2.5" strokeOpacity="0.2" />
  </svg>
)

/* Lightbox — rendue dans document.body via portail.
   Indispensable : .book__spread porte un rotateY, et une transform crée un
   containing block qui « capture » les enfants en position:fixed. */
function Lightbox({ shots, index, name, onClose, onStep, returnFocus }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  // focus sur « Fermer » à l'ouverture, Tab bouclé dans la lightbox, retour au bouton « voir en grand »
  useFocusTrap(dialogRef, { initialFocus: closeRef, returnFocus })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)

    // verrou de scroll, en restaurant la valeur d'origine
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose, onStep])

  return createPortal(
    <motion.div
      ref={dialogRef}
      className="lightbox" role="dialog" aria-modal="true"
      aria-label={`Aperçu ${index + 1} du projet ${name}`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <button ref={closeRef} className="lightbox__close" onClick={onClose} aria-label="Fermer l’aperçu">
        <X size={20} strokeWidth={2.6} />
      </button>

      {/* stopPropagation : cliquer l'image ne ferme pas */}
      <motion.figure
        className="lightbox__frame" onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.94, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 8 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <img src={shots[index]} alt={`Aperçu ${index + 1} du projet ${name}`} className="lightbox__img" decoding="async" />
        <figcaption className="lightbox__caption">
          {name} · {String(index + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
        </figcaption>
      </motion.figure>

      {shots.length > 1 && (
        <>
          <button
            className="lightbox__nav lightbox__nav--prev" aria-label="Image précédente"
            onClick={(e) => { e.stopPropagation(); onStep(-1) }}
          >
            <ChevronLeft size={26} strokeWidth={2.4} />
          </button>
          <button
            className="lightbox__nav lightbox__nav--next" aria-label="Image suivante"
            onClick={(e) => { e.stopPropagation(); onStep(1) }}
          >
            <ChevronRight size={26} strokeWidth={2.4} />
          </button>
        </>
      )}
    </motion.div>,
    document.body
  )
}

/* Galerie d'un projet — remontée à chaque changement de projet (key={p.id}),
   donc l'état repart naturellement à zéro.
   Une image qui échoue est retirée de la liste ; seule l'image suivante est préchargée. */
function Gallery({ project }) {
  const [shots, setShots] = useState(() => resolveShots(project))
  const [[cursor, dir], setShot] = useState([0, 0])
  const [open, setOpen] = useState(false)
  const zoomRef = useRef(null)

  // clamp au rendu : évite tout index hors bornes après une suppression
  const i = Math.min(cursor, shots.length - 1)
  const fit = project.fit || 'contain'

  const step = (d) => setShot(() => [(i + d + shots.length) % shots.length, d])
  const jump = (n) => setShot(() => [n, n > i ? 1 : -1])
  const drop = (src) => setShots((list) => list.filter((s) => s !== src))

  // précharge uniquement l'image suivante (au lieu de toutes les captures dès l'arrivée sur la page)
  useEffect(() => {
    if (shots.length < 2) return
    const next = new Image()
    next.src = shots[(i + 1) % shots.length]
  }, [i, shots])

  if (shots.length === 0) {
    return (
      <div className="photo__ph">
        <ImagePlus size={30} strokeWidth={2} aria-hidden="true" />
        <span>Aperçus bientôt disponibles</span>
      </div>
    )
  }

  return (
    <div className={`gallery gallery--${fit}`}>
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={shots[i]} className="gallery__slide"
          custom={dir} variants={slide}
          initial="enter" animate="center" exit="exit"
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* fond flouté : même image, agrandie et recadrée, pour remplir le cadre */}
          {fit === 'contain' && (
            <img src={shots[i]} alt="" aria-hidden="true" className="gallery__blur" decoding="async" />
          )}
          <img
            src={shots[i]}
            alt={`Aperçu ${i + 1} du projet ${project.name}`}
            className="photo__img gallery__img"
            width="1600" height="900" decoding="async"
            onError={() => drop(shots[i])}
          />
        </motion.div>
      </AnimatePresence>

      <button ref={zoomRef} className="gallery__zoom" onClick={() => setOpen(true)} aria-label="Voir en grand">
        <Maximize2 size={15} strokeWidth={2.6} aria-hidden="true" /> <span>voir en grand</span>
      </button>

      {shots.length > 1 && (
        <>
          <button className="gallery__nav gallery__nav--prev" onClick={() => step(-1)} aria-label="Image précédente">
            <ChevronLeft size={18} strokeWidth={2.6} aria-hidden="true" />
          </button>
          <button className="gallery__nav gallery__nav--next" onClick={() => step(1)} aria-label="Image suivante">
            <ChevronRight size={18} strokeWidth={2.6} aria-hidden="true" />
          </button>

          <div className="gallery__dots" role="group" aria-label="Choisir une image">
            {shots.map((src, n) => (
              <button
                key={src} aria-current={n === i ? 'true' : undefined}
                className={`gallery__dot ${n === i ? 'is-active' : ''}`}
                onClick={() => jump(n)} aria-label={`Image ${n + 1} sur ${shots.length}`}
              />
            ))}
          </div>
        </>
      )}

      <AnimatePresence>
        {open && (
          <Lightbox
            shots={shots} index={i} name={project.name}
            onClose={() => setOpen(false)} onStep={step} returnFocus={zoomRef}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Projects() {
  const [[idx, dir], setState] = useState([0, 0])
  const p = PROJECTS[idx]
  const go = (next) => {
    const t = (next + PROJECTS.length) % PROJECTS.length
    setState([t, t > idx ? 1 : -1])
  }

  return (
    <section id="projects" className="projects">
      <div className="projects__panel">
        <Bricks />
        <div className="projects__content">
          <header className="projects__head">
            <p className="mono">&gt; projets _</p>
            <h2>Mon carnet de projets</h2>
            <p className="projects__lead">
              Quelques pages de mon cahier, mes projets phares en premier. Tourne-les avec les onglets ou les flèches.
            </p>
          </header>

          <div className="book">
            {/* Onglets / marque-pages */}
            <div className="book__tabs" role="group" aria-label="Choisir un projet">
              {PROJECTS.map((proj, i) => (
                <button
                  key={proj.id}
                  aria-pressed={i === idx}
                  className={`tab ${i === idx ? 'is-active' : ''}`}
                  style={{ '--tab': ACCENT[proj.accent] }}
                  onClick={() => setState([i, i > idx ? 1 : -1])}
                >
                  <span className="tab__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="tab__name">
                    {proj.featured && <Star className="tab__star" size={12} strokeWidth={2.6} aria-hidden="true" />}
                    {proj.name}
                    {proj.featured && <span className="sr-only"> (projet phare)</span>}
                  </span>
                </button>
              ))}
            </div>

            {/* Le cahier ouvert */}
            <div className="book__stage">
              <AnimatePresence mode="wait" custom={dir}>
                <motion.article
                  key={p.id} className="book__spread" custom={dir} variants={spread}
                  initial="enter" animate="center" exit="exit"
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Page gauche : galerie */}
                  <div className="page page--left">
                    <div className="photo">
                      <span className="photo__tape photo__tape--l" aria-hidden="true" />
                      <span className="photo__tape photo__tape--r" aria-hidden="true" />
                      <Gallery key={p.id} project={p} />
                    </div>
                    <p className="page__meta">{p.type} · {p.year}</p>
                  </div>

                  <Spiral />

                  {/* Page droite : détails */}
                  <div className="page page--right">
                    <CoffeeRing />
                    {p.featured && (
                      <p className="proj__flag">
                        <Star size={12} strokeWidth={2.6} aria-hidden="true" /> projet phare
                      </p>
                    )}
                    <h3 className="proj__title">{p.name}</h3>
                    <p className="proj__pitch">{p.pitch}</p>

                    <div className="proj__block">
                      <span className="proj__label">// le défi</span>
                      <p>{p.challenge}</p>
                    </div>
                    <div className="proj__block">
                      <span className="proj__label">// ce que j’ai fait</span>
                      <p>{p.solution}</p>
                    </div>
                    <div className="proj__block">
                      <span className="proj__label">// résultat</span>
                      <p>{p.result}</p>
                    </div>

                    <ul className="proj__stack">
                      {p.stack.map((t) => <li key={t}>{t}</li>)}
                    </ul>

                    {/* un lien n'est affiché que s'il mène quelque part */}
                    {(p.links.demo || p.links.code) && (
                      <div className="proj__links">
                        {p.links.demo && (
                          <a className="btn btn--primary proj__btn" href={p.links.demo} target="_blank" rel="noopener noreferrer">
                            <ExternalLink size={16} strokeWidth={2.4} aria-hidden="true" /> Voir le site
                            <span className="sr-only"> de {p.name} (nouvel onglet)</span>
                          </a>
                        )}
                        {p.links.code && (
                          <a className={`btn ${p.links.demo ? 'btn--ghost' : 'btn--primary'} proj__btn`} href={p.links.code} target="_blank" rel="noopener noreferrer">
                            <Code2 size={16} strokeWidth={2.4} aria-hidden="true" /> Voir le code
                            <span className="sr-only"> de {p.name} (nouvel onglet)</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </motion.article>
              </AnimatePresence>

              {/* Contrôles séquentiels */}
              <div className="book__controls">
                <button className="page-btn" onClick={() => go(idx - 1)} aria-label="Projet précédent"><ArrowLeft size={18} strokeWidth={2.6} aria-hidden="true" /></button>
                <span className="book__counter" aria-live="polite">{String(idx + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}</span>
                <button className="page-btn" onClick={() => go(idx + 1)} aria-label="Projet suivant"><ArrowRight size={18} strokeWidth={2.6} aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}