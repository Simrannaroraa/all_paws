# 🐾 All Paws

All Paws is an AI-powered pet care and management dashboard built to make pet ownership easier, healthier, and more organized. Built with Next.js, Firebase, and Gemini Gen AI via Genkit, it provides personalized insights and scheduling for your furry friends.

## ✨ Features

- **Pet Matchmaker**: A guided quiz powered by AI that recommends the perfect breed for your lifestyle if you're a first-time or recurring owner.
- **AI Health Scan**: 
  - **Details Analysis**: Put in your pet's breed, age, weight, and history, and receive a personalized nutrition, exercise, and routine care plan.
  - **Photo Analysis**: Upload your pet's photo for an AI-powered visual health check and at-home care suggestions.
- **Reminders & Scheduling**: An integrated calendar to keep track of vet appointments, grooming sessions, and playdates.
- **Saved Pets**: Keep a collection of breeds you are interested in.
- **Personalized Onboarding**: Fast and secure profile building to personalize recommendations to your specific pet.

## 🛠 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Radix UI](https://www.radix-ui.com/)
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Auth, Firestore, Storage)
- **AI Integration**: [Google Genkit](https://firebase.google.com/docs/genkit) powered by the `gemini-flash-latest` model for fast, multimodal inference.

## 🚀 Getting Started

First, ensure you have Node.js (v20+) installed and are using standard `npm` commands.

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
You need a working Google AI / Gemini API key. Ensure you have a `.env` file at the root of the project:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📂 Structure

- `src/app/` - The Next.js App Router containing pages for Dashboard, Matchmaker, Health, and Onboarding.
- `src/ai/` - Contains the Genkit implementation and AI flows for matchmaking and health scanning.
- `src/components/` - Reusable UI components from `shadcn/ui`.
- `src/lib/` - Shared utilities and Firebase initialization.
- `src/hooks/` - Custom React hooks for Firebase interactions.

## 🔐 Security Configuration 

The project uses Firebase Firestore with strict sub-collection security rules, ensuring user data remains sandboxed in `/users/{userId}/*`.
