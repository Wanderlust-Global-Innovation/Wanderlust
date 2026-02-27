import { cn } from "@/lib/utils";

interface InterestTagsProps {
  interests: string[];
  selected: string[];
  onToggle: (interest: string) => void;
}

export function InterestTags({ interests, selected, onToggle }: InterestTagsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {interests.map((interest) => {
        const isSelected = selected.includes(interest);
        return (
          <button
            key={interest}
            type="button"
            onClick={() => onToggle(interest)}
            className={cn(
              "px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border",
              isSelected
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
            )}
          >
            {interest}
          </button>
        );
      })}
    </div>
  );
}
