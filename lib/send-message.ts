import { whatsappUrl } from "./site";

export type OutgoingMessage = {
    name: string;
    email: string;
    message: string;
    /** Email subject, e.g. "New Contact Form Submission". */
    subject: string;
};

/** Open once, synchronously with the user gesture. With noopener the browser
 * returns null even for successful opens, so also render a manual link. */
export function prepareWhatsAppMessage(text: string, copy: OutgoingMessage) {
    const url = whatsappUrl(text);
    window.open(url, "_blank", "noopener,noreferrer");
    void sendVisitorMessage(copy);
    return url;
}

// Optional notifications run in the background. Keep both SDKs off the initial page.
async function sendVisitorMessage({
    name,
    email,
    message,
    subject,
}: OutgoingMessage): Promise<void> {
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const autoReplyTemplateId =
        process.env.NEXT_PUBLIC_EMAILJS_AUTOREPLY_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (serviceId && templateId && publicKey) {
        try {
            const { default: emailjs } = await import("@emailjs/browser");
            await emailjs.send(
                serviceId,
                templateId,
                {
                    name,
                    from_name: name,
                    user_name: name,
                    email,
                    from_email: email,
                    user_email: email,
                    subject,
                    message,
                },
                publicKey,
            );
            if (autoReplyTemplateId) {
                emailjs
                    .send(
                        serviceId,
                        autoReplyTemplateId,
                        {
                            to_name: name,
                            to_email: email,
                            name,
                            email,
                            subject: "Thank you for contacting me",
                            message,
                        },
                        publicKey,
                    )
                    .catch((err) => console.warn("Auto-reply failed:", err));
            }
        } catch (emailError) {
            console.warn("EmailJS Error:", emailError);
            // Do not throw; gracefully fall back to database logging
        }
    }

    if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) return;
    try {
        const [{ addDoc, collection, serverTimestamp }, { db }] = await Promise.all([
            import("firebase/firestore"),
            import("./firebase"),
        ]);
        // Same document shape as before so existing Firestore rules still pass.
        await addDoc(collection(db, "contacts"), {
            name,
            email,
            message,
            createdAt: serverTimestamp(),
        });
    } catch (firebaseError) {
        console.warn("Firebase Error:", firebaseError);
    }
}
