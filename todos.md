# Universal Learning Platform — Future Work & TODOs

Tracked improvements, missing features, and known gaps across the full stack.  
Items are grouped by area and roughly ordered by priority.

---

## 🔴 High Priority (Core Functionality Gaps)

### Payments
- [ ] **PayPal integration** — `POST /api/token/buy` currently credits COIN immediately without real payment. Implement PayPal Orders API: create order → redirect to PayPal → capture on return → then mint COIN on-chain.
- [ ] **Webhook verification** — Add PayPal webhook endpoint to handle async payment confirmations and prevent double-crediting.

### On-chain Burns for Fallback Path
- [ ] **DB-only fallback still doesn't burn on-chain** — When Phantom is unavailable, `quizApi.generate()` / `paperApi.generate()` deduct from DB but never burn tokens on-chain. This creates a permanent DB/on-chain discrepancy. Consider a background job that reconciles and burns accumulated DB-only deductions periodically.

### Upload Reward Minting
- [ ] **Upload reward is DB-only** — `POST /api/upload/submit` credits COIN in DB but doesn't mint on-chain. Add `token_svc.mint_tokens_to_user()` call in `upload_handler.rs` after AI scoring, same pattern as signup bonus.

### Quiz History Completeness
- [ ] **Quiz questions not saved** — `POST /api/quiz/record` saves an empty questions array. After the AI returns questions, send them to a `PATCH /api/quiz/:id/questions` endpoint to persist the actual content for review later.

---

## 🟡 Medium Priority (UX & Reliability)

### Balance Consistency
- [ ] **Periodic on-chain sync** — Add a background task (tokio interval) that reconciles DB balances against on-chain balances for all users once per hour. Prevents long-term drift from fallback DB-only operations.
- [ ] **Optimistic UI rollback** — If `submit_signed_tx` fails after Phantom signs, the on-chain burn happened but DB wasn't updated. Add retry logic or a recovery endpoint.

### Notifications
- [ ] **Real-time notifications** — The `/dashboard/student/notifications` page exists but has no data source. Implement Server-Sent Events (SSE) or WebSocket endpoint on the backend to push transaction events to connected clients.
- [ ] **Email notifications** — Send email on signup bonus, upload reward, and received COIN transfers. Integrate SendGrid or Resend.

### Admin Panel
- [ ] **Admin authentication** — Admin pages have no role-based access control. Add an `is_admin` flag to the `users` table and enforce it in middleware.
- [ ] **Admin user management** — `/dashboard/admin/users` page exists but needs real data — list users, view balances, manually adjust COIN, ban/unban.
- [ ] **Admin paper management** — `/dashboard/admin/papers` needs CRUD for curated verified papers.
- [ ] **Admin reports** — `/dashboard/admin/reports` needs real analytics: daily active users, COIN minted/burned, quiz completion rates, upload acceptance rates.

### Paper Download
- [ ] **Real download URLs** — `download_url` is currently a placeholder path like `/api/paper/download/{uuid}`. Implement actual PDF generation (e.g. using `printpdf` crate or a headless browser service) and serve the file or a Cloudinary URL.

### Quiz Improvements
- [ ] **Save quiz state to backend** — Currently quiz state is persisted to `localStorage`. If the user clears storage or switches devices, progress is lost. Persist in-progress quiz state to the `quizzes` table.
- [ ] **Quiz time limit configuration** — Allow users to set a custom time limit per quiz instead of the auto-calculated `questions.length × 60s`.
- [ ] **Flagged questions** — The "Flag" button in the quiz UI exists but doesn't do anything. Implement flagging so users can mark questions to review before submitting.

### Wallet Page
- [ ] **Full transaction history pagination** — The wallet page polls balance every 10s but transaction history only loads on mount. Add auto-refresh for history when the page is open.
- [ ] **Transaction search/filter** — Add date range filter and search by note/type to the transaction history.

---

## 🟢 Low Priority (Polish & Future Features)

### Leaderboard
- [ ] **Global leaderboard** — Show top students by quiz score, papers generated, or COIN earned. Add a `GET /api/leaderboard` endpoint with pagination.

### Social Features
- [ ] **Share quiz results** — Generate a shareable link/image for quiz scores.
- [ ] **Paper sharing** — Allow students to share generated papers with classmates via a public link.

### AI Improvements
- [ ] **Subject-specific question banks** — The verified RAG system currently uses a single vector store. Partition by subject for better retrieval quality.
- [ ] **Difficulty levels** — Add a difficulty parameter (easy/medium/hard) to quiz and paper generation requests.
- [ ] **Question deduplication** — Track which questions a user has already seen and exclude them from future generations.
- [ ] **AI feedback on quiz answers** — After quiz submission, call the AI to generate explanations for incorrect answers.

### Solana / Web3
- [ ] **Mainnet migration** — All Solana operations are on Devnet. Document the steps to migrate to Mainnet-Beta: new mint, new program deploy, update env vars.
- [ ] **Wallet adapter library** — Replace the custom `lib/phantom.ts` with `@solana/wallet-adapter-react` to support multiple wallets (Backpack, Solflare, etc.) beyond Phantom.
- [ ] **Token metadata** — Register COIN token metadata on-chain via Metaplex so it shows with a name, symbol, and logo in Phantom and Solana explorers.
- [ ] **Recipient ATA creation UX** — When sending COIN to a wallet that has never received COIN, the backend creates the ATA silently. Show the user a notice that a small SOL fee was paid on their behalf.

### Infrastructure
- [ ] **Redis required for production** — Make Redis a hard requirement in production (currently optional). Add a startup health check that fails fast if Redis is unreachable in non-dev environments.
- [ ] **Database connection pooling** — Tune `DATABASE_MAX_CONNECTIONS` and `DATABASE_MIN_CONNECTIONS` based on load testing results.
- [ ] **Structured logging** — Replace `tracing::info!` strings with structured JSON fields for production log aggregation (Datadog, Loki, etc.).
- [ ] **Health check endpoint** — Add `GET /health` that returns DB + Redis + Solana RPC status. Used by Railway/Kubernetes liveness probes.
- [ ] **Docker Compose** — Add a `docker-compose.yml` at the project root that spins up PostgreSQL, Redis, and the Rust backend together for local development without manual setup.

### Testing
- [ ] **Frontend unit tests** — Add Vitest + React Testing Library tests for `AuthContext`, `useSolanaTransaction`, and key page components.
- [ ] **Backend integration test coverage** — Expand `tests/` to cover paper generation, upload flow, and token send/receive.
- [ ] **E2E tests** — Add Playwright tests for the full signup → quiz → wallet flow.
- [ ] **Load testing** — Run k6 or Locust against the backend to identify bottlenecks before production launch.

### Developer Experience
- [ ] **Fix the typo in folder name** — `frontend/app/dashboard/student/upoad-paper-unverified/` should be `upload-paper-unverified/`. Rename and update all references.
- [ ] **Consolidate duplicate upload pages** — There are two upload pages: `upload-paper-unverified/` and `upoad-paper-unverified/` (typo). Remove the duplicate.
- [ ] **OpenAPI spec** — Generate an OpenAPI 3.0 spec from the Axum routes using `utoipa` for auto-generated client SDKs and documentation.
- [ ] **Environment variable validation** — Add startup validation that checks all required env vars are set and have valid formats before the server binds.
