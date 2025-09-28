# Drone Dashboard Frontend

## Overview
This project is a React (Create React App) frontend for managing and monitoring drones. It uses Material UI (MUI v5) for UI components, React Router for navigation, and a small custom hook layer for data fetching.

## Tech Stack
- React (CRA scripts via `react-scripts`)
- React Router (`react-router-dom`)
- MUI Core (`@mui/material`), Icons (`@mui/icons-material`), Lab (`@mui/lab`), Emotion styling engine
- Custom hooks (`src/hooks`) for API data management

## Project Structure
```
my-app/
	Dockerfile
	package.json
	public/
		index.html        # HTML template
	src/
		index.js          # App entry; React root render & theme/provider setup
		App.js            # Top-level routes & layout shell
		api/
			droneApi.js     # Abstraction for drone-related API calls
		components/
			DroneForm.jsx   # Form for creating/updating a drone entity
			DroneList.jsx   # List/table or card layout of drones
			LoadingDrone.jsx# Loading / progress UI (uses MUI feedback components)
		hooks/
			useDrones.js    # Custom React hook for fetching & caching drone data
		pages/
			Dashboard.jsx   # Main dashboard page aggregating drone info
			LoadDronePage.jsx # Page to initiate or monitor a drone load operation
		theme/
			muiTheme.js     # Central MUI theme (palette, typography, components overrides)
```

## Scripts
Common NPM scripts defined in `package.json`:
- `npm start` – Start the development server (Webpack dev server with hot reload)
-
## Prerequisites
- Node.js LTS (18.x or 20.x recommended)
- npm 8+ (comes with recent Node versions)

Verify versions:
```
node -v
npm -v
```

## Initial Setup
Install dependencies (only needed first time or after dependency changes):
```
npm install
```

If you previously had install issues, you can perform a clean reinstall:
```
rd /s /q node_modules  # Windows PowerShell: Remove-Item -Recurse -Force node_modules
del package-lock.json
npm install
```
PowerShell alternative (safer):
```
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

## Running the App (Development)
Start the dev server:
```
npm start
```
This launches on http://localhost:3000 (default). The page reloads automatically on code edits; lint and type errors (if any) appear in the console/overlay.

### Environment Variables
Create a `.env` file at project root if you need to override defaults. Examples:
```
REACT_APP_API_BASE_URL=http://localhost:4000/api
PORT=3000
```
All custom variables must be prefixed with `REACT_APP_` to be available in frontend code.

## Building for Production
Create an optimized build:
```
npm run build
```
Outputs static assets to `build/`. These can be served by any static server or container runtime. The `Dockerfile` can be used to produce a container image encapsulating the build (adjust if multi-stage desired).

## Theming
Global theme is defined in `src/theme/muiTheme.js`. Import and wrap the app root (done in `index.js`). Adjust palette, typography, or component overrides there to propagate changes application-wide.

## Components & Pages Interaction
- `useDrones` hook centralizes fetching (e.g., list / create / update). Components subscribe to live state and re-render when data changes.
- `DroneForm` triggers API actions via `droneApi.js`, then notifies parent (or invalidates hook state) to refresh the list.
- `Dashboard` aggregates core metrics and lists; `LoadDronePage` focuses on a specific operational workflow.

## API Layer
`droneApi.js` should export functions like `fetchDrones()`, `createDrone(payload)`, etc. These keep fetch logic separate from UI. Consider adding centralized error handling and request cancellation (AbortController) as needs grow.

## Routing
`App.js` registers routes using `react-router-dom` (e.g., `/` for dashboard, `/load` for loading page). Add new feature pages by creating a component under `pages/` and extending the routes switch.

## Common Troubleshooting
- Missing module errors: Ensure `npm install` completed without errors. Reinstall as shown above.
- Icon not found (MUI): Verify correct icon name and import form: `import SendIcon from '@mui/icons-material/Send';` (Do not import `SendIcon` directly from the package root.)
- Stale cache: Stop dev server, delete `node_modules/.cache` or run `npm start` again.
- React version mismatches: Keep MUI & React within supported major versions. If upgrading React (e.g., 19), check MUI release notes for compatibility.

## Suggested Next Improvements
- Add error boundary component
- Implement loading skeletons for list views
- Introduce React Query or SWR for more robust data caching
- Add ESLint & Prettier configuration for consistent style
- Add unit tests for `useDrones` and `droneApi` logic

## License
Internal / Proprietary (update this section if you choose an open-source license).

---
Questions or need enhancements? Update this README as the architecture evolves.
