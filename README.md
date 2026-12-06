<div align="center">
    <h1>Jobiverse</h1>
    <p><em>A full-stack recruitment & project collaboration platform connecting students, verified employers, and administrators.</em></p>
</div>

<div align="center">
    <table>
        <tr>
            <td><img src="https://github.com/nhattVim/assets/blob/master/Jobiverse/1.png?raw=true" alt="Jobiverse Home & Featured Jobs"/></td>
            <td><img src="https://github.com/nhattVim/assets/blob/master/Jobiverse/2.png?raw=true" alt="Job Search & Multi-filter"/></td>
        </tr>
        <tr>
            <td><img src="https://github.com/nhattVim/assets/blob/master/Jobiverse/3.png?raw=true" alt="Job Detail & Verified Company"/></td>
            <td><img src="https://github.com/nhattVim/assets/blob/master/Jobiverse/4.png?raw=true" alt="Student Application & Interview Tracking"/></td>
        </tr>
        <tr>
            <td><img src="https://github.com/nhattVim/assets/blob/master/Jobiverse/5.png?raw=true" alt="Employer Job Manager"/></td>
            <td><img src="https://github.com/nhattVim/assets/blob/master/Jobiverse/6.png?raw=true" alt="Admin Moderation & Analytics Dashboard"/></td>
        </tr>
    </table>
</div>

---

## 🚀 Features

### 🎓 For Students & Applicants
- **Smart Job Search & Discovery**: Filter jobs by keyword, province, work type (`Online` / `Offline`), salary range, experience, major, and specialization, plus similar-job recommendations.
- **Online CV Builder & PDF Export**: Create structured CVs online or upload existing PDFs, set a default CV, and apply with a cover letter in one click.
- **Application & Interview Pipeline**: Track real-time application statuses (`Pending` → `Reviewing` → `Interviewing` with schedule/location/HR notes → `Accepted` / `Rejected`), respond to employer project invitations, and save favorite jobs.
- **Account Security & Notifications**: Sign in via Email/Password or Google OAuth, reset forgotten passwords, update phone/password, and receive real-time in-app notifications.

### 🏢 For Employers
- **Job Posting & Lifecycle Management**: Publish rich-text job descriptions, toggle open/closed/in-progress statuses inline, and track KPI metrics per posting.
- **Applicant Screening & Scheduling**: Review inline student CVs/PDFs, move candidates through reviewing/interviewing/accepted/rejected stages, attach interview dates & notes, and invite recommended students directly.
- **Company Verification**: Submit tax/legal details to earn a verified employer badge displayed across company profiles and job cards.

### 🛡️ Admin Portal (`/admin`)
- **Analytics Overview**: Real-time platform KPIs, system-wide recruitment funnel breakdown, and top hiring majors.
- **Verification & Moderation**: Approve/reject employer verification requests, moderate/feature job postings, and resolve user violation reports.
- **System Management**: Manage user accounts (lock/unlock with reason, role updates), majors & specializations CRUD, contact messages, newsletter subscribers, and system-wide broadcast notifications.

---

## ⚡ Performance & Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, React Router v7 — optimized for **Core Web Vitals** (`Performance 99–100`, `LCP 0.4s–1.7s`, `CLS 0–0.01`, `SEO 100` on Desktop & Mobile).
- **Backend (Primary)**: Node.js, Express, MongoDB (Mongoose), JWT HTTP-only cookies, Google OAuth, Puppeteer PDF generation.
- **Backend (Alternative)**: ASP.NET Core 9, Entity Framework Core, SQL Server.

---

## 🌐 Website

👉 [jobiverse-blond.vercel.app](https://jobiverse-blond.vercel.app)

---

## 👥 Team Members

- Hồ Chí Trung – (Team Leader)
- Lê Nhật Trường
- Lương Bảo Phúc
- Nguyễn Thị Kim Trâm
- Lê Hứa Bảo Trân
- Nguyễn Hữu Phước

---

## 📁 Project Structure

```
Jobiverse/
├── backend/                # Node.js Express + Mongoose API
│   ├── .env                # Environment variables for backend
│   ├── src/
│   │   ├── controllers/    # Auth, Project, CV, Admin, Community controllers
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # REST API routes
│   │   └── utils/          # Seed script (seedAll.js) & helpers
│   └── package.json
├── backend.NET/            # ASP.NET Core 9 alternative backend
│   ├── appsettings.json
│   ├── Controllers/
│   ├── Models/
│   └── Jobiverse.sln
├── frontend/               # React 19 + Vite + Tailwind CSS v4 SPA
│   ├── .env                # Environment variables for frontend
│   ├── public/images/      # Optimized responsive WebP hero images
│   ├── src/
│   │   ├── components/     # Reusable UI, Job cards, NavBar, Footer, Modals
│   │   ├── layouts/        # MainLayout & AdminLayout
│   │   ├── pages/          # Public, Student, Employer & Admin pages
│   │   └── routes/         # Lazy-loaded routes & role-based ProtectedRoute
│   └── package.json
├── env-sync.bat            # Fetch environment files (Windows)
├── env-sync.sh             # Fetch environment files (Unix)
└── README.md
```

---

## ⚙️ Prerequisites

- **Repo Members**:
  - _Windows_: Double-click `env-sync.bat` and enter your GitHub token.
  - _Unix / Linux_:
    ```bash
    ./env-sync.sh
    ```
- **Non-members**: Copy the example configuration files manually:
  ```
  backend/.env.example → backend/.env
  frontend/.env.example → frontend/.env
  backend.NET/appsettings.example.json → backend.NET/appsettings.json
  ```

---

## 🛠️ Installation & Running

> [!IMPORTANT]
> You only need to run **one** backend (`backend/` Node.js **or** `backend.NET/` ASP.NET Core).

### 🔹 Option 1: Node.js Backend

```bash
cd backend
npm install
npm run dev
```

*(Optional)* Reset and seed clean sample data (14 majors, 6 employers, 6 students with CVs, 14 active jobs, and 1 admin account — default password `123456`):

```bash
cd backend
node src/utils/seedAll.js
```

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@jobiverse.vn` | `123456` |
| **Student** | `student@jobiverse.vn` | `123456` |
| **Employer (Verified)** | `hr@fptsoftware.vn` | `123456` |

### 🔹 Option 2: ASP.NET Core Backend

```bash
cd backend.NET
dotnet restore Jobiverse.sln
dotnet watch run
```

> To enable **CV PDF export** in `backend.NET`, install Playwright:
> ```bash
> dotnet tool install --global Microsoft.Playwright.CLI
> playwright install
> ```

### 🔹 Frontend (React + Vite)

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

---

## 📊 Contributions

![Contributions](https://repobeats.axiom.co/api/embed/244d8939aacc6407fa988f1969785679994711d9.svg "Repobeats analytics image")
