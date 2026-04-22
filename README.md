# Peak — A Family Journal

> Her an bir doruk · Every moment is a peak ✨

Peak is a private family memory app for parents to preserve photos and notes of their child's growth journey — from pregnancy onward. Family members (spouse, grandparents, relatives) join via invite code and contribute to a shared, private timeline.

Built for my son **Doruk**, then opened up for every family.

📱 **App Store:** _Submitted for review (April 2026)_
🌐 **Legal:** [Privacy Policy](https://oguzmericc.github.io/peak-legal/privacy) · [Terms](https://oguzmericc.github.io/peak-legal/terms) · [Support](https://oguzmericc.github.io/peak-legal/support)

---

## Features

- 📸 **Photo memories** — high-res originals + fast thumbnails, with notes & dates
- 🗓️ **Timeline** — browse by year → month → memory
- 👨‍👩‍👧 **Family sharing** — invite by one-time code (14-day validity)
- 🎨 **Adaptive theme** — blue for boys, pink for girls, switches dynamically
- 🌙 **Night mode** — gentle bedtime palette
- 🌍 **Bilingual** — Turkish 🇹🇷 & English 🇬🇧
- 🔒 **Private by design** — no analytics, no ads, no third-party trackers
- 🗑️ **Account deletion** — in-app, full cascade delete (App Store compliant)
- 🎵 **Lullabies** _(v1.1)_ — 10 classic Turkish lullabies

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK 54 + Expo Router v6 |
| Language | TypeScript |
| Backend | Supabase (Auth + Postgres w/ RLS + Storage) |
| State | TanStack Query + Zustand |
| UI | react-native-svg, expo-linear-gradient |
| Media | expo-image-picker, expo-image-manipulator, expo-media-library |
| i18n | Custom `LanguageProvider` (TR/EN) |
| Storage | AsyncStorage (prefs), expo-secure-store (tokens) |
| Build/Ship | EAS Build + EAS Update + EAS Submit |

---

## Getting Started

### Prerequisites
- Node 18+
- Expo CLI (`npm i -g expo`)
- iOS Simulator (macOS) or physical device with Expo Go / dev build
- Supabase project (free tier is enough)

### Install

```bash
git clone https://github.com/oguzmeric/Peak-A-Family-Journal.git
cd Peak-A-Family-Journal
npm install
cp .env.example .env
# fill in SUPABASE_URL + SUPABASE_ANON_KEY
npx expo start
```

### Supabase setup

Run in order inside the Supabase SQL editor:

1. `supabase/schema.sql` — tables, RLS policies, `handle_new_user` trigger
2. `supabase/storage_policies.sql` — `memories` bucket policies
3. `supabase/migration_thumb.sql` — adds thumbnail column
4. `supabase/migration_delete_account.sql` — GDPR / App Store delete RPC

Then in **Authentication → URL Configuration**, set Site URL to `peak://auth-callback`.

---

## Project Structure

```
app/                       Expo Router routes
  (auth)/                  sign-in, sign-up
  (onboarding)/            family/child setup
  (app)/                   main app (timeline, add, profile, family, ...)
  auth-callback.tsx        deep-link email confirm
src/
  components/              PeakLogo, HeroCard, PlayfulBackground, ...
  i18n/                    LanguageProvider + TR/EN strings
  lib/                     supabase, queries, uploadPhoto, age helpers
  theme/                   palettes (boy/girl × day/night) + ThemeProvider
  store/                   Zustand app store
supabase/                  SQL schema + migrations
scripts/                   asset generators (icon, splash)
legal/                     privacy + terms source
```

---

## Architecture Notes

- **Deep link scheme:** `peak://` — used for Supabase email confirmation
- **Photo pipeline:** parallel compress + upload — 2560px full + 800px thumb
- **Photo swipe:** flattens all memories into a single array so users can swipe horizontally across months
- **Theme flicker fix:** `useCallback` on `setGender` + narrowed `AuthGate` deps
- **Stale session:** `supabase.auth.getUser()` on mount forces sign-out if the user was deleted

---

## License

Private project. All rights reserved © 2026 Oğuz Meriç.

---

**Peak — Her an bir doruk · Every moment is a peak ✨**
