# TaskFlow Developer & CI/CD Documentation

This guide describes how the Project structure maps directly to the continuous integration (CI) workflow configured in this repository.

## Project Architecture & Structure

- `/src`: Application source code (TypeScript compiler targets, stylesheet, DOM actions).
- `/config`: Project rules and environment declarations.
- `/docs`: Developer documentation (like this guide) and assets.

## GitHub Actions Workflows Covered

### 1. Compilation & Type Checking
- **Command**: `npm run typecheck` (`tsc --noEmit`)
- **Action**: Enforces strict TypeScript verification. Any type mismatches cause the build job to fail immediately.

### 2. Matrix Testing Strategy
- **Node.js versions**: `[18.x, 20.x, 22.x]`
- **Reasoning**: Ensures that our core utility logic behaves identically across active Node.js environments.

### 3. Path-Based Trigger Filtering
- Workflow triggers are configured to **ignore** updates made strictly inside `/docs` or the root `README.md`.
- Workflow triggers **immediately run** when any file inside `/src` or `/config` or the `.github/workflows` folder changes. This optimizes runner usage and saves action minutes.

### 4. Build Artifact Lifecycles
- **Job 1 (Build)** runs the bundler `npm run build` which outputs minified files inside `/dist`.
- It uploads `/dist` using `actions/upload-artifact`.
- **Job 3 (Dry-Deploy)** runs after the build completes, downloads `/dist` using `actions/download-artifact`, and verifies file existence before simulating a deployment.

### 5. Secrets Management
- The workflow passes the encrypted repository secret `VITE_ANALYTICS_KEY` and setting variables to the build step as environment variables.
- The compiled bundle shows a warning block if the key is omitted, and shows active status telemetry if the key is injected properly via the Action runner context.
