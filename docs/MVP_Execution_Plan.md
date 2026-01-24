# Final MVP Execution Plan

**Project:** Omnichannel E-Commerce Automation (Nawa)
**Architecture:** Modular Monolith
**Database:** NoSQL (MongoDB)

## Phase 1: Foundation (Monolith & Data) - ✅ Completed
- [x] **Repo Setup:** Initialize single repo (Monolith) with `backend/` and `frontend/` folders.
- [x] **FastAPI Setup:** Create single app with routers for Auth, Products, and Chat.
- [x] **Database:** Connect MongoDB (Motor driver) for async operations.
- [x] **Schema Design:** Create Pydantic models for Product (with variants: Size/Color) and Order.
- [x] **Basic Auth:** Implement JWT for Business Owner login.

## Phase 2: The Command Center - 🚧 In Progress
- [ ] **Product CRUD:** API & Frontend to Add/Edit products with Size/Color.
- [ ] **Order Dashboard:** View list of orders filtered by status.
- [ ] **Action Buttons:** Implement 'Approve' and 'Refuse' triggers.
- [ ] **Refusal UI:** Add text input for 'Refusal Reason' on rejection.

## Phase 3: AI Backend (Tools & Logic) - 🚧 In Progress
- [ ] **System Prompt:** Define 'Sales Agent' persona; forbid guessing stock.
- [ ] **Tool - Check Stock:** Function to query MongoDB for exact variant count.
- [ ] **Tool - Create Draft:** Function to insert 'Pending' order into DB.
- [ ] **LLM Integration:** Connect GPT-4o-mini with function calling enabled.

## Phase 4: Integrations & Webhooks
- [ ] **Hosting:** Setup VPS (Hetzner) or ngrok for stable public IP.
- [ ] **Webhook Endpoint:** Verify Meta challenge tokens securely.
- [ ] **Message Routing:** Implement User -> AI -> Tool -> Response flow.

## Phase 5: The Feedback Loop
- [ ] **Approval Logic:** Deduct stock & trigger 'Order Approved' message.
- [ ] **Refusal Logic:** Trigger 'Order Refused' message with reason.
- [ ] **Retry Context:** Ensure AI allows user corrections after refusal.

## Phase 6: Testing & QA
- [ ] **Unit Tests:** Test stock logic and order creation functions (Pytest).
- [ ] **Integration Tests:** Simulate full message-to-database flow.
- [ ] **Load Test:** Verify async handling of concurrent webhooks.
