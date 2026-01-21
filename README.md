# Nawa: Omnichannel E-Commerce Automation SaaS

Nawa is a subscription-based SaaS platform designed to centralize and automate e-commerce operations for social media-based sellers. By connecting inventory, accounting, and logistics with an intelligent AI sales agent, Nawa streamlines the customer journey from inquiry to fulfillment.

## 🌟 Key Features

- **🤖 AI Sales Agent**: Automated customer interactions on Facebook, Instagram, and TikTok using OpenAi api with function calling for real-time stock checks and order drafting.
- **📊 Centralized Dashboard**: A unified command center for managing multi-channel inventory, accounting (revenue/expenses), and CRM.
- **🔄 Verification Loop**: A strict 'Draft -> Verify -> Ship' order lifecycle with automated customer feedback via the AI agent.
- **📢 Automated Reporting**: Scheduled business performance reports delivered directly to the owner via a Telegram bot.
- **🌐 E-Commerce Website (Optional)**: Instant branded website generation synced with the central dashboard.

## 🛠️ Technical Stack

- **Backend**: FastAPI (Python)
- **Database**: MongoDB  (NoSQL) with Motor async driver
- **AI**: OpenAI api (Function Calling)
- **Deployment**: Docker-ready, hosted on VPS
- **Integrations**: Meta Graph API, Telegram Bot API

## 📐 Architecture Overview

```mermaid
graph TD
    User((Customer)) -->|Social Message| MetaAPI[Meta/TikTok Webhooks]
    MetaAPI -->|Webhook| AI[AI Agent / Backend]
    AI -->|Function Call| DB[(MongoDB)]
    AI -->|Draft Order| Dashboard[Admin Dashboard]
    Dashboard -->|Approve/Refuse| Notification[AI Feedback Loop]
    Notification -->|Update| User
    Dashboard -->|Metrics| TelegramBot[Telegram Reports]
    TelegramBot -->|Push| Owner((Business Owner))
```

## 📂 Project Structure (Planned)

```text
Nawa/
├── backend/            # FastAPI Application
│   ├── app/
│   │   ├── routers/    # Auth, Products, Orders, Chat
│   │   ├── models/     # Pydantic/MongoDB Schemas
│   │   ├── services/   # AI Logic, Tools, Integrations
│   │   └── main.py
├── frontend/           # Next.js / Vite Dashboard
├── .github/            # CI/CD Workflows
├── docker-compose.yml
└── README.md
```

## 🚀 Getting Started

*(Documentation for installation and setup will be added as implementation progresses.)*

---

**Status**: 🏗️ Development Phase (MVP)
**Version**: 0.1.0


