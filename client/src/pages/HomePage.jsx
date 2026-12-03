import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { registrationService } from '../services/registrationService';
import HeroSection from '../components/landing/HeroSection';
import AboutSection from '../components/landing/AboutSection';
import ThemesSection from '../components/landing/ThemesSection';
import TimelineSection from '../components/landing/TimelineSection';
import PrizesSection from '../components/landing/PrizesSection';
import SponsorsSection from '../components/landing/SponsorsSection';
import FaqSection from '../components/landing/FaqSection';
import GlowButton from '../components/common/GlowButton';

export default function HomePage() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    registrationService
      .getPublicConfig()
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  return (
    <div>
      <HeroSection config={config} />
      <AboutSection config={config} />
      <ThemesSection />
      <TimelineSection />
      <PrizesSection />
      <SponsorsSection />
      <FaqSection />

      {/* Bottom CTA Banner */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="animated-gradient-border p-8 text-center sm:p-12">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Ready to Claim Your Spot at NexusHack 2027?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
              Register your team in under 3 minutes, receive your verified Registration ID, and
              unlock the Team Portal.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link to="/register">
                <GlowButton size="lg">
                  Register Your Team
                  <ArrowRight className="h-5 w-5" />
                </GlowButton>
              </Link>
              <Link to="/login">
                <GlowButton size="lg" variant="secondary">
                  Team &amp; Admin Login
                </GlowButton>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
