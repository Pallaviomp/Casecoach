import { Card } from "@/components/ui/card";
import { Search, Play, BarChart3 } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Browse & Select",
    description: "Choose from our comprehensive library of business cases filtered by department, difficulty, and industry."
  },
  {
    number: "02",
    icon: Play,
    title: "Solve Interactively",
    description: "Work through cases with AI-powered guidance providing real-time hints and feedback on your approach."
  },
  {
    number: "03",
    icon: BarChart3,
    title: "Analyze & Improve",
    description: "Review detailed performance analytics and get personalized recommendations to enhance your skills."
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
              <Card className="h-full p-8 text-center hover-elevate transition-all duration-200 flex flex-col">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white">
                    <step.icon className="h-8 w-8" />
                  </div>
                </div>
                <div className="mb-2 font-serif text-sm font-bold text-primary">
                  STEP {step.number}
                </div>
                <h3 className="mb-3 font-serif text-xl font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground flex-1">
                  {step.description}
                </p>
              </Card>
              {index < steps.length - 1 && (
                <div className="absolute right-0 top-1/2 hidden h-0.5 w-8 -translate-y-1/2 translate-x-full bg-border md:block" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
