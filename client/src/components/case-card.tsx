import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, BookOpen } from "lucide-react";
import { Link } from "wouter";
import { Case } from "@shared/schema";

import financeImg from "@assets/generated_images/Finance_trading_floor_charts_b652f38f.png";
import marketingImg from "@assets/generated_images/Marketing_branding_creative_workspace_450883e5.png";
import operationsImg from "@assets/generated_images/Supply_chain_warehouse_operations_22579ebb.png";
import strategyImg from "@assets/generated_images/Corporate_strategy_boardroom_meeting_8de72778.png";

const thumbnails: Record<string, string> = {
  finance: financeImg,
  marketing: marketingImg,
  operations: operationsImg,
  strategy: strategyImg,
};

const difficultyColors: Record<string, string> = {
  Easy: "bg-[#27AE60] text-white",
  Medium: "bg-[#F39C12] text-white",
  Hard: "bg-[#E74C3C] text-white",
};

interface CaseCardProps {
  case: Case;
}

export function CaseCard({ case: caseData }: CaseCardProps) {
  const thumbnail = thumbnails[caseData.thumbnailCategory.toLowerCase()] || financeImg;
  
  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200" data-testid={`case-card-${caseData.id}`}>
      <div className="aspect-[4/3] overflow-hidden">
        <img 
          src={thumbnail} 
          alt={caseData.title}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="p-6">
        <div className="mb-3 flex items-center gap-2">
          <Badge variant="outline" className="text-xs" data-testid={`badge-department-${caseData.id}`}>
            {caseData.department}
          </Badge>
          <Badge 
            className={`text-xs ${difficultyColors[caseData.difficulty] || difficultyColors.Medium}`}
            data-testid={`badge-difficulty-${caseData.id}`}
          >
            {caseData.difficulty}
          </Badge>
        </div>
        <h3 className="mb-2 font-serif text-xl font-bold text-foreground line-clamp-2" data-testid={`text-title-${caseData.id}`}>
          {caseData.title}
        </h3>
        <p className="mb-4 text-sm text-muted-foreground line-clamp-2" data-testid={`text-description-${caseData.id}`}>
          {caseData.description}
        </p>
        <div className="mb-4 flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1" data-testid={`text-industry-${caseData.id}`}>
            <BookOpen className="h-3.5 w-3.5" />
            {caseData.industry}
          </div>
          <div className="flex items-center gap-1" data-testid={`text-time-${caseData.id}`}>
            <Clock className="h-3.5 w-3.5" />
            {caseData.estimatedTime} min
          </div>
        </div>
        <Link href={`/case/${caseData.id}`}>
          <Button className="w-full" data-testid={`button-start-case-${caseData.id}`}>
            Start Case
          </Button>
        </Link>
      </div>
    </Card>
  );
}
