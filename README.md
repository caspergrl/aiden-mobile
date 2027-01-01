# Aiden (mobile)

The Aiden phone app for iPhone and Android. It is a React web app
wrapped as a native app with Capacitor.

## What you need

- Node.js 24 and npm
- For Android builds: Android Studio (JDK and Android SDK)
- For iPhone builds: a Mac with Xcode

## Get started

    git clone https://github.com/caspergrl/aiden-mobile.git
    cd aiden-mobile
    npm ci --legacy-peer-deps
    npm run dev

`npm run dev` serves the app at http://localhost:3000.

Why `--legacy-peer-deps`: the Apple Health plugin
(@perfood/capacitor-healthkit 1.3.2) expects Capacitor 4, and this app
uses Capacitor 8. A plain `npm ci` stops on that mismatch.

## Firebase settings

By default the app talks to the live Firebase project (aiden-12acb).
To use a test project, create `.env.development.local` with all six
settings:

    VITE_FIREBASE_API_KEY=...
    VITE_FIREBASE_AUTH_DOMAIN=...
    VITE_FIREBASE_PROJECT_ID=your-test-project-id
    VITE_FIREBASE_STORAGE_BUCKET=...
    VITE_FIREBASE_MESSAGING_SENDER_ID=...
    VITE_FIREBASE_APP_ID=...

The app only switches when `VITE_FIREBASE_PROJECT_ID` is set, and only
under `npm run dev`. Without it, the app uses the live project.

TODO: name the test Firebase project and where its six values come from.

## Build

    npm run build          # web build into dist/
    npm run sync           # build, then copy it into the iOS and Android projects
    npm run open:android   # sync, then open Android Studio
    npm run open:ios       # sync, then open Xcode (Mac only)

`npm run sync` needs only the npm steps above. Xcode and Android Studio
are needed to open the projects, not to sync them.

## Reminder agent

`agents/reminder/` is a Node script that sends medication and
appointment reminders. To set it up:

    cd agents/reminder
    npm ci
    cp .env.example .env

Then download a Firebase service account key (Firebase Console, Project
Settings, Service Accounts, Generate new private key) and save it as
`agents/reminder/service-account.json`. The script stops with an error
if that file is missing. `npm test` runs it in dry-run mode.

## Project layout

- `src/` - the app's screens and logic
- `shared/theme.js` - base colors and fonts, copied from the website's theme
- `src/theme.js` - mobile-only overrides on top of the shared theme
- `ios/`, `android/` - native projects made by Capacitor
- `agents/reminder/` - the reminder agent (see above)

TODO: how releases reach the App Store and Google Play.
