import { Card } from "@/components/ui/card";
import { Search, Play, BarChart3 } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Browse & Select",
    description: "Choose from our comprehensive library of business cases filtered by department, difficulty, and industry.",
    gradient: "from-primary via-primary/80 to-primary/60",
    bgGradient: "from-primary/5 to-primary/10"
  },
  {
    number: "02",
    icon: Play,
    title: "Solve Interactively",
    description: "Work through cases with AI-powered guidance providing real-time hints and feedback on your approach.",
    gradient: "from-blue-500 via-blue-600 to-blue-700",
    bgGradient: "from-blue-500/5 to-blue-500/10"
  },
  {
    number: "03",
    icon: BarChart3,
    title: "Analyze & Improve",
    description: "Review detailed performance analytics and get personalized recommendations to enhance your skills.",
    gradient: "from-purple-500 via-purple-600 to-purple-700",
    bgGradient: "from-purple-500/5 to-purple-500/10"
  }
];

export function HomeHowItWorks() {
  return (
    <section className="bg-card py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="text-center">
          <h2 className="font-serif text-4xl font-bold text-foreground md:text-5xl">
            How It Works
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Three simple steps to mastering business case analysis
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={index} className="relative h-full" data-testid={`step-${index}`}>
              <Card className={`group h-full p-8 text-center border-0 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 flex flex-col overflow-hidden bg-gradient-to-br ${step.bgGradient}`}>
                <div className="mb-6 flex justify-center">
                  <div className={`relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br ${step.gradient} text-white shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                    <step.icon className="h-10 w-10" strokeWidth={2} />
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${step.gradient} opacity-50 blur-xl`} />
                  </div>
                </div>
                <div className={`mb-3 font-serif text-xs font-bold tracking-wider bg-gradient-to-r ${step.gradient} bg-clip-text text-transparent`}>
                  STEP {step.number}
                </div>
                <h3 className="mb-4 font-serif text-2xl font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground flex-1">
                  {step.description}
                </p>
              </Card>
              {index < steps.length - 1 && (
                <div className="absolute right-0 top-1/2 hidden h-1 w-8 -translate-y-1/2 translate-x-full bg-gradient-to-r from-border to-transparent md:block" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
