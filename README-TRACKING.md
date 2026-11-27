# OPI Millions — tracking & lead setup

## Turn on Google Analytics 4 / Meta Pixel
Edit `assets/analytics.js` and fill in:
- `GA4_ID: 'G-XXXXXXXXXX'`
- `META_PIXEL_ID: '1234567890123456'`

Nothing loads until an ID is set **and** the visitor clicks Accept on the cookie notice.

Events fired:
| Action | GA4 event | Meta event |
|---|---|---|
| Any "Get the course" / nav CTA | `cta_click` (with `cta_location`) | — |
| Click to Gumroad checkout | `begin_checkout` | `InitiateCheckout` |
| Free checklist signup | `generate_lead` | `Lead` |

A checkout click is **not** a sale. Confirmed purchases come from Gumroad:
1. Gumroad → Settings → Advanced → add the same GA4 / Meta Pixel IDs (Gumroad fires the purchase event on its own receipt page).
2. Gumroad → Analytics shows sales by referrer and UTM. The site passes the visitor's `utm_*` tags through to the Gumroad link so each sale keeps its campaign.

## Campaign links
- Facebook organic: `https://opimillions.com/?utm_source=facebook&utm_medium=organic&utm_campaign=opi_course`
- Instagram organic: `https://opimillions.com/?utm_source=instagram&utm_medium=organic&utm_campaign=opi_course`
- Facebook paid: `https://opimillions.com/?utm_source=facebook&utm_medium=paid&utm_campaign=opi_course`

UTM tags are stored in the visitor's browser tab session only (no personal data).

## Free checklist leads
`/checklist/` sends `name, email, source, marketing_consent (yes/no), utm_source, utm_medium, utm_campaign`
to the existing Google Apps Script web app (URL in `checklist/index.html`). Update the script so it:
- writes the new columns to the sheet,
- emails the link `https://opimillions.com/downloads/storm-damage-checklist.html`,
- only adds people to follow-up emails when `marketing_consent=yes`, and skips duplicates.

## Hidden sections (index.html)
- `#course-media` — preview video + lesson screenshots (remove `hidden` after uploading real course media)
- `#instructor` — instructor bio (fill with approved, real credentials)
- `#testimonials` — real, permissioned reviews only
