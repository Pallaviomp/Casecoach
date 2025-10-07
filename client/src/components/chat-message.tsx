import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Bot, User } from "lucide-react";

interface ChatMessageProps {
  role: 'user' | 'assistant' | 'system';
  content: string;
  isHint?: boolean;
  timestamp: string;
}

export function ChatMessage({ role, content, isHint, timestamp }: ChatMessageProps) {
  const isUser = role === 'user';
  const isAssistant = role === 'assistant';
  
  return (
    <div className={cn("mb-4 flex gap-3", isUser && "flex-row-reverse")} data-testid={`chat-message-${role}`}>
      <div className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
        isUser ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
      )}>
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      
      <div className={cn("flex max-w-[70%] flex-col", isUser && "items-end")}>
        {isHint && (
          <div className="mb-1 flex items-center gap-1">
            <Lightbulb className="h-3.5 w-3.5 text-secondary" />
            <Badge variant="outline" className="border-secondary text-secondary">Hint</Badge>
          </div>
        )}
        <div className={cn(
          "rounded-lg px-4 py-3",
          isUser 
            ? "bg-primary text-primary-foreground" 
            : isHint 
            ? "border border-secondary/30 bg-secondary/10 text-foreground"
            : "bg-muted text-foreground"
        )}>
          <p className="whitespace-pre-wrap text-sm" data-testid="message-content">{content}</p>
        </div>
        <span className="mt-1 text-xs text-muted-foreground" data-testid="message-timestamp">
          {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}
