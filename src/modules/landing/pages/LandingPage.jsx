import { LandingNavbar } from '../components/LandingNavbar'
import { HeroSection } from '../components/HeroSection'
import { StatsStrip } from '../components/StatsStrip'
import { ServicesBentoSection } from '../components/ServicesBentoSection'
import { HowItWorksSection } from '../components/HowItWorksSection'
import { ProvidersAndPricingSection } from '../components/ProvidersAndPricingSection'
import { FooterSection } from '../components/FooterSection'
import './landing.css'

export function LandingPage() {
  return (
    <div className="landing-page">
      <LandingNavbar />
      <main>
        <HeroSection />
        <StatsStrip />
        <ServicesBentoSection />
        <HowItWorksSection />
        <ProvidersAndPricingSection />
      </main>
      <FooterSection />
    </div>
  )
}
