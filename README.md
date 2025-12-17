# Hostel/PG Group Split & Tasks (Expo)

An offline-first Expo (React Native) app for hostel/PG groups to manage shared expenses and rotating tasks (e.g., cooking duties).

## Features
- Create/join groups via invite code or link
- Add expenses with equal/unequal/shares splits
- See balances and suggested minimal settlements
- Record settlements with UPI deep links
- Create tasks and auto-rotate assignments with reminders
- Works offline with local database and syncs when online

## Quick Start (Windows PowerShell)

Prerequisites:
- Node.js LTS
- Expo CLI via `npx expo` (no global install required)

Setup:
```powershell
# Navigate to project directory
Set-Location "c:\Users\sajal\OneDrive\Desktop\pg_app"

# Install dependencies (already done)
npm install --legacy-peer-deps

# Start the app in development
npx expo start
```

## Current Status ✅
- **Working**: Basic app with 3 tabs (Groups, Tasks, Activity)
- **Installed**: All core dependencies with legacy peer deps
- **Demo data**: Shows balance cards, task list, activity log
- **Components**: `BalanceCard`, `ConnectivityBanner`, split/settlement logic

## Build for Production
```powershell
# Configure EAS (when ready)
npm install -g eas-cli
npx eas login
npx eas build --platform android
```

## Tech Stack
- Expo SDK 51 + React Native 0.74.5, TypeScript
- React Query for state management  
- Core logic in `src/logic/` (expenses, settlement, rotation)
- UI components in `src/components/`
- SQLite schema stubs in `src/db/`

## Next Steps
1. Wire up SQLite/WatermelonDB for data persistence
2. Add Expo Router for proper navigation between screens
3. Implement Supabase auth and realtime sync
4. Build expense entry forms and settlement flows
5. Add task rotation and notification reminders

## Running
The app should now start successfully with `npx expo start`. Use Expo Go app on your phone or Android/iOS simulator to preview.
