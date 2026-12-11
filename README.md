# Aspiring Communities (DomeSpace) — React Native CLI app

Bare React Native **0.80.3** project (no Expo), TypeScript.

## Run

```bash
npm install
npx react-native start          # Metro (add --port 8082 if 8081 is busy)
npx react-native run-android    # add --port 8082 to match
npx react-native run-ios        # macOS only: cd ios && bundle exec pod install first
```

Requirements: Node ≥ 18 (≤ 20 works), JDK 17, Android SDK.

## Screens / flow

| Screen | File |
| --- | --- |
| Welcome | `src/screens/WelcomeScreen.tsx` |
| Sign in (email / mobile toggle) | `src/screens/SignInScreen.tsx` |
| Enter code (empty / correct / incorrect states) | `src/screens/EnterCodeScreen.tsx` |
| Home + loading skeleton | `src/screens/home/` |
| My profile | `src/screens/ProfileScreen.tsx` |
| Prayer times, Qur'an, Donate, More tabs | `src/screens/tabs/` |

Welcome → Get started → Sign in → Send code → Enter code → Verify → Home (skeleton for ~1.4s, then content).
Tap the avatar on Home (or More → My profile) to open the profile.

**Demo OTP code: `482106`** — any other 6 digits shows the red "incorrect" state.
Replace `DEMO_CODE` in `EnterCodeScreen.tsx` with a call to your auth API.

## Customise

- Colours / radii: `src/theme.ts`
- Mock data (prayer times, campaigns, events, notices): `src/data/mock.ts`
- Images use `picsum.photos` placeholders with an offline fallback (`src/components/RemoteImage.tsx`).
  Swap in real images via `require('./assets/…')` or your CDN URLs.
- Icons: `lucide-react-native` (rendered with `react-native-svg`).
