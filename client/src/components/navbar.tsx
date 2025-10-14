import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link, useLocation } from "wouter";
import { BookOpen, Home, BarChart3, LogIn, LogOut, User, CheckCircle, Settings } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function Navbar() {
  const [location] = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();
  
  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="flex h-16 items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 hover-elevate rounded-md px-2 py-1 transition-colors" data-testid="link-logo">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-foreground">Case Buddy</span>
            </div>
          </Link>

          <div className="flex items-center gap-1">
            <Link href="/">
              <Button 
                variant={location === "/" ? "default" : "ghost"}
                size="default"
                className="gap-2 h-10"
                data-testid="link-home"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </Link>
            <Link href="/library">
              <Button 
                variant={location.startsWith("/library") || location.startsWith("/case") ? "default" : "ghost"}
                size="default"
                className="gap-2 h-10"
                data-testid="link-library"
              >
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Library</span>
              </Button>
            </Link>
            {isAuthenticated && (
              <>
                <Link href="/dashboard">
                  <Button 
                    variant={location === "/dashboard" ? "default" : "ghost"}
                    size="default"
                    className="gap-2 h-10"
                    data-testid="link-dashboard"
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Button>
                </Link>
                <Link href="/my-cases">
                  <Button 
                    variant={location === "/my-cases" ? "default" : "ghost"}
                    size="default"
                    className="gap-2 h-10"
                    data-testid="link-my-cases"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span className="hidden sm:inline">My Cases</span>
                  </Button>
                </Link>
                <Link href="/admin/cases">
                  <Button 
                    variant={location === "/admin/cases" ? "default" : "ghost"}
                    size="default"
                    className="gap-2 h-10"
                    data-testid="link-admin"
                  >
                    <Settings className="h-4 w-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Button>
                </Link>
              </>
            )}
            
            <div className="ml-2 border-l pl-2">
              {isLoading ? (
                <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
              ) : isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8" data-testid="user-avatar">
                    <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || "User"} />
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-2" 
                    data-testid="button-logout"
                    onClick={async () => {
                      try {
                        const response = await fetch('/api/logout', { method: 'POST' });
                        const data = await response.json();
                        if (data.redirectUrl) {
                          window.location.href = data.redirectUrl;
                        } else {
                          window.location.href = '/';
                        }
                      } catch (error) {
                        window.location.href = '/';
                      }
                    }}
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </Button>
                </div>
              ) : (
                <a href="/api/login">
                  <Button variant="default" size="sm" className="gap-2" data-testid="button-login">
                    <LogIn className="h-4 w-4" />
                    <span className="hidden sm:inline">Login</span>
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
