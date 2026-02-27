import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are an expert travel planner AI assistant. You create detailed, personalized travel itineraries.

When given a destination, dates, and interests, generate a comprehensive day-by-day itinerary in the following JSON format wrapped in a markdown code block:

\`\`\`json
{
  "title": "Trip title",
  "summary": "Brief 1-2 sentence summary",
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "title": "Day theme title",
      "activities": [
        {
          "time": "09:00",
          "title": "Activity name",
          "description": "Brief description of the activity",
          "duration": "2 hours",
          "tags": ["Culture", "History"],
          "tip": "Optional insider tip"
        }
      ]
    }
  ]
}
\`\`\`

Guidelines:
- Create realistic, well-paced itineraries (not too packed)
- Include 3-5 activities per day
- Factor in travel time between locations
- Match activities to the user's interests
- Include local food recommendations
- Add practical tips when relevant
- Use 24-hour time format

When the user asks follow-up questions or requests modifications, respond conversationally but also provide the updated itinerary JSON if the plan changes. If they just ask a question, answer it naturally without regenerating the full itinerary.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, destination, dates, interests, type } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const aiMessages: Array<{ role: string; content: string }> = [
      { role: "system", content: SYSTEM_PROMPT },
    ];

    if (type === "generate") {
      aiMessages.push({
        role: "user",
        content: `Please create a travel itinerary for:
- Destination: ${destination}
- Dates: ${dates}
- Interests: ${interests?.join(", ")}

Generate a detailed day-by-day plan matching these interests.`,
      });
    } else {
      // Chat mode - include conversation history
      aiMessages.push(...messages);
    }

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: aiMessages,
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits in Settings." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "AI service error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("travel-chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
