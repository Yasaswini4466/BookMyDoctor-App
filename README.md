# MyBook MyDoctor

An online doctor appointment booking system with AI assistant, built with **Spring Boot** (backend) and **React + Vite** (frontend).

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, Vite, Bootstrap 5, Axios  |
| Backend   | Spring Boot 3.2, Java 17, Maven     |
| Database  | MySQL 8                             |
| AI        | OpenAI GPT-4o-mini                  |
| Auth      | JWT                                 |

---

## Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+ and npm
- MySQL 8 running locally
- An OpenAI API key — get one at https://platform.openai.com/api-keys

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/mybookmydoctor.git
cd mybookmydoctor
```

---

### 2. Backend Setup

```bash
cd mybookmydoctorapp_backend/mybookmydoctorapp
```

**Create your `.env` file** (copy from the example):

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```
DB_URL=jdbc:mysql://localhost:3306/mybookmydoctorapp?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_jwt_secret_key_min_32_chars
OPENAI_API_KEY=your_openai_api_key
```

**Run the backend:**

```bash
mvn spring-boot:run
```

The backend starts on **http://localhost:8088**  
All API routes are prefixed with `/api`

---

### 3. Frontend Setup

```bash
cd MyDoctorApp_Frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:3000**

---

## Default Ports

| Service  | Port |
|----------|------|
| Frontend | 3000 |
| Backend  | 8088 |
| MySQL    | 3306 |

---

## Roles

The app supports three roles:

- **Admin** — Manage doctors, patients, appointments, and view reports
- **Doctor** — Manage availability, view appointments, and respond to feedback
- **Patient** — Browse doctors, book appointments, give feedback

---

## Project Structure

```
mybookmydoctor/
├── mybookmydoctorapp_backend/   # Spring Boot backend
│   └── mybookmydoctorapp/
│       ├── src/
│       ├── .env.example         # Copy this to .env and fill in secrets
│       └── pom.xml
└── MyDoctorApp_Frontend/        # React + Vite frontend
    ├── src/
    ├── package.json
    └── vite.config.js
```

---

## Notes

- The database schema is auto-created on first run (`spring.jpa.hibernate.ddl-auto=update`).
- Never commit your `.env` file — it is in `.gitignore`.
- To disable AI features, simply leave `OPENAI_API_KEY` empty.
# BookMyDoctor-App
