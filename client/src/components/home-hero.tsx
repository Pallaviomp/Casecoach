import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BookOpen, Target, TrendingUp } from "lucide-react";
import heroImage from "@assets/generated_images/MBA_students_collaborating_professionally_0ae8ccd7.png";

export function HomeHero() {
  return (
    <div className="relative h-[60vh] min-h-[500px] w-full overflow-hidden">
      {/* Hero Image with Dark Gradient Overlay */}
      <div className="absolute inset-0">
        <img 
          src={heroImage} 
          alt="MBA students collaborating" 
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1B8B4D] to-[#1B8B4D]/80" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex h-full items-center">
        <div className="container mx-auto max-w-7xl px-6">
          <div className="max-w-3xl">
            <h1 className="font-serif text-5xl font-bold text-white md:text-6xl lg:text-7xl">
              Master Business Cases with AI Guidance
            </h1>
            <p className="mt-6 text-lg text-white/90 md:text-xl">
              Practice consulting interviews on-the-go with interactive case-solving simulations, 
              real-time feedback, and personalized recommendations across Finance, Marketing, 
              Operations, and Strategy.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/library">
                <Button 
                  size="lg" 
                  className="bg-secondary text-secondary-foreground hover-elevate active-elevate-2"
                  data-testid="button-browse-cases"
                >
                  Browse Cases
                </Button>
              </Link>
              <Link href="/library">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white/30 bg-white/10 text-white backdrop-blur-sm hover-elevate active-elevate-2"
                  data-testid="button-get-started"
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="absolute bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-sm">
        <div className="container mx-auto max-w-7xl px-6 py-6">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <div className="text-center" data-testid="stat-total-cases">
              <div className="font-serif text-3xl font-bold text-foreground">40+</div>
              <div className="mt-1 text-sm text-muted-foreground">Business Cases</div>
            </div>
            <div className="text-center" data-testid="stat-departments">
              <div className="font-serif text-3xl font-bold text-foreground">4</div>
              <div className="mt-1 text-sm text-muted-foreground">Departments</div>
            </div>
            <div className="text-center" data-testid="stat-ai-powered">
              <div className="font-serif text-3xl font-bold text-foreground">AI</div>
              <div className="mt-1 text-sm text-muted-foreground">Powered Guidance</div>
            </div>
            <div className="text-center" data-testid="stat-industries">
              <div className="font-serif text-3xl font-bold text-foreground">12+</div>
              <div className="mt-1 text-sm text-muted-foreground">Industries</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
