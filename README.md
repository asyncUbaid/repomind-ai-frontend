# RepoMind AI Frontend

The RepoMind AI frontend is the React-based dashboard for repository connections, code indexing, chat, repository structure, and impact analysis.

## Technology

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

## Prerequisites

- Node.js 20 or newer
- npm
- A running RepoMind AI backend

## Repository Status

The frontend source code and npm manifest have not been added to this directory yet. The setup and script names below describe the intended Vite application and should be used after the frontend scaffold is created.

## Setup

From the repository root:

```bash
cd frontend
npm install
```

Create `frontend/.env` if the backend URL differs from the development default:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

The application is available at `http://localhost:5173` by default.

## Intended Scripts

```bash
npm run dev       # Start the Vite development server
npm run build     # Type-check and create a production build
npm run preview   # Preview the production build locally
npm run lint      # Run configured lint checks
npm test          # Run frontend tests
```

Confirm the exact scripts in `package.json` if the scaffold provides a different command set.

## Backend Connection

The frontend should call the backend through `VITE_API_BASE_URL`. Requests to protected APIs must include the JWT bearer token returned by login:

```http
Authorization: Bearer <token>
```

The backend is available at `http://127.0.0.1:8000` during local development.

## Intended Pages

- Dashboard and repository overview
- Repository connection and indexing
- Repository structure and files
- Code-aware chat
- Impact analysis

## Development Checks

After the source and test setup are added:

```bash
npm run lint
npm run build
npm test
```

## Project Layout

The intended structure is:

```text
frontend/
├── public/
├── src/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── router/
│   ├── stores/
│   └── types/
├── .env.example
└── package.json
```

Keep API request types and authenticated request handling in dedicated modules rather than spreading them across page components.

