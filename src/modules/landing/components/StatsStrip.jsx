import { motion } from 'framer-motion'
import { BookOpenCheck, CreditCard, Layers3, UserRound } from 'lucide-react'

const stats = [
  { value: '04', title: 'Integrated campus services', icon: Layers3 },
  { value: '100%', title: 'Verified academic materials', icon: BookOpenCheck },
  { value: '01', title: 'Unified student account', icon: UserRound },
  { value: 'Instant', title: 'Mobile money & cash checkout', icon: CreditCard },
]

export function StatsStrip() {
  return (
    <section className="stats-strip" aria-label="Kampasi platform highlights">
      <div className="stats-inner">
        {stats.map(({ value, title, icon: Icon }, index) => (
          <motion.div
            className="stat-item"
            key={title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.45, delay: index * 0.08 }}
          >
            <span className="stat-icon"><Icon size={17} /></span>
            <span><strong>{value}</strong><small>{title}</small></span>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
