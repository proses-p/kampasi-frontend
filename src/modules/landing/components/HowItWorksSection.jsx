import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, CreditCard, UserRoundPlus } from 'lucide-react'

const steps = [
  { number: '01', title: 'Create one campus account', text: 'Sign up with your university and programme. Your campus profile is ready in under a minute.', icon: UserRoundPlus },
  { number: '02', title: 'Choose any service', text: 'Find past papers, request a quote for research or design, or add lunch to your cart.', icon: ArrowRight },
  { number: '03', title: 'Pay & track seamlessly', text: 'Choose mobile money or cash, then follow your order or project from start to finish.', icon: CreditCard },
]

export function HowItWorksSection() {
  return (
    <section className="how-section" id="how-it-works">
      <div className="how-inner">
        <div className="section-heading how-heading">
          <motion.span className="section-kicker" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>Easy from the first tap</motion.span>
          <motion.h2 initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 }}>Campus life, without<br /><span>the runaround.</span></motion.h2>
          <p>One simple flow from “I need this” to “all sorted.”</p>
        </div>
        <div className="steps-grid">
          <div className="steps-progress" aria-hidden="true"><motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: 0.3 }} /></div>
          {steps.map(({ number, title, text, icon: Icon }, index) => (
            <motion.article
              className="step-card"
              key={number}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: index * 0.14 }}
            >
              <div className="step-icon"><Icon size={19} /></div>
              <span className="step-number">STEP {number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              {index === 2 && <span className="step-complete"><CheckCircle2 size={15} /> You’re all set</span>}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
