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
- **Database**: MongoDB (NoSQL) with Motor async driver
- **AI**: OpenAI API (Function Calling)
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

## 📂 Project Structure

```text
Nawa/
├── backend/            # FastAPI Application
│   ├── app/
│   │   ├── core/       # Config, Database, Security
│   │   ├── models/     # Pydantic/MongoDB Schemas
│   │   ├── routers/    # API Endpoints
│   │   └── main.py     # Entry point
├── frontend/           # Next.js Dashboard
├── docs/               # Documentation & Plans
├── .gitignore          # Git configuration
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Python 3.9+
- Node.js 18+
- MongoDB (Local or Atlas)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create settings file:
   Create a `.env` file in `backend/app` (or rely on default `config.py` for dev).

3. Create virtual environment and install dependencies:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   pip install -r requirements.txt
   ```
4. Run the server:
   ```bash
   uvicorn app.main:app --reload
   ```
   Access docs at `http://localhost:8000/docs`.

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Access the app at `http://localhost:3000`.
