import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Download, Plane } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { LandingPage } from "@/components/LandingPage";
import { ChatInterface, type ChatMessage } from "@/components/ChatInterface";
import { ItineraryDisplay, type Itinerary } from "@/components/ItineraryDisplay";
import { saveTrip, updateTrip, type SavedTrip } from "@/lib/tripHistory";
import { exportItineraryPdf } from "@/lib/exportPdf";
import { toast } from "sonner";
import type { DateRange } from "react-day-picker";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/travel-chat`;

interface TripFormData {
  destination: string;
  dateRange: DateRange | undefined;
  interests: string[];
}

// Parse itinerary JSON from AI response
function parseItinerary(text: string): Itinerary | null {
  const match = text.match(/```json\s*([\s\S]*?)```/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]) as Itinerary;
  } catch {
    return null;
  }
}

const Index = () => {
  const [step, setStep] = useState<"landing" | "planner">("landing");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tripData, setTripData] = useState<TripFormData | null>(null);
  const activeTripId = useRef<string | null>(null);

  // Auto-save whenever messages or itinerary change
  useEffect(() => {
    if (activeTripId.current && step === "planner") {
      updateTrip(activeTripId.current, { messages, itinerary });
    }
  }, [messages, itinerary, step]);

  const streamResponse = useCallback(
    async (body: Record<string, unknown>) => {
      setIsLoading(true);
      let assistantContent = "";

      const updateAssistant = (chunk: string) => {
        assistantContent += chunk;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant") {
            return prev.map((m, i) =>
              i === prev.length - 1 ? { ...m, content: assistantContent } : m
            );
          }
          return [...prev, { role: "assistant", content: assistantContent }];
        });

        // Try to parse itinerary from accumulated content
        const parsed = parseItinerary(assistantContent);
        if (parsed) setItinerary(parsed);
      };

      try {
        const resp = await fetch(CHAT_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify(body),
        });

        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: "Request failed" }));
          toast.error(err.error || "Something went wrong");
          setIsLoading(false);
          return;
        }

        const reader = resp.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let newlineIndex: number;
          while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
            let line = buffer.slice(0, newlineIndex);
            buffer = buffer.slice(newlineIndex + 1);
            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (!line.startsWith("data: ")) continue;
            const jsonStr = line.slice(6).trim();
            if (jsonStr === "[DONE]") break;
            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) updateAssistant(content);
            } catch {
              buffer = line + "\n" + buffer;
              break;
            }
          }
        }
      } catch (e) {
        console.error(e);
        toast.error("Failed to connect to AI service");
      }
      setIsLoading(false);
    },
    []
  );

  const handleTripSubmit = async (data: TripFormData) => {
    setTripData(data);
    setStep("planner");
    setMessages([]);
    setItinerary(null);

    // Create a new saved trip
    const saved = saveTrip({
      destination: data.destination,
      dateRange: data.dateRange,
      interests: data.interests,
      messages: [],
      itinerary: null,
    });
    activeTripId.current = saved.id;

    const dates = data.dateRange?.from
      ? `${format(data.dateRange.from, "MMM d, yyyy")}${data.dateRange.to ? ` to ${format(data.dateRange.to, "MMM d, yyyy")}` : ""}`
      : "Flexible dates";

    await streamResponse({
      type: "generate",
      destination: data.destination,
      dates,
      interests: data.interests,
    });
  };

  const handleRestoreTrip = (trip: SavedTrip) => {
    setTripData({
      destination: trip.destination,
      dateRange: trip.dateRange,
      interests: trip.interests,
    });
    setMessages(trip.messages);
    setItinerary(trip.itinerary);
    activeTripId.current = trip.id;
    setStep("planner");
  };

  const handleChatSend = async (message: string) => {
    const userMsg: ChatMessage = { role: "user", content: message };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);

    await streamResponse({
      type: "chat",
      messages: updatedMessages,
    });
  };

  const handleSaveItinerary = () => {
    if (!itinerary) return;
    exportItineraryPdf(itinerary);
    toast.success("PDF downloaded!");
  };

  const handleNewTrip = () => {
    setStep("landing");
    setMessages([]);
    setItinerary(null);
    setTripData(null);
    activeTripId.current = null;
  };

  return (
    <AnimatePresence mode="wait">
      {step === "landing" ? (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <LandingPage onSubmit={handleTripSubmit} onRestoreTrip={handleRestoreTrip} />
        </motion.div>
      ) : (
        <motion.div
          key="planner"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="h-screen flex flex-col"
        >
          {/* Top Bar */}
          <header className="h-14 border-b border-border flex items-center justify-between px-4 bg-background shrink-0">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={handleNewTrip} className="h-9 w-9">
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-2">
                <Plane className="w-4 h-4 text-primary" />
                <span className="font-display font-semibold text-sm">
                  {tripData?.destination}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveItinerary}
                disabled={!itinerary}
                className="text-xs"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Save
              </Button>
              <Button variant="outline" size="sm" onClick={handleNewTrip} className="text-xs">
                New Trip
              </Button>
            </div>
          </header>

          {/* Split View */}
          <div className="flex-1 flex flex-col md:flex-row min-h-0">
            {/* Chat - Left */}
            <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-border h-1/2 md:h-full">
              <ChatInterface
                messages={messages}
                onSend={handleChatSend}
                isLoading={isLoading}
              />
            </div>

            {/* Itinerary - Right */}
            <div className="w-full md:w-1/2 h-1/2 md:h-full bg-muted/30">
              <ItineraryDisplay itinerary={itinerary} isLoading={isLoading} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Index;
