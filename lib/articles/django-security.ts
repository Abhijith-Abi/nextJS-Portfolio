import type { BlogPost } from "../blog";

export const djangoSecurityPost: BlogPost = {
    slug: "django-61-csp-nonces-form-media",
    title: "Django 6.1 CSP nonces for form widgets",
    description:
        "Use Django 6.1’s csp_nonce_attr to protect form scripts. Test a booking page in report-only mode, check for nonce reuse and switch to enforcement.",
    date: "2026-12-20",
    readTime: "4 min read",
    coverImage: "/blog-covers/django-security.svg",
    coverAlt: "The CSP header and both form scripts share one nonce in the same response.",
    tags: ["Django", "Python", "Web Security", "CSP"],
    keywords: [
        "Django 6.1 Content Security Policy",
        "csp_nonce_attr form.media",
        "Django CSP report-only mode",
        "Django nonce caching",
    ],
    sources: [
        {
            title: "Django 6.1 release notes on CSP",
            url: "https://docs.djangoproject.com/en/6.1/releases/6.1/#csp",
        },
        {
            title: "Django’s guide to configuring CSP and template nonces",
            url: "https://docs.djangoproject.com/en/6.1/howto/csp/",
        },
        {
            title: "Django CSP reference on reporting, nonce generation and caching",
            url: "https://docs.djangoproject.com/en/6.1/ref/csp/",
        },
        {
            title: "MDN guide to the Content-Security-Policy-Report-Only header",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only",
        },
    ],
    content: [
        {
            type: "paragraph",
            content: "A customer chooses a check-in date and the price updates. Then you turn on a stricter Content Security Policy and the calendar stops opening. You gave the pricing script a nonce, but the date picker loads a second script through Django’s form media. That script is easy to miss when you review the template.",
        },
        {
            type: "paragraph",
            content: "Django 6.1 adds a built-in template tag called csp_nonce_attr. Pass it form.media and Django adds the current response’s nonce to the script and link elements it generates. You can keep the widget responsible for its dependencies and still decide which scripts the browser may run.",
        },
        {
            type: "heading",
            content: "Try the policy on a booking page",
        },
        {
            type: "paragraph",
            content: "Suppose /booking/ renders a public form with one JavaScript file from the date widget and one file for the price summary. Start in staging. A nonce is a random value that Django generates for a response. The browser compares the value on a script with the value in the response header. In this example even a script hosted on your own domain needs a match.",
        },
        {
            type: "paragraph",
            content: "In settings.py, add django.middleware.csp.ContentSecurityPolicyMiddleware to MIDDLEWARE. Add django.template.context_processors.csp to the context_processors list in the DjangoTemplates backend’s OPTIONS. Render the page with the request so the processor runs. Keep any enforced policy in place while you try this candidate.",
        },
        {
            type: "code",
            language: "python",
            content: `from django.utils.csp import CSP

SECURE_CSP_REPORT_ONLY = {
    "script-src": [CSP.NONCE],
    "object-src": [CSP.NONE],
    "base-uri": [CSP.NONE],
    "report-to": ["booking-csp"],
}`,
        },
        {
            type: "paragraph",
            content: "Report-only mode lets the browser flag violations while the page continues to work. It adds no blocking protection on its own. This candidate also checks for embedded objects and base elements. It leaves images, fonts and styles for a separate review.",
        },
        {
            type: "paragraph",
            content: "For central reporting, configure your HTTPS server to send the following response header. Replace the example URL with a collector you operate. Django supplies the policy middleware, so you still need to arrange collection and storage. Keep access to reports limited because document URLs can contain private data.",
        },
        {
            type: "code",
            language: "http",
            content: 'Reporting-Endpoints: booking-csp="https://reports.example.com/csp"',
        },
        {
            type: "heading",
            content: "Give both scripts the same nonce",
        },
        {
            type: "paragraph",
            content: "Replace the existing form.media output with the tag below. Leaving both in the template would load the widget twice. The second use of the tag supplies the attribute for a single external script.",
        },
        {
            type: "code",
            language: "html",
            content: `{% load static %}
<form method="post">
  {% csrf_token %}
  {{ form.as_p }}
  <button type="submit">Check availability</button>
</form>

{% csp_nonce_attr form.media %}
<script src="{% static 'booking/summary.js' %}" {% csp_nonce_attr %}></script>`,
        },
        {
            type: "paragraph",
            content: "Run python manage.py check --deploy with the settings you plan to ship. Django 6.1 reports security.W027 when nonce support is configured in the middleware policy but the CSP context processor is missing. Only give nonces to scripts you trust. Keep script URLs under application control.",
        },
        {
            type: "heading",
            content: "Check two responses, then check the browser",
        },
        {
            type: "paragraph",
            content: "A single page can look perfect even when a cache serves the same nonce to every visitor. This test checks the header against both tags on the example page, then requests the page again. The count assumes exactly two scripts and no other elements with a nonce.",
        },
        {
            type: "code",
            language: "python",
            content: `import re
from django.test import TestCase


class BookingPolicyTests(TestCase):
    def booking_nonce(self):
        page = self.client.get("/booking/")
        self.assertEqual(page.status_code, 200)
        policy = page.headers["Content-Security-Policy-Report-Only"]
        match = re.search(r"script-src 'nonce-([^']+)'", policy)
        self.assertIsNotNone(match)
        nonce = match.group(1)
        self.assertContains(page, f'nonce="{nonce}"', count=2)
        return nonce

    def test_nonce_changes_between_requests(self):
        self.assertNotEqual(self.booking_nonce(), self.booking_nonce())`,
        },
        {
            type: "list",
            content: "The Django test client cannot see your CDN or run the calendar. Repeat the check through the staging hostname.",
            items: [
                "Open the Network panel and reload twice. Compare each document’s raw HTML with its response header. The nonce should match within a response and change between responses.",
                "Open the date picker, change the dates and verify the price. Submit an invalid date range and repeat the check on the form that displays the errors.",
                "Review console messages and reports. If the nonce repeats, exclude the rendered page and any fragments containing nonce attributes from caches. Keep caching the static JavaScript files.",
            ],
        },
        {
            type: "heading",
            content: "Move the tested rules into enforcement",
        },
        {
            type: "paragraph",
            content: "These settings apply across the site. Exercise other templates, including admin pages and sign-in flows, before promoting the rules to SECURE_CSP. Preserve existing restrictions when combining policies. Update the test to read Content-Security-Policy and repeat the booking flow under enforcement. A working calendar and the correct price on the second visit are both worth checking.",
        },
    ],
};
