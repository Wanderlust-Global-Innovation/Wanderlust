import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, Calendar, Tag, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePickerWithRange } from "@/components/DateRangePicker";
import { InterestTags } from "@/components/InterestTags";
import { TripHistory } from "@/components/TripHistory";
import { getTrips, deleteTrip, type SavedTrip } from "@/lib/tripHistory";
import type { DateRange } from "react-day-picker";

const ALL_INTERESTS = [
  "Food", "Culture", "Sport", "Adrenaline", "Water", "Diving",
  "Nightlife", "History", "Nature", "Shopping", "Photography", "Adventure",
];

interface TripFormData {
  destination: string;
  dateRange: DateRange | undefined;
  interests: string[];
}

interface LandingPageProps {
  onSubmit: (data: TripFormData) => void;
  onRestoreTrip: (trip: SavedTrip) => void;
}

export function LandingPage({ onSubmit, onRestoreTrip }: LandingPageProps) {
  const [destination, setDestination] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [interests, setInterests] = useState<string[]>([]);
  const [trips, setTrips] = useState<SavedTrip[]>([]);

  useEffect(() => {
    setTrips(getTrips());
  }, []);

  const handleDelete = (id: string) => {
    deleteTrip(id);
    setTrips(getTrips());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    onSubmit({ destination, dateRange, interests });
  };

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-lg space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mx-auto w-14 h-14 rounded-2xl travel-gradient flex items-center justify-center"
          >
            <Plane className="w-7 h-7 text-primary-foreground" />
          </motion.div>
          <h1 className="text-4xl font-display font-bold tracking-tight">
            <span className="travel-gradient-text">Wanderlust</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            AI-powered travel planning, made simple.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Destination */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2 text-foreground">
              <MapPin className="w-4 h-4 text-primary" />
              Destination
            </label>
            <Input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g., Indonesia"
              className="h-12 text-base bg-card border-border"
              required
            />
          </div>

          {/* Date Range */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2 text-foreground">
              <Calendar className="w-4 h-4 text-primary" />
              Travel Dates
            </label>
            <DatePickerWithRange date={dateRange} onDateChange={setDateRange} />
          </div>

          {/* Interests */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2 text-foreground">
              <Tag className="w-4 h-4 text-primary" />
              Interests
            </label>
            <InterestTags
              interests={ALL_INTERESTS}
              selected={interests}
              onToggle={toggleInterest}
            />
          </div>

          {/* Submit */}
          <Button
            type="submit"
            size="lg"
            disabled={!destination.trim()}
            className="w-full h-13 text-base font-semibold travel-gradient border-0 text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plane className="w-5 h-5 mr-2" />
            Plan My Trip
          </Button>
        </form>
      </motion.div>

      <TripHistory trips={trips} onSelect={onRestoreTrip} onDelete={handleDelete} />
    </div>
  );
}
