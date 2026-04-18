# 🌱 Smart Farm Management Dashboard

A modern, interactive smart farm management web application built with **React + Vite**. The dashboard provides real-time monitoring and control across farm operations including weather, irrigation, fleet tracking, sensors, and a 3D interactive map.

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Cloning the Repository](#cloning-the-repository)
  - [Installing Dependencies](#installing-dependencies)
  - [Running the Development Server](#running-the-development-server)
- [Team Workflow — Branching Strategy](#-team-workflow--branching-strategy)
  - [Branch Naming Convention](#branch-naming-convention)
  - [Working on a Section](#working-on-a-section)
  - [Submitting Your Work](#submitting-your-work)
- [Section Assignments](#-section-assignments)
- [Available Scripts](#-available-scripts)
- [Contributing Guidelines](#-contributing-guidelines)

---

## 🗺 Project Overview

This application serves as a centralized control panel for a smart farm. It includes the following pages/modules:

| Page | Route | Description |
|---|---|---|
| **Login** | `/login` | Authentication screen |
| **Dashboard** | `/` | Overview of weather, mini-map, and quick stats |
| **Map** | `/map` | 3D interactive farm map (Three.js) |
| **Fleet** | `/fleet` | Farm vehicle and equipment tracking |
| **Sensors** | `/sensors` | Live sensor data and readings |
| **Irrigation** | `/irrigation` | Irrigation control and scheduling |

---

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| [React 19](https://react.dev/) | UI framework |
| [Vite 8](https://vitejs.dev/) | Build tool and dev server |
| [React Router v7](https://reactrouter.com/) | Client-side routing |
| [Tailwind CSS v4](https://tailwindcss.com/) | Utility-first styling |
| [Three.js](https://threejs.org/) | 3D rendering |
| [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) | React renderer for Three.js |
| [@react-three/drei](https://github.com/pmndrs/drei) | Three.js helpers and abstractions |
| [ESLint](https://eslint.org/) | Code linting |

---

## 📁 Project Structure

```
SE Project/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/              # Static images and SVGs
│   ├── components/          # Shared layout components
│   │   ├── Layout.jsx       # Main layout wrapper
│   │   ├── TopNavBar.jsx    # Top navigation bar
│   │   ├── Sidebar.jsx      # Sidebar navigation
│   │   └── BottomNavBar.jsx # Mobile bottom navigation
│   ├── pages/               # One file per route/section
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Map.jsx
│   │   ├── Fleet.jsx
│   │   ├── Sensors.jsx
│   │   └── Irrigation.jsx
│   ├── App.jsx              # Route definitions
│   ├── App.css
│   ├── index.css
│   └── main.jsx             # App entry point
├── index.html
├── vite.config.js
├── eslint.config.js
├── package.json
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine before proceeding:

- **Node.js** v18 or higher → [Download here](https://nodejs.org/)
- **npm** v9 or higher (comes with Node.js)
- **Git** → [Download here](https://git-scm.com/)

To verify your installations:

```bash
node --version
npm --version
git --version
```

---

### Cloning the Repository

Open your terminal and run:

```bash
git clone https://github.com/AgriSenseNet/agri-dashboard.git
```

Then navigate into the project folder:

```bash
cd agri-dashboard
```

---

### Installing Dependencies

Install all required packages:

```bash
npm install
```

> ⚠️ **Do NOT commit the `node_modules/` folder.** It is already excluded via `.gitignore`. Always run `npm install` after cloning or pulling new changes.

---

### Running the Development Server

Start the local dev server with hot-reload:

```bash
npm run dev
```

Once running, open your browser and visit:

```
http://localhost:5173
```

---

## 🌿 Team Workflow — Branching Strategy

This project is developed collaboratively. Each team member works on a dedicated branch for their assigned section. **Never commit directly to `main`.**

### Branch Naming Convention

Use the following naming format for your branch:

```
feature/<section-name>
```

Examples:

```
feature/dashboard
feature/map
feature/fleet
feature/sensors
feature/irrigation
feature/login
```

---

### Working on a Section

Follow these steps every time you start working:

**1. Make sure you are on `main` and up to date:**

```bash
git checkout main
git pull origin main
```

**2. Create and switch to your feature branch:**

```bash
git checkout -b feature/your-section-name
```

> If your branch already exists (e.g., you created it before), switch to it instead:
> ```bash
> git checkout feature/your-section-name
> git pull origin feature/your-section-name
> ```

**3. Make your changes** — edit your assigned files inside `src/pages/` or `src/components/`.

**4. Stage and commit your work regularly:**

```bash
git add .
git commit -m "feat(dashboard): add weather card component"
```

Use clear, descriptive commit messages. A good format is:

```
feat(<section>): short description of what you did
```

Examples:
```
feat(map): add 3D greenhouse scene
fix(sensors): correct temperature unit display
style(fleet): update vehicle card layout
```

---

### Submitting Your Work

Once your section is ready for review:

**1. Push your branch to the remote:**

```bash
git push origin feature/your-section-name
```

**2. Open a Pull Request (PR)** on GitHub:
   - Go to the repository on GitHub
   - Click **"Compare & pull request"**
   - Set the base branch to `main`
   - Add a clear title and description of what you built
   - Request a review from your team lead or another team member

**3. Address any review comments**, make changes on your branch, and push again. The PR will update automatically.

**4. Once approved**, your branch will be merged into `main` by the team lead.

---

## 👥 Section Assignments

Each student is responsible for a specific section of the application. Work only within your assigned files unless coordinated with the team.

| Section | Branch | Primary Files |
|---|---|---|
| **Login Page** | `feature/login` | `src/pages/Login.jsx` |
| **Dashboard** | `feature/dashboard` | `src/pages/Dashboard.jsx` |
| **Map (3D)** | `feature/map` | `src/pages/Map.jsx` |
| **Fleet Management** | `feature/fleet` | `src/pages/Fleet.jsx` |
| **Sensors** | `feature/sensors` | `src/pages/Sensors.jsx` |
| **Irrigation** | `feature/irrigation` | `src/pages/Irrigation.jsx` |
| **Shared Components** | `feature/components` | `src/components/` |

> 📌 **If you need to modify a shared component** (e.g., `Sidebar.jsx`, `TopNavBar.jsx`), coordinate with the rest of the team first to avoid merge conflicts.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the app for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint to check for code issues |

---

## 🤝 Contributing Guidelines

- Keep your code clean and well-commented.
- Follow the existing file and component naming conventions (PascalCase for components).
- Do not install new npm packages without discussing with the team first.
- Resolve merge conflicts carefully — always keep both your changes and the upstream changes in mind.
- Pull from `main` frequently to stay up to date and minimize conflicts:
  ```bash
  git pull origin main
  ```
- If you're unsure about anything, ask before pushing — it's easier to fix early.

---

> Built with ❤️ by the SE Project Team
