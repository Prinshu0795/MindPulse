# MindPulse 🧠✨
### Your Comprehensive Mental Well-being Companion

MindPulse is a sophisticated, AI-powered web platform designed to provide interactive support, stress tracking, and calming virtual experiences. Built with a "Calm UI" philosophy, it offers users a sanctuary to manage their mental health through cutting-edge technology and appointment preparation.

---

## 1. Project Overview
**Problem**: Mental health support is often inaccessible, expensive, or intimidating. Many people lack tools to track their stress levels or find immediate, soothing activities during anxious moments.

**Solution**: MindPulse bridges this gap by providing:
- Immediate **AI-driven emotional support** via chat and voice.
- **Gamified stress relief** to make mental wellness a daily habit.
- **Data-driven tracking** to help users visualize their emotional journey.
- **Appointment preparation** with a checklist and a link to the National Medical Commission doctor search.

---

## 2. Key Features

### 💬 AI Virtual Connection
- **Empathetic Chatbot**: Signed-in reflection chat through a server-side Groq integration.
- **Voice Interaction**: Integrated Web Speech API allows users to speak to the AI and hear responses.
- **Auto-Send**: Advanced voice logic that automatically submits messages once the user stops speaking.

### 🎮 Zen Quest (Gamified Wellness)
- **Mind Games**: Interactive tools like "Bubble Pop" for instant tactile stress relief.
- **Worry Box**: A digital space to "dump" anxious thoughts and clear the mind.
- **Virtual Garden**: A serene visual space for relaxation and grounding.

### 📊 Stress Dashboard
- **Visual Analytics**: Interactive charts using Recharts to track anxiety and stress levels over time.
- **Daily Check-ins**: Users can log their mood to see patterns in their well-being.

### 🌿 Wellness Hub
- **Guided Exercises**: Step-by-step guides for 4-7-8 Breathing and 5-4-3-2-1 Grounding.
- **Mindful Diet**: A curated guide on foods that promote calm vs. those that increase anxiety.

### 👨‍⚕️ Expert Connect
- **Verified Directory**: A list of top-rated psychologists and psychiatrists across India.
- **Example profiles** for exploring specialties. Bookings and listed fees are unverified.

---

## 3. Technology Stack

| Category | Technology | Usage |
| :--- | :--- | :--- |
| **Frontend** | React.js | Core UI framework for component-based architecture. |
| **Styling** | Tailwind CSS v4 | Modern, utility-first styling with custom CSS variables. |
| **Backend** | Node.js / Express | Robust server-side logic and RESTful API endpoints. |
| **Database** | MongoDB | NoSQL database for flexible and scalable data storage. |
| **Auth** | JWT / Bcrypt / OAuth | Secure authentication with JSON Web Tokens and Google Login. |
| **Animations** | Framer Motion | Smooth transitions, micro-animations, and menu reveals. |
| **Icons** | Lucide React | Consistent, high-quality stroke icons across the platform. |
| **AI (Chat)** | Groq API | Server-side requests via Express. |
| **Voice** | Web Speech API | Browser-native SpeechRecognition and SpeechSynthesis. |
| **Deployment** | Vercel / Render | Frontend and backend deployment with CI/CD. |

---

## 4. System Architecture

1.  **Frontend**: React components communicate with the backend via REST APIs.
2.  **Authentication**: Users can sign up with email/password or Google. Passwords are hashed with Bcrypt, and sessions are managed via JWT.
3.  **Backend Logic**: Express.js handles routing and controllers for auth, user profiles, and AI integrations.
4.  **Database**: MongoDB stores user information securely.
5.  **AI Engine**: Express sends the latest user message and up to three recent exchanges to Groq. Check-in notes and account details are excluded.
6.  **Voice Processing**: Native browser APIs handle STT and TTS.

---

## 5. Folder Structure

```text
/
├── backend/            # Express.js Server & MongoDB Models
│   ├── config/         # DB connection & Passport config
│   ├── controllers/    # API Refresh logic
│   ├── middleware/     # Auth & error handling
│   ├── models/         # Mongoose User schema
│   ├── routes/         # Backend API routes
│   └── server.js       # Main server entry
├── src/                # React Frontend
│   ├── assets/         # Images and static assets
│   ├── components/     # UI components (Navbar, AuthModal, etc.)
│   ├── context/        # Auth & Theme Context
│   └── App.jsx         # Frontend routing
```





## 6. Future Improvements
- **Mobile App**: Develop a React Native version for a native mobile experience.
- **AI Video Chat**: Full integration of live-talking AI avatars using the D-ID API.
- **Community Circles**: Secure, anonymous group chat rooms for peer support.
- **Wearable Integration**: Sync stress data with smartwatches (Apple Health / Google Fit).

---
*Developed with a focus on peace, privacy, and modern technology. 🌿*


## Running and testing MindPulse

Install dependencies from the project root with Node 22 or newer and Python available on PATH.

```sh
npm ci
npm --prefix backend ci
python -m pip install -r python_analytics/requirements.txt
npm run fullstack
```

Before starting, create local environment files from the examples if missing. Match VITE_API_URL to the Express port. Configure MONGO_URI, JWT_SECRET, JWT_EXPIRE, JWT_COOKIE_EXPIRE and PYTHON_SERVICE_URL in backend/.env. Set GROQ_API_KEY only on the server. Revoke previously published browser keys before release. The chat budget of ten messages per account per minute is local to each process. Use a shared limiter for multiple replicas.

FastAPI should run on a private interface. The comparison uses the latest 14 complete check-ins, grouped into two sets of seven even if dates are missing. It describes user ratings and makes no clinical prediction. Activity feedback is optional. Dashboard history shows up to 30 recent activities. Practice choices, timestamps and outcomes are saved in MongoDB separately from journal notes.

```sh
python -m unittest discover -s python_analytics -v
npm --prefix backend test
npm run build
npm run lint
```

The backend tests launch a temporary FastAPI process and stub Groq. To include the database test, set TEST_MONGO_PORT to the port of a disposable loopback MongoDB instance. It creates a new test database there and does not use MONGO_URI.
