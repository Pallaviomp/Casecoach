import { Card } from "@/components/ui/card";
import { BookOpen, MessageSquare, LineChart, Target } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Comprehensive Library",
    description: "Access 40+ business cases across Finance, Marketing, Operations, and Strategy with diverse industry scenarios."
  },
  {
    icon: MessageSquare,
    title: "AI-Powered Guidance",
    description: "Get real-time hints and feedback during case solving that mimics real consulting interview experiences."
  },
  {
    icon: LineChart,
    title: "Performance Analytics",
    description: "Track your progress with detailed performance analysis, identifying strengths and areas for improvement."
  },
  {
    icon: Target,
    title: "Personalized Learning",
    description: "Receive tailored study recommendations based on your performance to accelerate skill development."
  }
];

export function HomeFeatures() {
  return (
    <section className="py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="text-center">
          <h2 className="font-serif text-4xl font-bold text-foreground md:text-5xl">
            Everything You Need to Excel
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            A complete platform designed for MBA students to master business case analysis
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="p-6 hover-elevate transition-all duration-200"
              data-testid={`feature-card-${index}`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-bold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
