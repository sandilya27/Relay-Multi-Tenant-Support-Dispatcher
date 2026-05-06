# Project Relay: Reviewer's Walkthrough

This guide provides a step-by-step path for reviewers to verify the core "Vertical Slice" of the multi-tenant AI dispatcher.

## 🛠️ Phase 0: Setup
Before starting, ensure your `.env` is configured and the services are running:
1. Run `docker compose up -d`
2. Run `pnpm db:seed`
3. Run `pnpm dev`

---

## 🎟️ Phase 1: The Public Experience (Submission)
We will act as a customer for **Acme Corp**.

1. **Navigate to the Intake Page:** [http://localhost:3000/t/acme-corp](http://localhost:3000/t/acme-corp)
2. **Submit a "Forgot Password" Ticket:**
   - **Email:** `test@example.com`
   - **Subject:** `Forgot my password`
   - **Message:** `I forgot my password. How do I get back into my account?`
3. **Submit.** Note that the response is instant (asynchronous processing).

---

## 🕵️ Phase 2: The Agentic Loop (Internal)
Now, let's see what the AI is doing behind the scenes.

1. **Check the Background Queue:** [http://localhost:3001/admin/queues](http://localhost:3001/admin/queues)
   - You will see a job in the `agent-dispatch` queue.
   - Wait a few seconds for the agent to finish processing.

2. **Login to the Dashboard:** [http://localhost:3000/login](http://localhost:3000/login)
   - **Email:** `admin@acme.com`
   - **Password:** `acme123`

---

## 📊 Phase 3: The Audit (Verification)
Now we verify the "Smart Dispatcher" logic.

1. **Open the Ticket:** Find your "Forgot my password" ticket in the list.
2. **Verify the "Reasoning Trace":** 
   - You will see the AI calling `get_customer_info`.
   - You will see the **Semantic Search** (`search_kb`) finding the password reset guide.
   - You will see the **Decision Engine** calculating a confidence score (approx. 54%).
3. **Check the Outcome:**
   - Because the score is > 50%, the status should be **RESOLVED**.
   - A **Public Response** should be generated based on the KB article.

---

## 🛡️ Phase 4: Multi-Tenant Isolation Test
To verify Company B cannot see Company A's data:

1. **Navigate to Globex Intake:** [http://localhost:3000/t/globex-inc](http://localhost:3000/t/globex-inc)
2. **Submit the SAME password ticket.**
3. **Login as Globex Admin:** `admin@globex.com` / `globex123`.
4. **Observe:** The agent will **fail to resolve** or set a low confidence score because the "Password Reset" article only exists in Acme Corp's Knowledge Base.

