import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { BookOpen, Home, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location] = useLocation();
  
  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="flex h-16 items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 hover-elevate rounded-md px-2 py-1 transition-colors" data-testid="link-logo">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="font-serif text-xl font-bold text-foreground">CaseStudy Pro</span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link href="/">
              <Button 
                variant={location === "/" ? "default" : "ghost"}
                className="gap-2"
                data-testid="link-home"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </Link>
            <Link href="/library">
              <Button 
                variant={location.startsWith("/library") || location.startsWith("/case") ? "default" : "ghost"}
                className="gap-2"
                data-testid="link-library"
              >
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Library</span>
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button 
                variant={location === "/dashboard" ? "default" : "ghost"}
                className="gap-2"
                data-testid="link-dashboard"
              >
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
