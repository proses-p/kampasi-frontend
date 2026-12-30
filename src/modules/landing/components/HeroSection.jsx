import { motion } from 'framer-motion'
import {
  ArrowDown, ArrowRight, BookOpenCheck, Brush, Check, CreditCard,
  GraduationCap, ShoppingBag, Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { getDefaultRoute } from '../../../app/routes/roleRouting'

const features = [
  { title: 'Past papers & notes', detail: '500+ verified MU resources', icon: BookOpenCheck, className: 'orbit-library' },
  { title: 'Research & SPSS', detail: 'Expert proposal guidance', icon: GraduationCap, className: 'orbit-research' },
  { title: 'Food marketplace', detail: 'Hot meals · fast pickup', icon: ShoppingBag, className: 'orbit-food' },
  { title: 'Creative studio', detail: 'Logos, CVs & slides', icon: Brush, className: 'orbit-studio' },
  { title: 'Mobile money ready', detail: 'M-Pesa · Tigo Pesa · Airtel', icon: CreditCard, className: 'orbit-money' },
]

const floatTransition = (delay) => ({
  duration: 4.2 + delay,
  repeat: Infinity,
  ease: 'easeInOut',
  delay,
})

export function HeroSection() {
  const { user } = useAuth()
  const primaryHref = user ? getDefaultRoute(user) : '/register'

  return (
    <section className="landing-hero">
      <div className="hero-ambient hero-ambient-teal" />
      <div className="hero-ambient hero-ambient-amber" />
      <div className="hero-grid" />
      <div className="hero-inner">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="hero-eyebrow"><span className="hero-eyebrow-icon"><GraduationCap size={15} /></span> Built for Mzumbe University &amp; Tanzanian campuses</span>
          <h1>Huduma zote za chuo,<br /><span>sehemu moja.</span></h1>
          <p className="hero-description">
            Your whole campus, finally in one place. Find past papers, get research mentorship,
            create something brilliant, or order your next meal — all with one account.
          </p>
          <div className="hero-actions">
            <Link className="hero-primary" to={primaryHref}>
              {user ? 'Go to your dashboard' : 'Start free as a student'}
              <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}>
                <ArrowRight size={17} />
              </motion.span>
            </Link>
            <a className="hero-secondary" href="#services">Explore services <ArrowDown size={15} /></a>
          </div>
          <div className="hero-social-proof">
            <div className="proof-avatars" aria-hidden="true">
              <span>JM</span><span>AK</span><span>FN</span>
            </div>
            <p><strong>Made for campus life.</strong><span>One account. Four ways to thrive.</span></p>
            <span className="proof-check"><Check size={13} /></span>
          </div>
        </motion.div>

        <div className="hero-stage" aria-label="Kampasi campus services">
          <div className="hero-stage-glow" />
          <svg className="hero-orbit-rings" viewBox="0 0 640 560" aria-hidden="true">
            <ellipse cx="320" cy="280" rx="268" ry="206" />
            <ellipse cx="320" cy="280" rx="224" ry="252" transform="rotate(-27 320 280)" />
            <circle cx="320" cy="280" r="172" />
          </svg>
          <motion.div
            className="graduate-arch"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="graduate-image-wrap">
              <img
                src="/images/graduate-hero.png"
                alt="Smiling university graduate celebrating in her cap and gown"
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=960&q=88'
                }}
              />
              <span className="graduate-gown" aria-hidden="true" />
              <span className="graduate-mortarboard" aria-hidden="true"><i /></span>
            </div>
            <div className="graduate-caption">
              <span className="graduate-caption-icon"><Sparkles size={14} /></span>
              <span><strong>Your campus, connected</strong><small>Everything you need to move forward</small></span>
            </div>
          </motion.div>

          {features.map(({ title, detail, icon: Icon, className }, index) => (
            <motion.div
              key={title}
              className={`orbit-feature ${className}`}
              animate={{ y: [0, -9, 0] }}
              transition={floatTransition(index * 0.42)}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <span className="orbit-feature-icon"><Icon size={17} strokeWidth={2.1} /></span>
              <span className="orbit-feature-copy"><strong>{title}</strong><small>{detail}</small></span>
            </motion.div>
          ))}

          <motion.div className="hero-stage-note" animate={{ y: [0, -5, 0] }} transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}>
            <span className="stage-note-icon"><Check size={12} /></span>
            Campus life, made simpler
          </motion.div>
        </div>
      </div>
      <div className="hero-bottom-note"><span /> Designed for the way campus really works</div>
    </section>
  )
}
