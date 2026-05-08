# Koppay Store Control - Project Summary

## Overview
This application is a specialized management interface for claiming rewards and monitoring accounts on the Koppay/LSS Store system. It features a high-performance proxy rotation engine and a "Shielded" site resolution protocol to handle various regional API endpoints.

## Core Architecture
- **Frontend**: React (Vite) with Tailwind CSS and Motion for animations.
- **Backend**: Express.js server providing a secure proxy layer to bypass CORS and handle API regionalization.
- **Proxy Engine**: A multi-node rotation pool that automatically handles failovers and method retries (GET/POST) to prevent 404 and 403 errors.

## Key Files
- `server.ts`: The primary backend server containing proxy logic, header generation, and site resolution.
- `src/App.tsx`: Main application state management and task orchestration.
- `src/services/lssService.ts`: Frontend service layer for interacting with the internal API.
- `src/components/AccountList.tsx`: Advanced account management UI.
- `src/components/Dashboard.tsx`: Real-time telemetry and proxy status monitoring.

## How to use in other environments
1. **Node.js**: Ensure you have Node.js 18+ installed.
2. **Dependencies**: Run `npm install` to install all required packages.
3. **Environment**: This app is designed to run behind a reverse proxy that targets port 3000.
4. **Exporting**: Use the AI Studio "Settings" menu to export this as a ZIP or to GitHub for local development.

## Special Features
- **Neural AutoPilot**: A fully automated reward claiming protocol that runs in the background. It monitors all commanders and automatically triggers claim cycles on a daily basis (UTC), allowing for long-term "set and forget" operation.
- **Auto-Relink**: Rotation pool refreshes every 30 seconds.
- **Shielded Probing**: Automatically identifies the correct `site_id` for each account to ensure rewards are claimed from the correct regional server.
- **Outbound IP Rotation**: Backend proxy layer (server.ts) utilizes a dedicated rotation pool to rotate public IP addresses for every request, bypassing rate limits and regional blocks.
