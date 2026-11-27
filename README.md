# Cybersmart India — Learn. Practice. Secure.

A free, zero-budget, bilingual (English & हिंदी) defensive cybersecurity learning platform built for Indian students with interactive browser simulators, server-verified CTF challenges, deterministic SOC triage labs, 32 browser-local security utilities, and verifiable PDF completion certificates.

## Architecture Overview
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router + Recharts + DOMPurify (`marked`) + `jsPDF` + `qrcode`.
- **Backend**: Express (`server.ts`) serving REST APIs under `/api/*`, Vite middleware in development, and built `dist/` assets in production.
- **Database**: PostgreSQL (Cloud SQL) managed via Drizzle ORM (`src/db/schema.ts`) across 17 relational tables.
- **Authentication**: Firebase Google OAuth (`signInWithPopup`) with server-side Firebase Admin ID token verification (`src/middleware/auth.ts`) and RBAC (`student`, `moderator`, `admin`).
- **Zero AI / Zero Paid APIs**: No LLM calls, no third-party paid SaaS dependencies, and zero fabricated user metrics.

## Security & Ethical Safeguards
- **Server-Side Answer Protection**: All 25 CTF flags (`src/server/protectedData.ts`) and 200+ quiz answer keys (`src/server/quizBank.ts`) live strictly on the backend and are verified via timing-safe comparison and rate-limited endpoints.
- **Browser-Local Sandboxes**: The Linux Terminal (58 commands + IndexedDB VFS), Python Playground (isolated Web Worker with 4-second timeout kill/recreate), Networking/ACL Simulator (RFC 5737 documentation IPs only), Digital Forensics File Inspector, and all 32 Cybersecurity Tools execute locally without uploading user files or running host shell commands.
- **Data Privacy**: Public profiles and leaderboards never expose email addresses. Learners can toggle visibility, export their full progress as JSON, or permanently delete their account from `/profile`.

## Local Development & Verification
```bash
npm install
npm run dev        # Runs Express + Vite dev server on http://localhost:3000
npm run build      # Compiles production frontend bundle
npm run lint       # Type-checks codebase with tsc --noEmit
npx tsx --test src/engines/linux/engine.test.ts src/engines/networking/network.test.ts src/utils/cyberTools.test.ts src/utils/gamification.test.ts
```
