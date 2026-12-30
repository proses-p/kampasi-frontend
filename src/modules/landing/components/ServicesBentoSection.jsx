import { motion } from 'framer-motion'
import { ArrowUpRight, BookOpen, Check, Clock3, FileText, GraduationCap, Palette, Search, ShoppingBag, Sparkles, Utensils } from 'lucide-react'

const services = [
  {
    id: 'library', label: '01 / LEARN', title: 'Academic library', text: 'Find the material that makes the next class click. Organized around your university, programme, and course.',
    className: 'service-library', icon: BookOpen, preview: 'library',
  },
  {
    id: 'assistance', label: '02 / GROW', title: 'Academic assistance', text: 'From shaping a research topic to interpreting SPSS results, get thoughtful guidance from verified experts.',
    className: 'service-assistance', icon: GraduationCap, preview: 'assistance',
  },
  {
    id: 'studio', label: '03 / CREATE', title: 'Creative studio', text: 'Make your next idea look the part. Get polished logos, posters, slides, CVs, and document formatting.',
    className: 'service-studio', icon: Palette, preview: 'studio',
  },
  {
    id: 'food', label: '04 / REFUEL', title: 'Food marketplace', text: 'Discover campus vendors, see what is on the menu, and pick up a meal without losing your whole break.',
    className: 'service-food', icon: Utensils, preview: 'food',
  },
]

function LibraryPreview() {
  return (
    <div className="preview-library">
      <div className="preview-window-bar"><span /><span /><span /><small>Kampasi Library</small></div>
      <div className="preview-search"><Search size={13} /><span>Search course materials...</span><span className="search-shortcut">⌘ K</span></div>
      <div className="preview-materials">
        <div className="preview-material"><span className="material-pdf"><FileText size={15} /></span><span><b>Marketing Principles</b><small>MKT 201 · Past paper</small></span><span className="material-year">2024</span></div>
        <div className="preview-material"><span className="material-notes"><FileText size={15} /></span><span><b>Business Statistics</b><small>BST 102 · Lecture notes</small></span><span className="material-year">2023</span></div>
      </div>
    </div>
  )
}

function AssistancePreview() {
  return (
    <div className="preview-assistance">
      <div className="expert-avatar"><GraduationCap size={20} /></div>
      <div className="expert-lines"><b>Research consultation</b><span>Matched with a verified expert</span><span className="expert-status"><i /> Available this week</span></div>
      <span className="expert-check"><Check size={14} /></span>
    </div>
  )
}

function StudioPreview() {
  return (
    <div className="preview-studio">
      <div className="studio-poster"><span className="poster-star">✳</span><span>CREATE<br />SOMETHING<br /><b>BRILLIANT</b></span><small>YOUR NEXT BIG IDEA</small></div>
      <div className="studio-side"><span><Palette size={14} /> Your vision, refined</span><div className="studio-colors"><i /><i /><i /><i /></div><small>Thoughtful revisions<br />until it feels like you.</small></div>
    </div>
  )
}

function FoodPreview() {
  return (
    <div className="preview-food">
      <div className="food-photo" aria-hidden="true"><span>Today's favourite</span><span className="food-rating">★ 4.9</span></div>
      <div className="food-listing"><span className="food-vendor-icon"><ShoppingBag size={16} /></span><span><b>Campus Kitchen</b><small><Clock3 size={11} /> Ready in 15–20 min</small></span><strong>TSh 6,000</strong></div>
      <div className="food-pickup"><span><i /> Taking orders</span><span>Pickup · delivery</span></div>
    </div>
  )
}

const previews = { library: LibraryPreview, assistance: AssistancePreview, studio: StudioPreview, food: FoodPreview }

export function ServicesBentoSection() {
  return (
    <section className="landing-section services-section" id="services">
      <div className="section-heading">
        <motion.span className="section-kicker" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>One platform, all of campus</motion.span>
        <motion.h2 initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 }}>Four ways to make<br /><span>campus work for you.</span></motion.h2>
        <p>Less bouncing between apps. More time for the things that matter.</p>
      </div>
      <div className="services-grid">
        {services.map(({ id, label, title, text, className, icon: Icon, preview: previewKey }, index) => {
          const Preview = previews[previewKey]
          return (
            <motion.article
              className={`service-card ${className}`}
              key={id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              whileHover={{ y: -5, transition: { duration: 0.22 } }}
            >
              <div className="service-card-copy">
                <span className="service-label"><Icon size={14} /> {label}</span>
                <h3>{title}</h3>
                <p>{text}</p>
                <a className="service-link" href="/register">Explore service <ArrowUpRight size={15} /></a>
              </div>
              <div className={`service-preview preview-${previewKey}`}><Preview /></div>
              <span className="service-glint" aria-hidden="true"><Sparkles size={15} /></span>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
