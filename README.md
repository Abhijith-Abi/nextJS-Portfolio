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

Visitors see the current Kerala celebration automatically. The page rechecks the date at midnight and noon in India and on tab visibility changes. On ordinary days it shows the studio portrait. The light and dark settings work independently.

- Open the search icon or press **⌘ K** or **Ctrl K**, then choose **Festival themes**. Type a festival name to preview it until reload. **Auto** and **Off** save the preferred mode, and **Pause effects** saves the motion setting.
- Tap the illustration for a greeting. Drag the smaller visiting character with a finger or mouse, or focus it and use the arrow keys. Double-click, Home or Escape returns it to the scene. Tap the gift to open it and tap again to replay the visit when animation is enabled.
- The operating system's reduced motion preference disables smooth scrolling and scene animation. The visitor and its gift remain available.

[lib/festivals.ts](lib/festivals.ts) lists 66 occasions. The main movable holidays have entries through 2035. Kerala's regional schedule focuses on 2026–27. Some later dates are estimates. Single-day events can interrupt longer seasons, and a few shared dates show one event before noon IST and another after. For example, on 24 December 2026 the morning features Thiruvathira and the afternoon features Christmas.

Review the [Kerala Tourism calendar](https://www.keralatourism.org/festivalcalendar/), the [Kerala government diary](https://gad.kerala.gov.in/sites/default/files/inline-files/diary27.pdf#page=180) and local organisers' notices every year. Update the date tables and tests for moon sightings, temple schedules and races. The 2027 Nehru Trophy awaits a confirmed date. The calendar uses local data and does not fetch future announcements.

[themes.ts](components/seasons/themes.ts) pairs each occasion with an illustration, visitor, icon, particle palette and greeting. Related events share artwork. Only the selected portrait loads from [public/seasons](public/seasons). [Visit.tsx](components/seasons/Visit.tsx) coordinates the SVG animations. [ScrollScene.tsx](components/fx/ScrollScene.tsx) and [PageFx.tsx](components/fx/PageFx.tsx) coordinate scroll effects.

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
