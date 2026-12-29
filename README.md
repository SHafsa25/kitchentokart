KitchenToKart 🍲➡️🛒Helping home cooks go from their kitchen to food delivery apps, by voice, in their own language.

GHCI 27 Hackathon (AnitaB.org India) | Problem Statement 1: Founder’s Edge | Submitted as KitchenToCart

🔗 Live app: https://kitchentokart.lovable.app (open on any phone, no login needed)
The problemMillions of home cooks can cook for 30 people but never make it onto Zomato, Swiggy or HungerStation. Four things stop them:

Profit is hidden. After ingredients, packaging, commission, GST on commission and payment fees, many cooks do not know what is left per plate.Paperwork is confusing. FSSAI, PAN, bank details, municipal licences: everyone gives different advice.Language. Partner apps and guides are mostly in English.Onboarding. Which app to join, what it costs and how to register is not clear.The solutionA voice first web app. The cook asks a question by voice or text in Telugu, Hindi, English or Arabic and gets:

A simple answer in the same language, read aloudA per plate profit table for each app, with a fair selling price, a monthly earnings slider and break evenThe documents checklist and listing steps for her countryVideos in her language about registering on that appSafe Get help contacts with a fake helpline scam warningAn expert check: verified professionals approve or edit AI answers, which then show an “Expert Verified ✓” badge
Built for India first (Hyderabad), with Saudi Arabia (Riyadh) to show it scales across countries, languages and right to left scripts.
Key featuresTableResponsible AI (8 dimensions)TableTools, models and dataTools

Lovable: app builder and hostingReact, TypeScript, Tailwind CSS: front endSupabase (via Lovable Cloud): database, sign in, backend functions, row level securityGitHub: source code
AI models and APIs

Google Gemini Flash (Google AI Studio, free tier): answers, topic grouping, iPhone voice transcription, photo to menu, review replies, safety checks on expert editsYouTube Data API v3 (free quota): video suggestionsWeb Speech API: speech recognition and read aloud in the browserMediaRecorder API: voice recording on iPhone
Data (public sources only)

Commission ranges from public press reports (Zomato 16 to 30%, Swiggy 17 to 25%; exact rates are in each partner’s contract, so the app labels them as estimates)GST: 18% on commission; 5% food GST paid by the platform under section 9(5) of the CGST ActOnboarding and contacts: Zomato partner blog, Swiggy partner FAQ, FSSAI official websiteSaudi Arabia: Balady platform; delivery app commissions are not published, so the app shows an “Example only” noteMoney help: PM Mudra Yojana (mudra.org.in), Social Development Bank (sdb.gov.sa)All demo data is fictional. No personal, confidential or company data is used.How it worksCook (voice or text, any language)
   ↓
Speech to text (browser, or Gemini on iPhone)  →  personal numbers masked
   ↓
Backend function: Gemini writes the answer  +  code calculates the money from the fee table
   ↓
Answer card: text, profit table, papers, videos, sources  ("AI generated, waiting for expert check")
   ↓
Expert dashboard: approve or edit  →  "Expert Verified ✓"  →  one answer reaches many cooksImpact metricsDays from first opening the app to first orderShare of cooks who know their profit per dishAI accuracy before and after expert review, by languageRun it yourselfClone this repo and run npm install, then npm run dev.Add GEMINI_API_KEY and YOUTUBE_API_KEY as backend secrets (never in front end code).RoadmapWhatsApp access, more Indian languages (Tamil, Kannada, Marathi, Bengali), more cities and countries, verified fee data from partner experts.

Built bySyeda Hafsa Fatima (solo), GHCI 27 Hackathon
