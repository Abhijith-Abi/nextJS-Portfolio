# Abhijith P A · Portfolio

Next.js 16 App Router, React 19, TypeScript and Tailwind CSS. The home page features selected work, a profile, skills, experience, testimonials and contact forms. The site also publishes case studies, service and location pages, a résumé, a journal, RSS and sitemaps.

## Local development

Use Node.js 22 or newer and npm. Firebase Admin requires Node.js 22+. The build fetches the two site fonts through Next.js.

```sh
npm ci
npm run dev
```

Open [localhost](http://localhost:3000). A local preview works without external service credentials.

## Seasonal scenes

Visitors see each celebration on its main date in Kerala. The page checks the next date or shared-day boundary and refreshes when a sleeping tab becomes visible. Ordinary days show the studio portrait with no festival downloads. Light and dark settings work independently.

- Open the search icon or press **⌘ K** or **Ctrl K**, then choose **Festival themes**. Type a festival name to preview it until reload. **Auto** and **Off** save the preferred mode.
- Tap the painting or focus it and press Enter for a greeting. The illustration stays still after the intro.
- On the homepage each festival opens with a 16-second story told through three watercolours and Malayalam narration. Select **EN** for English captions. Skipping or watching suppresses repeat playback for two hours. Reduced motion, **Off**, **Skip automatic intros** and direct links to inner pages disable automatic playback.
- In **Festival themes**, check **Play the intro when I select a festival** before choosing a festival to replay its story without changing the automatic playback cookie.

[lib/festivals.ts](lib/festivals.ts) lists 66 occasions. Shared days divide the day equally between events in IST. Christmas is December 25. The New Year countdown runs only from 23:59 on December 31, with the New Year painting appearing on January 1. Onam uses Thiruvonam. For extended observances use the first fast of Ramadan, Maha Navami for Navaratri, Mandala Puja, the main feast or procession for a local celebration, and the opening date for a literary festival without a separate main ceremony. A distinct occasion such as Vijayadashami has its own date.

The [date table](lib/festival-dates.ts) is local. Easter and its related observances are calculated each year. Regional dates are year-specific, with some later dates projected through 2035. To add a confirmed race or change another movable date, edit the relevant year and run `npm test`. Events without a date stay off the calendar for that year.

[themes.ts](components/seasons/themes.ts) pairs each occasion with an illustration, icon and greeting. Related events share a painting. Phones use the selected 810px painting from [public/seasons/compact](public/seasons/compact). Standard desktops use [1296px images](public/seasons/wide). Larger or high-density screens use the full painting from [public/seasons/landscapes](public/seasons/landscapes). After replacing a painting or the studio portrait, run `node --import tsx scripts/intro/responsive.mjs` to refresh the smaller WebPs. The hero keeps the text beside the painting on wide screens and above it on phones. See the [film guide](scripts/intro/README.md) to rebuild or preview the painted introductions.

## Contact and inbox setup

The contact forms open a WhatsApp draft. Sending the draft is a visitor action. Configured EmailJS and Firestore copies run separately on submission. Use local environment variables in .env.local and the deployment platform's secret store in production.

- EmailJS uses `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`, `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` and optionally `NEXT_PUBLIC_EMAILJS_AUTOREPLY_TEMPLATE_ID`.
- The Firebase web app configuration in [lib/firebase.ts](lib/firebase.ts) uses `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` and `NEXT_PUBLIC_FIREBASE_APP_ID`.
- The private inbox at `/msg` requires a fresh, high-entropy server secret named `MSG_DASH_PASSWORD`. Remove and rotate the old `NEXT_PUBLIC_MSG_DASH_PASSWORD` wherever it was used. [Next.js includes public variables in browser code](https://nextjs.org/docs/app/guides/environment-variables).
- Configure Firebase Admin for the same project with Application Default Credentials or private `FIREBASE_SERVICE_ACCOUNT_JSON`. Grant only the permissions needed for the inbox. Apply sign-in rate limits at the host. Keep credentials out of source control and client variables.

[Firestore security rules](https://firebase.google.com/docs/firestore/security/get-started) must restrict direct browser access independently of the dashboard. Review all overlapping rules before deploying changes. This example allows visitors to create contact messages with a server timestamp. Test it against your forms and adapt the field limits to your project.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /contacts/{id} {
      allow create: if request.resource.data.keys().hasOnly(['name', 'email', 'message', 'createdAt'])
        && request.resource.data.name is string
        && request.resource.data.name.size() > 0 && request.resource.data.name.size() <= 160
        && request.resource.data.email is string
        && request.resource.data.email.size() > 0 && request.resource.data.email.size() <= 320
        && request.resource.data.message is string
        && request.resource.data.message.size() > 0 && request.resource.data.message.size() <= 10000
        && request.resource.data.createdAt == request.time;
      allow read, update, delete: if false;
    }
  }
}
```

## Checks and production

```sh
npm run lint
npm test
npm run build
npm start
```

Run `npm run test:ui` in another terminal against that local production server. Install Playwright Chromium with `npx playwright install chromium` or set `CHROME_CHANNEL=chrome` for installed Chrome. Use `PORT` to select a different localhost port. The browser checks use simulated dates and intercept external network calls. Test real credentials and delivery separately in staging.
