/** Long-form case study text. Only statements backed by the product sites or the published write-ups. */
export type CaseSection = { heading: string; paragraphs: string[]; list?: string[] };

export const caseStudyDetail: Record<"clear" | "drift" | "enterprise-erp", CaseSection[]> = {
    clear: [
        {
            heading: "What problem does Clear solve?",
            paragraphs: [
                "A Mac slowly fills with files nobody chose to keep: app caches, browser caches, logs, crash reports, old installers and, on a developer's machine, many gigabytes of build output and package caches. These sit in folders that most people never open, so the disk looks full without an obvious reason.",
                "Cleaning them by hand means knowing which folders are safe to delete. Deleting the wrong one can sign you out of websites or remove work you cannot get back. Clear is built around that risk: it shows what it found, explains it, and removes nothing until you confirm.",
            ],
        },
        {
            heading: "How does a scan work?",
            paragraphs: [
                "Clear works in three steps: scan, review, clear. The scan is read only and takes a few seconds. It reads caches, logs, developer folders, the Trash and large files without changing anything.",
                "The review step lists the size, path and age of every item, and any folder can be revealed in Finder before you decide. Only then does clearing happen. Caches are removed after confirmation, while personal files are moved to the Trash so they can be restored with one click.",
            ],
        },
        {
            heading: "What does it look for?",
            paragraphs: ["The results are grouped into nine categories. Safe caches are selected for you. Anything personal waits for your decision."],
            list: [
                "App caches: temporary files that apps rebuild when needed, selected automatically.",
                "Browser caches: Chrome, Safari, Brave, Edge, Arc, Dia and Firefox, across every profile.",
                "Logs and reports: diagnostic logs and old crash reports.",
                "Developer junk: Xcode DerivedData, simulator caches, npm, pnpm, Yarn, Homebrew, pip and node_modules.",
                "Cookies: opt in only, because clearing them signs you out.",
                "Trash: shows what is in it and how much space it takes before emptying.",
                "Large files: forgotten files in your home folder, from 50 MB to 1 GB and more.",
                "Old downloads: files older than 30 days and leftover .dmg or .pkg installers.",
                "App data: what each app stores, including leftovers of apps you already removed. It only ever moves to the Trash.",
            ],
        },
        {
            heading: "Which safety decisions shaped it?",
            paragraphs: [
                "A cleaner is only useful if it can be trusted, so the limits matter more than the number of files it can delete. Clear is restricted to your home folder and checks symbolic links, so a link cannot lead it into system files. It warns you when a browser is still open. Cookies and Trash are never selected in advance.",
                "Scanning happens on the Mac. Your files, cookies and scan results are not uploaded, and there is no usage telemetry or background daemon. The app sends its version number to check for updates and downloads one only when you choose it. Full Disk Access is optional and is needed only for protected places such as Safari data.",
            ],
        },
        {
            heading: "How is it built and shipped?",
            paragraphs: [
                "Clear is a native app written in Swift and SwiftUI that lives in the menu bar and runs on macOS 14 or later, on both Apple silicon and Intel. The current download is version 1.4.1, a ZIP of 1.9 MB.",
                "Each release publishes a SHA-256 checksum, so you can confirm the file you downloaded is the file that was released. From version 1.4.1, Clear also asks macOS to verify an update before it replaces the app. The app is not notarized by Apple yet, and the download page says so plainly: if macOS blocks it, leave protection on and report the warning.",
            ],
        },
        {
            "heading": "How do you install and remove it?",
            "paragraphs": [
                "Unzip the download and drag Clear.app into Applications. Start with a scan, which changes nothing, and read through the list before you clean for the first time. Deleting cookies can sign you out of websites, so leave them unselected if you are not sure.",
                "To remove Clear, quit it with Command and Q, move the app to the Trash and take back Full Disk Access in System Settings under Privacy and Security, if you granted it."
            ]
        },
    ],
    drift: [
        {
            heading: "What is Drift for?",
            paragraphs: [
                "Drift puts a moving scene behind your desktop icons. It started as a Mac app and now has a Windows version as well. Both are free and made by Abi Solutions. You can choose one of the scenes in the library or use your own video.",
                "A live wallpaper runs all day, so the hard part is not playing a video. It is doing so without getting in the way: using little space until you ask for more, pausing when it should, and giving your old wallpaper back when you are done.",
            ],
        },
        {
            heading: "What is in the library?",
            paragraphs: [
                "The library has 22 wallpapers in Christmas, modern, anime, abstract, scenery and monochrome collections. The installer includes only thumbnails. You download the scenes you want, each one shows its size first, and saved scenes play offline.",
                "Every scene is offered in HD at 24 frames per second and in 4K at 144, with 200 available for the anime loops. High frame rates need a matching display and a capable HEVC decoder. On a slower display, Drift can prepare a smoother local copy, for example 60 frames per second for a 60 Hz screen, and it keeps the original untouched.",
            ],
        },
        {
            heading: "How does it behave day to day?",
            paragraphs: ["The controls are kept where each system expects them, and the app is designed to step back when it is not wanted."],
            list: [
                "On Mac, Drift can sit in the menu bar alone. On Windows it stays in the system tray.",
                "One player is shared across displays.",
                "It can pause in macOS Low Power Mode, or when a Windows laptop is on battery.",
                "You can choose to pause when every display is covered.",
                "It can resume your last wallpaper after you sign in.",
                "Your own MP4, MOV or M4V videos can be imported, and they stay on your computer.",
            ],
        },
        {
            heading: "Can it undo its changes?",
            paragraphs: [
                "Yes. Restore original wallpaper on Mac, or Restore desktop from the Windows tray, brings your previous setting back. Removing an imported video from Drift leaves your original file where it was.",
                "Lock screen matching is optional. On Windows it uses a still frame from the video. On macOS 26 and 27 it is an experimental setting that backs up the system settings before changing them. In both cases anyone near the locked computer can see that picture, which is why it is off until you turn it on.",
            ],
        },
        {
            heading: "How is it distributed?",
            paragraphs: [
                "The Mac app is a universal build for macOS 14 Sonoma or later, on Apple silicon and Intel. The Windows version runs on Windows 10 and 11 with .NET Framework 4.8 and media playback support; N editions may need the Media Feature Pack.",
                "Downloads come with SHA-256 checksums and both apps can check for updates at launch and every six hours. These are early public builds: the Mac app is not notarized by Apple and the Windows installer has no publisher signature, so either system may warn you or block it.",
            ],
        },
        {
            "heading": "How do you get started?",
            "paragraphs": [
                "On a Mac, open the disk image and drag Drift into Applications. On Windows, run the setup file and confirm the installation for your account. Then pick a scene, download it in HD or 4K and set it as your wallpaper. HD is the sensible first choice because it uses less power.",
                "Downloaded scenes can be deleted from the Downloads view to free space and fetched again later. The view shows the total space in use, so the library never grows without you knowing."
            ]
        },
    ],
    "enterprise-erp": [
        {
            heading: "Why is an ERP front end hard?",
            paragraphs: [
                "An ERP puts many departments into one product. Inventory, HR and payroll each have their own tables, forms and permissions, yet people expect them to look and behave the same. The front end has to stay quick while it shows large tables and charts, and it has to stay readable for the developers who add the next module.",
                "Three problems came up repeatedly in this project: keeping state from one module from disturbing another, controlling who may see and change what, and holding one visual language across more than fifteen modules.",
            ],
        },
        {
            heading: "How is the code organised?",
            paragraphs: [
                "The application uses the Next.js App Router with one folder per module. Each module holds its own layout, pages and state, and shares only the base interface components and API helpers. A developer working on payroll does not need to read inventory code, and a module-specific rule such as a financial lock lives in that module's layout.",
                "Shared pieces are kept small on purpose. Buttons, inputs and dropdowns are one layer, and larger parts such as the sidebar and top bar are another. That split keeps a change to one screen from leaking into every other screen.",
            ],
        },
        {
            heading: "How is data and state handled?",
            paragraphs: [
                "State is split by what it is for. Data that belongs to the server, such as records and reports, is fetched and cached with TanStack Query, which takes care of background refresh, invalidation after a change and optimistic updates.",
                "Interface state, such as the current session, permissions and notifications, lives in small Zustand stores. Because each store is independent, updating one does not re-render the tables of another module. This replaced the idea of a single large store that every screen subscribes to.",
            ],
        },
        {
            heading: "How does the interface stay consistent?",
            paragraphs: [
                "Components are built on shadcn/ui primitives styled with Tailwind CSS, which gives keyboard support and predictable dialogs without building them from scratch. Motion is limited to dialogs, side panels and popups, where it explains what opened and from where. Charts are drawn with reusable Recharts components, so a new report uses the same axes, colours and tooltips as the existing ones.",
            ],
        },
        {
            heading: "What would I take to the next project?",
            paragraphs: ["The lessons are mostly about boundaries, and they apply to any large internal system."],
            list: [
                "Give each module its own folder from the first day.",
                "Keep server data in a query cache and interface state in small stores.",
                "Define design tokens before the fifth screen, not after the fiftieth.",
                "Agree the API contract with backend developers before building the form.",
                "Treat permissions as part of the data model, not as hidden buttons.",
            ],
        },
        {
            "heading": "How are screens kept fast?",
            "paragraphs": [
                "An ERP handles a lot of media as well as records: employee photos, receipts and document thumbnails. These are served through the Next.js image component, which sends WebP or AVIF files, loads them only when they are needed and reserves their space so the page does not jump.",
                "Module boundaries help here too. Each route loads its own code, so opening inventory does not download the payroll screens. Dashboards that draw many data points were the main performance concern, and reusable chart components give one place to tune how they render."
            ]
        },
        {
            "heading": "How were front end and backend work coordinated?",
            "paragraphs": [
                "The interface talks to the backend through REST APIs. Agreeing the shape of each response before building a screen meant the front end and backend could move at the same time, and typed TypeScript models made a change in the contract show up as a build error instead of a blank cell in production.",
                "Design work followed the same idea. Spacing, colour and type were fixed as tokens and used by every module, so designers could discuss behaviour instead of correcting small differences between screens."
            ]
        },
    ],
};
