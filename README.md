# frontend

Expo (React Native) app for Bookbinding. UI components live in `src/ui` (see its README);
the design source is in `design-system/`.

## Run

```
bun install
cp .env.example .env   # then fill it in
bun run web            # or: bun run ios / bun run android
```

`EXPO_PUBLIC_API_URL` must point at the backend (`backend/README.md`).

## Auth

Users sign in with Google or Apple on `src/app/sign-in.tsx`. The provider's ID token is
posted to the API, which returns the app's own access/refresh tokens (`src/auth/session.ts`).
The refresh token is kept in the device keychain (localStorage on web); the access token
only in memory. `src/api.ts` attaches it to every request and refreshes on a 401.

Routes under `src/app/(app)/` are protected by `Stack.Protected` in the root layout: signed-out
users are sent to `/sign-in`, signed-in users land on `/ui-kit` (the book lookup form is at `/books`).

**Email + password** lives in `src/auth/EmailSignIn.tsx`: sign in or create an account, then type
the six-digit code the API emails (it expires after five minutes). "Forgot password?" sends a reset code
and takes a new password, then returns to sign in. While the backend has no SMTP configured, the code is
printed in the backend's terminal.

Setup per platform:
- **Google** needs a client ID per platform in `EXPO_PUBLIC_GOOGLE_{WEB,IOS,ANDROID}_CLIENT_ID`
  (Google Cloud Console > Credentials). On web, add `http://localhost:8081` as an authorized
  JavaScript origin. Native Google sign-in needs a development build (`npx expo run:ios` /
  `run:android`), not Expo Go, and the iOS client's reversed ID added as a URL scheme.
- **Apple** works on iOS only, through `expo-apple-authentication`; it needs a development
  build and the Sign in with Apple capability (already set in `app.json`). The bundle
  identifier there must match `APPLE_CLIENT_IDS` on the backend.
- **Development sign-in**: set `EXPO_PUBLIC_DEV_LOGIN=true` here and `AUTH_DEV_LOGIN=true`
  on the backend to sign in with just an email while the providers are not configured yet.
