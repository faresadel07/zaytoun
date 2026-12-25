<div align="center">

# Zaytoun

### Recipes worth cooking, in Arabic and English.

One profile gives you a week of meals in grams, a training schedule and a shopping list,
backed by more than 1,000 recipes. Works offline and without an account. Signing in with Google
keeps the plan, the log and the saved recipes the same on every device.

[Live site](https://zaytoun.online) · [Features](#features) · [Engineering](#engineering) · [Run locally](#run-locally)

![Zaytoun](./public/og-dishes.jpg)

</div>

---

## Features

**The plan**
- Daily energy and macros from body data (Mifflin-St Jeor, or Katch-McArdle when body fat is known), with safety limits for minors, underweight people and very low intakes
- A week of meals solved to the gram against those targets, by diet, allergens, cooking time, meals per day and Ramadan hours
- Training schedule for a gym, dumbbells or home, with injury limits, a four week block and a next weight for every exercise
- Shopping list by aisle, scaled to the household
- Weekly weigh-ins that correct the energy estimate from real results

**Recipes**
- More than 1,000 recipes in Arabic and English, scaled to any serving size, US or metric
- Cooking mode, timers found in the text, spoken steps, print and PDF
- One search over recipes, techniques, films, markets and drinks

**Library**
- Arab dishes, techniques, sauces, drinks, food films, markets, restaurants, chefs and old cookbooks

**Platform**
- Installable, works offline, right to left Arabic, light and dark

---

## Engineering

| Layer | Choice |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Plan engines | Plain TypeScript in `src/coach`, no dependencies |
| Search | Fuse.js |
| Tests | Vitest |
| PWA | vite-plugin-pwa (Workbox) |
| Hosting | Vercel, static |

- Recipe data comes from TheMealDB, TheCocktailDB, public health sites and our own recipes, merged into one catalogue.
- Everything a visitor enters stays in their browser. There is no backend and no tracking.
- `npm test` checks the engines. `npm run sitemap` rebuilds the sitemap from the catalogue.

---

## Run locally

```bash
npm install
npm run dev
```

Build for production with `npm run build`.

---

## Team

Built by **Faris Hamdan** (founder, full stack developer) with **Mohammad Al-Shdeed**
as a graduation project at the Hashemite University, Jordan, 2026.
