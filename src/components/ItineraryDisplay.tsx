import { motion } from "framer-motion";
import { Clock, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface Activity {
  time: string;
  title: string;
  description: string;
  duration: string;
  tags: string[];
  tip?: string;
}

export interface ItineraryDay {
  day: number;
  date: string;
  title: string;
  activities: Activity[];
}

export interface Itinerary {
  title: string;
  summary: string;
  days: ItineraryDay[];
}

interface ItineraryDisplayProps {
  itinerary: Itinerary | null;
  isLoading: boolean;
}

const TAG_COLORS: Record<string, string> = {
  Food: "bg-travel-sunset/15 text-travel-sunset border-travel-sunset/30",
  Culture: "bg-primary/10 text-primary border-primary/30",
  Sport: "bg-travel-sky/15 text-travel-sky border-travel-sky/30",
  Adrenaline: "bg-destructive/10 text-destructive border-destructive/30",
  Water: "bg-travel-sky/15 text-travel-sky border-travel-sky/30",
  Diving: "bg-travel-sky/20 text-travel-sky border-travel-sky/40",
  Nightlife: "bg-accent/20 text-accent-foreground border-accent/40",
  History: "bg-travel-warm/15 text-travel-warm border-travel-warm/30",
  Nature: "bg-travel-forest/15 text-travel-forest border-travel-forest/30",
  Shopping: "bg-accent/15 text-accent-foreground border-accent/30",
  Photography: "bg-muted text-muted-foreground border-border",
  Adventure: "bg-travel-sunset/15 text-travel-sunset border-travel-sunset/30",
};

export function ItineraryDisplay({ itinerary, isLoading }: ItineraryDisplayProps) {
  if (isLoading && !itinerary) {
    return (
      <div className="flex items-center justify-center h-full">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-12 h-12 mx-auto rounded-2xl travel-gradient animate-pulse" />
          <div className="space-y-2">
            <p className="font-display font-semibold text-foreground">Crafting your itinerary...</p>
            <p className="text-sm text-muted-foreground">Our AI is planning the perfect trip</p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground text-sm">Your itinerary will appear here</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        <h2 className="text-2xl font-display font-bold text-foreground">{itinerary.title}</h2>
        <p className="text-sm text-muted-foreground">{itinerary.summary}</p>
      </motion.div>

      {/* Days */}
      {itinerary.days.map((day, dayIdx) => (
        <motion.div
          key={day.day}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: dayIdx * 0.08 }}
          className="space-y-3"
        >
          {/* Day header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl travel-gradient flex items-center justify-center text-primary-foreground font-display font-bold text-sm">
              {day.day}
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground">{day.title}</h3>
              <p className="text-xs text-muted-foreground">{day.date}</p>
            </div>
          </div>

          {/* Timeline */}
          <div className="ml-5 border-l-2 border-border pl-6 space-y-4">
            {day.activities.map((activity, actIdx) => (
              <motion.div
                key={actIdx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: dayIdx * 0.08 + actIdx * 0.04 }}
                className="relative glass-card rounded-xl p-4 space-y-2"
              >
                {/* Timeline dot */}
                <div className="absolute -left-[calc(1.5rem+5px)] top-5 w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-background" />

                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-foreground text-sm">{activity.title}</h4>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {activity.time} · {activity.duration}
                  </div>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">{activity.description}</p>

                {activity.tip && (
                  <div className="flex items-start gap-1.5 text-xs text-travel-sunset bg-travel-sunset/5 rounded-lg px-2.5 py-1.5">
                    <Lightbulb className="w-3 h-3 mt-0.5 shrink-0" />
                    {activity.tip}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {activity.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className={`text-[10px] px-2 py-0 font-medium ${TAG_COLORS[tag] || "bg-muted text-muted-foreground border-border"}`}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
