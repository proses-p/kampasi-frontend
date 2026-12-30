import { motion } from 'framer-motion'
import { ArrowRight, BookOpenCheck, BriefcaseBusiness, Check, Palette, ShoppingBag, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'

const perks = ['Browse every campus service for free', 'Access basic library materials', 'Pay securely, your way']
const providerTypes = [
  { label: 'Academic experts', icon: BookOpenCheck },
  { label: 'Graphic designers', icon: Palette },
  { label: 'Student contributors', icon: UsersRound },
  { label: 'Campus food vendors', icon: ShoppingBag },
]

export function ProvidersAndPricingSection() {
  return (
    <section className="landing-section pricing-section" id="pricing">
      <div className="section-heading pricing-heading">
        <motion.span className="section-kicker" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>Good things should be straightforward</motion.span>
        <motion.h2 initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 }}>Start free. Find your<br /><span>next level when ready.</span></motion.h2>
      </div>
      <div className="pricing-grid">
        <motion.article
          className="pricing-card"
          initial={{ opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
        >
          <span className="pricing-overline">FOR STUDENTS</span>
          <h3>Your campus account<br />is always free.</h3>
          <p>Explore Kampasi, then choose the support that fits your semester.</p>
          <ul>{perks.map((perk) => <li key={perk}><span><Check size={13} /></span>{perk}</li>)}</ul>
          <div className="premium-plan">
            <div><span className="premium-label">KAMPASI PREMIUM</span><span className="premium-desc">Exclusive study packages &amp; advanced resources</span></div>
            <div className="premium-price"><strong>TSh 3,000</strong><small>/ month</small></div>
          </div>
          <Link className="pricing-cta" to="/register">Create your free account <ArrowRight size={16} /></Link>
        </motion.article>

        <motion.article
          className="provider-card"
          id="providers"
          initial={{ opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="provider-card-top"><span className="provider-icon"><BriefcaseBusiness size={20} /></span><span className="provider-pill">PARTNER WITH US</span></div>
          <h3>Your skills belong<br />on campus.</h3>
          <p>Meet the students who need what you do best. Grow your work with Kampasi.</p>
          <div className="provider-types">
            {providerTypes.map(({ label, icon: Icon }) => <span key={label}><Icon size={15} />{label}</span>)}
          </div>
          <Link className="provider-cta" to="/register">Earn on Kampasi <ArrowRight size={16} /></Link>
          <div className="provider-decoration" aria-hidden="true"><span /><span /><span /></div>
        </motion.article>
      </div>
    </section>
  )
}
