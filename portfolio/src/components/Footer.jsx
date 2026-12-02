import { ArrowUp } from 'lucide-react'
import Logo from './Logo'
import './Footer.css'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="footer__pill">
        <p className="footer__brand">
          <span className="footer__chip" aria-hidden="true"><Logo size={22} /></span>
          © {year} Jérémy Delfino
        </p>
        <p className="mono footer__exit">&gt; exit _</p>
        <a href="#hero" className="footer__top">
          Retour en haut <ArrowUp size={16} strokeWidth={2.6} aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
