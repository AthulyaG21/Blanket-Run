# ❄️ Blanket Run

### Connecting Winter Donations with Shelters That Need Them

Blanket Run is an AWS-powered winter donation coordination platform that helps volunteers connect donated blankets and jackets with shelters that need them.

It simplifies the process of tracking available donations, identifying shelter requirements, claiming pickups, and coordinating deliveries. By bringing collection points, shelters, and volunteers together, Blanket Run aims to make winter donation distribution more organized and efficient.

## 🎯 Problem Statement

During winter, shelters often need essential items such as blankets and jackets. However, coordinating donations across multiple collection points and shelters can be challenging.

Common problems include:
- Difficulty tracking available donated items.
- Lack of visibility into shelter requirements.
- Multiple volunteers attempting to claim the same stock.
- Changes in shelter requirements while a delivery is in progress.

## 💡 Our Solution

Blanket Run provides a centralized platform where volunteers can view available donations, identify shelters with requirements, and coordinate pickups and deliveries.

The platform also addresses stock conflicts and changing shelter needs to make the distribution process more reliable.

## ✨ Key Features

- **Dashboard:** Displays an overview of available blankets, jackets, shelter requirements, collection points, and pickup activity.
- **Collection Points:** View available donation stock at different collection locations.
- **Shelter Requirements:** View nearby shelters and their requirements for winter essentials.
- **Claim Pickups:** Allow volunteers to claim available donations for delivery to shelters.
- **Pickup Tracking:** Track pickup progress through different delivery statuses.
- **Stock Conflict Handling:** Handles conflicting pickup requests using HTTP 409 responses.
- **Shelter Need Alerts:** Identifies changes in shelter requirements during active pickups.
- **Rerouting:** Supports redirecting a pickup to another shelter.
- **Cancellation:** Supports cancelling pickups and restoring allocated stock.

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Axios

### Backend
- Python
- AWS Lambda
- Amazon API Gateway

### Database
- Amazon DynamoDB

### Cloud Deployment
- AWS Amplify
- GitHub

## ☁️ AWS Architecture

Blanket Run uses AWS services to host the application, process backend operations, and store application data.

| AWS Service | Responsibility |
|---|---|
| AWS Amplify | Frontend hosting and deployment |
| Amazon API Gateway | Exposes backend API endpoints |
| AWS Lambda | Handles application logic and requests |
| Amazon DynamoDB | Stores collection points, shelters, and pickup information |

### Application Flow

1. Volunteers access the application through the AWS Amplify-hosted frontend.
2. The React frontend communicates with the backend through API Gateway.
3. API Gateway invokes AWS Lambda functions.
4. Lambda processes requests and interacts with DynamoDB.
5. Updated information is returned to the frontend.

## 📂 Project Structure

```text
Blanket-Run/
├── public/
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   └── Sidebar.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── CollectionPoints.jsx
│   │   ├── ShelterRequirements.jsx
│   │   └── MyPickups.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/AthulyaG21/Blanket-Run.git
```

### 2. Navigate to the project directory

```bash
cd Blanket-Run
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open the application

Visit:

```text
http://localhost:5173/
```

The frontend requires the deployed backend API to retrieve and update application data.

## 🌐 Live Application

**[Open Blanket Run](https://blanket-run-tkbfcw.amplify.app/)**

**GitHub Repository:** [Blanket-Run](https://github.com/AthulyaG21/Blanket-Run)

## 🌱 Impact

Blanket Run aims to support more efficient winter donation distribution by:

- Improving visibility of available winter essentials.
- Helping shelters communicate their requirements.
- Making volunteer pickup coordination easier.
- Reducing duplicate allocation of donated resources.
- Helping donations reach people who need them.

## 🏆 Hackathon Project

Built as part of a winter-themed hackathon, using AWS cloud services to develop and deploy a practical solution for winter donation coordination.

**Built with the goal of making winter warmer, one delivery at a time.**
