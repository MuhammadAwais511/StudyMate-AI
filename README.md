# StudyMate AI 🎓

**Your Smarter Way to Learn.**

StudyMate AI is an AI-powered student learning platform designed to make studying more organized, interactive, and productive. It combines modern web technologies with AI-powered tools to help students manage their study materials, prepare for exams, generate quizzes, and organize their academic schedules.

---

## ✨ Features

### 🤖 AI Study Assistant
- Interactive AI-powered study assistant.
- Ask academic questions and get explanations.
- AI-powered learning support through Gemini.

### 📚 Study Materials
- Browse educational resources by class and subject.
- Search and filter study materials.
- View and download PDF resources.
- Secure PDF access through Supabase Storage.

### 📝 Past Papers
- Access previous examination papers.
- Filter papers by class, subject, board, and year.
- View and download available PDFs.

### 🧠 AI Quiz Generator
- Generate quizzes using AI.
- Configure quiz preferences.
- Interactive quiz-taking experience.
- Review quiz results and performance.

### 📅 Study Planner
- Organize daily and weekly study schedules.
- Manage study tasks and academic goals.
- Track study progress.
- Generate AI-assisted study plans.

### 📖 My Library
- Save study materials and past papers.
- Organize saved resources.
- Manage favorite resources.
- Access saved learning materials in one place.

### ⚙️ Settings & Profile
- Manage personal profile information.
- Customize academic preferences.
- Dark and light theme support.
- Configure notification preferences.
- Manage account settings.

### 🔐 Authentication
- Secure user authentication with Supabase.
- Email and password authentication.
- Google Sign-In integration.
- Protected dashboard routes.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| React | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and responsive design |
| Supabase | Authentication, database, and storage |
| PostgreSQL | Relational database |
| Gemini API | AI-powered functionality |

---

## 🏗️ Project Architecture

```text
studymate-ai/
│
├── public/                 # Static assets
│
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── dashboard/      # Dashboard and learning features
│   │   ├── login/          # Login page
│   │   ├── signup/         # Registration page
│   │   └── api/            # Backend API routes
│   │
│   ├── components/         # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   ├── utils/              # Utility functions
│   └── config/             # Application configuration
│
├── supabase/
│   └── migrations/         # Database migrations
│
├── package.json
├── tsconfig.json
└── README.md
```

*Note: This is a simplified overview. Actual folders may vary depending on the project structure.*

---

## 🚀 Getting Started

Follow these instructions to run StudyMate AI locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/studymate-ai.git
```

### 2. Navigate to the Project

```bash
cd studymate-ai
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

GEMINI_API_KEY=your_gemini_api_key
```

Add any additional environment variables required by your application.

**Important:** Never commit `.env.local` or expose private API keys in your repository.

### 5. Configure Supabase

- Create a Supabase project.
- Configure Supabase Authentication.
- Set up the required database tables and policies.
- Create the required Storage buckets.
- Apply the SQL migrations from the `supabase/migrations/` directory.
- Configure authentication redirect URLs.

### 6. Run the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `GEMINI_API_KEY` | Google Gemini API key |

Keep all secret credentials in environment variables and never expose server-side secrets to the browser.

---

## 🔒 Security

StudyMate AI uses security practices including:

- Supabase authentication.
- Row Level Security (RLS).
- Protected application routes.
- Server-side API operations.
- Private PDF storage.
- Time-limited signed URLs.
- Server-side API key management.

Security policies should be configured and verified before production deployment.

---

## 📦 Deployment

StudyMate AI can be deployed using platforms that support Next.js applications, such as Vercel.

General deployment process:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure production environment variables.
4. Configure Supabase production authentication URLs.
5. Update Google OAuth settings if Google Sign-In is enabled.
6. Deploy the application.
7. Test all features in the production environment.

---

## 🎯 Project Goals

StudyMate AI aims to provide students with a centralized learning platform where they can:

- Learn with AI assistance.
- Access educational resources.
- Practice through interactive quizzes.
- Organize study schedules.
- Track academic progress.
- Build better study habits.

---

## 👨‍💻 Creator & Developer
**Awais Ali Marfani**

Creator and Full-Stack Developer of StudyMate AI.

Built with a passion for modern web development and AI-powered educational technology.

---

## 👨‍💻 Development

Built with a focus on:

- Modern full-stack development.
- Clean and reusable architecture.
- Responsive user interfaces.
- Secure backend integration.
- AI-powered educational experiences.

---

## 📄 License

No license has been specified yet. All rights are reserved unless a license is added to this repository.

---

**StudyMate AI — Learn Smarter. Study Better. Achieve More.** 🚀