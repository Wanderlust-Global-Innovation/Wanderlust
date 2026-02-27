import type { ChatMessage } from "@/components/ChatInterface";
import type { Itinerary } from "@/components/ItineraryDisplay";
import type { DateRange } from "react-day-picker";

export interface SavedTrip {
  id: string;
  destination: string;
  dateRange: DateRange | undefined;
  interests: string[];
  messages: ChatMessage[];
  itinerary: Itinerary | null;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "wanderlust_trips";

function loadAll(): SavedTrip[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAll(trips: SavedTrip[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
}

export function getTrips(): SavedTrip[] {
  return loadAll().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function saveTrip(trip: Omit<SavedTrip, "id" | "createdAt" | "updatedAt">): SavedTrip {
  const trips = loadAll();
  const now = new Date().toISOString();
  const newTrip: SavedTrip = {
    ...trip,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  trips.push(newTrip);
  saveAll(trips);
  return newTrip;
}

export function updateTrip(id: string, data: Partial<Pick<SavedTrip, "messages" | "itinerary">>) {
  const trips = loadAll();
  const idx = trips.findIndex((t) => t.id === id);
  if (idx === -1) return;
  trips[idx] = { ...trips[idx], ...data, updatedAt: new Date().toISOString() };
  saveAll(trips);
}

export function deleteTrip(id: string) {
  saveAll(loadAll().filter((t) => t.id !== id));
}
