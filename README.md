# Raven’s Rest Massage

Responsive website for Raven’s Rest Massage Ltd. Vanilla HTML, CSS and JavaScript with a Cloudflare Worker booking endpoint. No build dependencies.

## Run and check

Requires Node.js 22 or later. Run `npm run dev` and open http://127.0.0.1:4173. Run `npm test` and `npm run build`. The deployable Worker is `dist/server/index.js`, with assets embedded by the build script. Public pages: `/`, `/treatments`, `/our-people`, `/faq`, `/contact`, `/book`, `/privacy`.

## Enable automatic booking email

Configure `RESEND_API_KEY` and `BOOKING_FROM` as server-side environment values in your hosting platform. `BOOKING_FROM` must use a sender/domain verified with Resend. Recipient is fixed server-side to info@ravensrestmassage.com. Never put secrets in Git. For local use, copy `.env.example` to `.env` and populate locally. Before opening booking publicly, configure a Cloudflare Turnstile site and set both `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`, and apply host-level rate limits to `/api/book`.

The form validates on the server, uses Resend idempotency keys for retries and sends a tentative `.ics` calendar attachment with the correct UK daylight-saving offset. It does not reserve availability, take payment or confirm appointments. Until email credentials are configured it explicitly offers a prefilled email-app alternative and a calendar download. A successful email-provider response means the request was accepted for sending, not that an appointment has been confirmed. Actual inbox delivery still needs a configured end-to-end check.

## Hosting and source

`.openai/hosting.json` identifies the private Sites preview. Build using `node scripts/build.mjs`. For other Cloudflare Workers hosting, use the generated Worker as the entrypoint. This needs server hosting: GitHub Pages alone cannot send booking emails. GitHub source repository requested by owner: https://github.com/spacefarergames/ravensrestmassage.

## Content and assets

Owner-supplied logo, David monochrome portrait, updated Jake monochrome portrait, and logo assets extracted from the supplied Active IQ diploma photograph. Add genuine certificate images and verify any business policies with the owner before public launch; no certificates, memberships, reviews or opening hours have been invented. Yoga pricing and times are enquiry-only.

Qualification verified against the owner-supplied certificate: Active IQ Level 3 Diploma in Sports Massage Therapy, awarded 10 July 2019, qualification accreditation no. 601/4930/9. Footer shows individual logo images extracted from that certificate; the full certificate photograph is not included in the website; they are not represented as individual memberships. Booking calendar and validation permit only Monday, Wednesday and Friday (UK dates).

Company name, number and registered office checked against https://find-and-update.company-information.service.gov.uk/company/17584204/filing-history on 28 November 2026. Massage mood photograph: https://unsplash.com/photos/4ab6ce6db874 (download source: images.unsplash.com/photo-1544161515-4ab6ce6db874). Photo is illustrative and does not represent the premises. Fonts: Google Fonts, Cormorant Garamond and DM Sans.

## GitHub Pages

Run node scripts/build-pages.mjs to build _site for https://spacefarergames.github.io/ravensrestmassage/. The prebuilt gh-pages branch is the Pages publishing source. GitHub Actions could not run because the account is locked due to a billing issue. To update, rebuild _site, commit its contents within that directory, and push its HEAD to the remote gh-pages branch. Pages uses static email drafts and browser-generated calendar downloads; it cannot run the automatic email endpoint. Customers must send the prepared message from their email app and attach the downloaded calendar event if needed.

