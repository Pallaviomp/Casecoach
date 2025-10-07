import { HomeHero } from "@/components/home-hero";
import { HomeFeatures } from "@/components/home-features";
import { HomeHowItWorks } from "@/components/home-how-it-works";
import { Navbar } from "@/components/navbar";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HomeHero />
      <HomeFeatures />
      <HomeHowItWorks />
      
      {/* CTA Section */}
      <section className="bg-primary py-24 text-primary-foreground">
        <div className="container mx-auto max-w-4xl px-6 text-center">
          <h2 className="font-serif text-4xl font-bold md:text-5xl">
            Ready to Master Business Cases?
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            Start practicing today with our AI-powered consulting interview simulator
          </p>
          <div className="mt-8">
            <a href="/library">
              <button 
                className="bg-secondary px-8 py-4 text-lg font-semibold text-secondary-foreground hover-elevate active-elevate-2 rounded-lg transition-all"
                data-testid="button-cta-browse"
              >
                Browse Case Library
              </button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
