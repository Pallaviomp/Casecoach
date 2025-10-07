import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { CaseCard } from "@/components/case-card";
import { CaseFilters } from "@/components/case-filters";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Case } from "@shared/schema";

export default function Library() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");

  const { data: cases = [], isLoading } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
  });

  const filteredCases = cases.filter((caseItem) => {
    const matchesSearch = caseItem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         caseItem.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         caseItem.industry.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDepartment = selectedDepartment === "All" || caseItem.department === selectedDepartment;
    const matchesDifficulty = selectedDifficulty === "All" || caseItem.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesDepartment && matchesDifficulty;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <h1 className="mb-2 font-serif text-4xl font-bold text-foreground">Case Library</h1>
          <p className="text-lg text-muted-foreground">
            Explore our comprehensive collection of business cases across multiple departments and industries
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search cases by title, description, or industry..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className="hidden w-64 shrink-0 lg:block">
            <div className="sticky top-24">
              <CaseFilters
                selectedDepartment={selectedDepartment}
                selectedDifficulty={selectedDifficulty}
                onDepartmentChange={setSelectedDepartment}
                onDifficultyChange={setSelectedDifficulty}
              />
            </div>
          </aside>

          {/* Cases Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-96 animate-pulse rounded-lg bg-card" data-testid={`skeleton-${i}`} />
                ))}
              </div>
            ) : filteredCases.length === 0 ? (
              <div className="rounded-lg border border-dashed p-12 text-center" data-testid="empty-state">
                <p className="text-muted-foreground">No cases found matching your criteria</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredCases.map((caseItem) => (
                  <CaseCard key={caseItem.id} case={caseItem} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
