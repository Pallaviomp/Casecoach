import { Card } from "@/components/ui/card";
import { BookOpen, MessageSquare, LineChart, Target } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Comprehensive Library",
    description: "Access 40+ business cases across Finance, Marketing, Operations, and Strategy with diverse industry scenarios.",
    gradient: "from-primary to-primary/80",
    iconBg: "bg-gradient-to-br from-primary to-primary/70"
  },
  {
    icon: MessageSquare,
    title: "AI-Powered Guidance",
    description: "Get real-time hints and feedback during case solving that mimics real consulting interview experiences.",
    gradient: "from-blue-500 to-blue-600",
    iconBg: "bg-gradient-to-br from-blue-500 to-blue-600"
  },
  {
    icon: LineChart,
    title: "Performance Analytics",
    description: "Track your progress with detailed performance analysis, identifying strengths and areas for improvement.",
    gradient: "from-purple-500 to-purple-600",
    iconBg: "bg-gradient-to-br from-purple-500 to-purple-600"
  },
  {
    icon: Target,
    title: "Personalized Learning",
    description: "Receive tailored study recommendations based on your performance to accelerate skill development.",
    gradient: "from-amber-500 to-amber-600",
    iconBg: "bg-gradient-to-br from-amber-500 to-amber-600"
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
              className="group relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              data-testid={`feature-card-${index}`}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feature.gradient} opacity-10 rounded-full -mr-16 -mt-16`} />
              <div className="relative p-6">
                <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${feature.iconBg} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-6 font-serif text-xl font-bold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
