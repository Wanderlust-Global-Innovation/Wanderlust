import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Trash2, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { SavedTrip } from "@/lib/tripHistory";
import { Button } from "@/components/ui/button";

interface TripHistoryProps {
  trips: SavedTrip[];
  onSelect: (trip: SavedTrip) => void;
  onDelete: (id: string) => void;
}

export function TripHistory({ trips, onSelect, onDelete }: TripHistoryProps) {
  if (trips.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="w-full max-w-lg mt-10 space-y-3"
    >
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
        Past Trips
      </h2>
      <div className="space-y-2">
        <AnimatePresence>
          {trips.map((trip) => (
            <motion.div
              key={trip.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, height: 0 }}
              className="glass-card rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-primary/40 transition-colors group"
              onClick={() => onSelect(trip)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg travel-gradient flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-primary-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-foreground text-sm truncate">
                    {trip.destination}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(trip.updatedAt), { addSuffix: true })}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(trip.id);
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
