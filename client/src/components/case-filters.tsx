import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Filter } from "lucide-react";

interface CaseFiltersProps {
  selectedDepartment: string;
  selectedDifficulty: string;
  onDepartmentChange: (dept: string) => void;
  onDifficultyChange: (diff: string) => void;
}

const departments = ["All", "Finance", "Marketing", "Operations", "Strategy"];
const difficulties = ["All", "Easy", "Medium", "Hard"];

export function CaseFilters({
  selectedDepartment,
  selectedDifficulty,
  onDepartmentChange,
  onDifficultyChange,
}: CaseFiltersProps) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-2">
        <Filter className="h-5 w-5 text-primary" />
        <h3 className="font-serif text-lg font-bold text-foreground">Filters</h3>
      </div>

      <div className="space-y-6">
        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Department</h4>
          <div className="flex flex-col gap-2">
            {departments.map((dept) => (
              <Button
                key={dept}
                variant={selectedDepartment === dept ? "default" : "ghost"}
                className="justify-start"
                onClick={() => onDepartmentChange(dept)}
                data-testid={`filter-department-${dept.toLowerCase()}`}
              >
                {dept}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Difficulty</h4>
          <div className="flex flex-col gap-2">
            {difficulties.map((diff) => (
              <Button
                key={diff}
                variant={selectedDifficulty === diff ? "default" : "ghost"}
                className="justify-start"
                onClick={() => onDifficultyChange(diff)}
                data-testid={`filter-difficulty-${diff.toLowerCase()}`}
              >
                {diff}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
