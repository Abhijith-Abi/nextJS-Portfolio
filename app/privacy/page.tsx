import { JsonLd } from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import { CONTACT, SCHEMA_IDS } from "../../lib/site";
import { LegalPage } from "../../components/LegalPage";

const UPDATED = "2027-01-01";

const page = pageMetadata({
    path: "/privacy",
    title: "Privacy Policy",
    description:
        "Learn how Abi Solutions handles contact form messages and site analytics, how long it keeps your data and how to request a correction or deletion.",
    schema: { "@type": "WebPage", about: { "@id": SCHEMA_IDS.website }, dateModified: UPDATED },
});

export const metadata = page.metadata;

export default function PrivacyPage() {
    return (
        <LegalPage
            title="Privacy Policy"
            intro="This policy explains what information abisolutions.in collects, why it is collected and how you can ask for it to be removed."
            updated={UPDATED}
        >
            <section aria-labelledby="who">
                <h2 id="who">Who runs this site</h2>
                <p>
                    This website is run by Abhijith P A, trading as Abi
                    Solutions, based in Wayanad, Kerala, India. For any privacy
                    question, email{" "}
                    <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
                </p>
            </section>

            <section aria-labelledby="collect">
                <h2 id="collect">What is collected</h2>
                <ul>
                    <li>
                        <strong className="text-ink">Contact form.</strong> Your
                        name, email address and message, only when you send the
                        form.
                    </li>
                    <li>
                        <strong className="text-ink">Analytics.</strong> Google
                        Analytics only loads if you opt in to Google in Analytics settings. It records pages viewed, device and browser type,
                        approximate location, how you reached the site and which
                        contact options you click. It uses cookies to do this.
                    </li>
                    <li>
                        <strong className="text-ink">Site analytics.</strong> By default, a random first-party
                        cookie identifies this browser across visits for 30 days after
                        its last update. You can turn this off and request deletion
                        in Analytics settings in the footer. While a public page is visible, it
                        reports activity about every 25 seconds. My private
                        dashboard stores a hashed browser identifier, public pages
                        visited in order, approximate visible time on each page,
                        visit times, referring domain or a recognised campaign source,
                        device type and approximate city, region and country.
                        It also counts WhatsApp clicks and valid contact form submissions
                        by page, including which page led to Contact. These counts do
                        not confirm whether a WhatsApp message was sent. The dashboard does not
                        store IP addresses, names, search terms or form text.
                        I count a browser as online for one minute after an update.
                    </li>
                </ul>
            </section>

            <section aria-labelledby="use">
                <h2 id="use">How it is used</h2>
                <p>
                    Contact form details are used only to reply to you and to
                    discuss your project. Analytics data is used to understand
                    which pages are useful and to improve the site. Your
                    information is never sold.
                </p>
            </section>

            <section aria-labelledby="processors">
                <h2 id="processors">Services that handle your data</h2>
                <ul>
                    <li>
                        Google Firebase (Cloud Firestore) stores contact form
                        messages.
                    </li>
                    <li>
                        EmailJS delivers contact form messages by email and may
                        send you an automatic confirmation.
                    </li>
                    <li>Google Analytics measures site usage.</li>
                    <li>Neon stores visit history and counts for my private dashboard.
                        Entries older than 30 days are removed on the next update
                        or report. Turning off site analytics requests removal of this browser’s records.</li>
                    <li>
                        WhatsApp, email and phone links open those services,
                        which follow their own privacy policies.
                    </li>
                </ul>
            </section>

            <section aria-labelledby="retention">
                <h2 id="retention">How long it is kept</h2>
                <p>
                    Messages are kept for as long as needed to handle your
                    enquiry and any project that follows. You can ask for them
                    to be deleted at any time.
                </p>
            </section>

            <section aria-labelledby="rights">
                <h2 id="rights">Your choices</h2>
                <p>
                    You can ask to see, correct or delete the information you
                    sent by emailing{" "}
                    <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
                    Use Analytics settings in the footer to change your choice.
                    We save your choice in this browser. This site skips
                    both types of analytics when your browser sends
                    Global Privacy Control or Do Not Track. You can also block or
                    delete analytics cookies in your browser settings at any time.
                </p>
            </section>

            <section aria-labelledby="changes">
                <h2 id="changes">Changes to this policy</h2>
                <p>
                    If this policy changes, the new version will be posted on
                    this page with a new “last updated” date.
                </p>
            </section>
            <JsonLd data={page.jsonLd} />
        </LegalPage>
    );
}
