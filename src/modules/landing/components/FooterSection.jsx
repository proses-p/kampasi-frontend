import { ArrowUpRight, GraduationCap, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

export function FooterSection() {
  return (
    <footer className="landing-footer">
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-brand-block">
            <Link className="landing-brand footer-brand" to="/">
              <span className="landing-brand-mark"><GraduationCap size={21} strokeWidth={2.2} /></span>
              <span>kampasi<span className="landing-brand-dot">.</span></span>
            </Link>
            <p>Kampasi. Huduma zote za chuo,<br />sehemu moja.</p>
            <span className="footer-campus"><MapPin size={14} /> Morogoro · Mzumbe</span>
          </div>
          <div className="footer-column">
            <h4>Platform</h4>
            <a href="#services">Academic library</a><a href="#services">Academic assistance</a><a href="#services">Creative studio</a><a href="#services">Food marketplace</a>
          </div>
          <div className="footer-column">
            <h4>Get started</h4>
            <Link to="/register">Create an account <ArrowUpRight size={13} /></Link><Link to="/login">Sign in <ArrowUpRight size={13} /></Link><a href="#providers">Become a provider <ArrowUpRight size={13} /></a>
          </div>
          <div className="footer-column">
            <h4>Good to know</h4>
            <details className="footer-policy">
              <summary>Academic integrity policy</summary>
              <p>Our experts guide and give feedback to support your learning; they do not complete assessed work on your behalf.</p>
            </details>
            <a href="mailto:support@kampasi.co.tz">Contact support</a><span>Built for Tanzanian campuses</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Kampasi Digital Platform</span>
          <span>Made for campus, with care <span className="footer-heart">♥</span></span>
        </div>
      </div>
    </footer>
  )
}
