# Youth Academy 2026 — Angular

This is an Angular (v17, standalone components) port of the original single-file
`index.html` app. Same features, same visual design, same `localStorage`-based
data — now organized as a real Angular project.

## Run it

```bash
npm install
npm start
```

Then open **http://localhost:4200**.

## Put your images back

The original file linked to local images like `image/حمزه.PNG`. In this
project those paths now point to `src/assets/image/...`. Copy your `image/`
folder's contents into:

```
src/assets/image/
```

Anything not found there will still fall back to a placeholder image, same as
before.

## Project structure

```
src/app/
  models/            # Player & User TypeScript interfaces
  services/
    auth.service.ts    # register / login / logout (localStorage)
    player.service.ts  # player data, rating/AI logic, pending requests
  components/
    auth/              # login / register screen
    home/              # post-login shell (header, section title, view switch)
    header/             # nav buttons + position filter
    player-list/        # grid of player cards
    player-profile/     # profile view with Chart.js rating chart + video
    player-upload/       # "submit my profile" form (role: player)
    admin-review/         # approve/reject pending players (role: admin)
```

## What changed vs. the original file

- **Bug fix:** the original `<script>` had duplicated, unreachable code
  right after `submitNewPlayer()` that referenced an undefined `p` variable.
  That would throw an error and silently stop the rest of the script
  (including the initial `showTop10()` call) from running. This is cleaned
  up here — `submitNewPlayer` now runs once, correctly, and resets the form.
- **Admin review UI:** the original used a `confirm()` popup loop, one per
  pending player. It's now a proper list with ✅ approve / ❌ reject buttons
  per request — same underlying logic, nicer to use.
- Everything else (auth flow, rating formula, "TOP 10#" logic, AI verdict
  thresholds, YouTube embed handling, Chart.js usage) is a direct, faithful
  port.

## Worth knowing

This app stores users (including the `admin` role) and passwords in
`localStorage` in plain text, exactly like the original — fine for a demo,
not for production. If you ever wire this up to real users, move auth to a
backend.
