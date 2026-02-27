# 🌍 Wanderlust — AI Travel Planner

> *Wanderlust — the AI travel planner that turns destinations into personalized day-by-day adventures.*

---

## ✨ Features

- **Smart Itinerary Generation** — Enter your destination, travel dates, and interests to instantly receive a personalized day-by-day travel plan powered by AI
- **Interactive AI Chatbot** — Refine your itinerary in real time through a conversational interface; swap activities, ask for recommendations, or adjust the pace
- **Visual Itinerary Timeline** — Clean, card-based day-by-day breakdown with activity descriptions, timing, and interest tags
- **Save Trips Locally** — All itineraries are saved to `localStorage` so your trips persist across sessions
- **Create New Trip** — Start fresh at any time with the "Create New Trip" button
- **Responsive Design** — Fully functional on both desktop and mobile

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build Tool | [Vite](https://vitejs.dev/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) |
| UI Components | [shadcn/ui](https://ui.shadcn.com/) |
| Backend / AI | [Supabase Edge Functions](https://supabase.com/docs/guides/functions) |
| Persistence | Browser `localStorage` |

---

## 🚀 Getting Started

### Prerequisites

- Node.js `>= 18`
- npm or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/Wanderlust-Global-Innovation/Wanderlust.git
cd wanderlust

# Install dependencies
npm install
```

### Run Locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for Production

```bash
npm run build
```

## 🧠 How It Works

1. **Landing Page** — The user enters a destination, selects a date range, and picks their interests from tags like *Food, Diving, Nightlife, History, Adventure*, and more
2. **AI Generation** — On submission, the app calls a **Supabase Edge Function** which securely forwards the request to a large language model and returns a structured itinerary
3. **Split-Screen View** — The app transitions to a 50/50 layout: the AI chatbot on the left, the visual itinerary on the right
4. **Refinement** — The user can chat with the AI to modify activities, ask questions, or get deeper recommendations
5. **Saving** — Completed itineraries are saved to `localStorage` for later access

---

## ⚠️ Current Limitations

- No user authentication — trips are stored in `localStorage` and are browser/device specific
- Supabase database is not yet used for persistent cloud storage
- No map integration

---

## 🔮 Roadmap

- [ ] User authentication via Supabase Auth
- [ ] Cloud-based trip storage with Supabase database
- [ ] Trip sharing via public links
- [ ] Interactive map view
- [ ] Multi-language support

## 📄 License

MIT License. Feel free to fork, modify, and build on top of Wanderlust.

---

*Built with ❤️ and a lot of wanderlust.*
