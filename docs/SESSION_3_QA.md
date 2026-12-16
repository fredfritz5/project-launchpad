
# Session 3 frontend verification

## Rendered review

Checked the original homepage, Concepts A, B and C, and the A2 homepage, enquiry, booking and administration in local Chrome before making changes. An independent reviewer examined A2 and the first A3 screenshots. The review identified the original finder density, an orphaned period at desktop, teaching-panel contrast, a lazy image absent from captures and visible punctuation corruption in Careers. The corrected design reduces the display scale, restores the teaching background, loads the educator image before full-page captures and uses proper punctuation. The 200% text test isolated the mobile footer grid as the overflow source, which now permits both columns to shrink and long words to wrap.

Representative captures are stored under [design-review/a3](design-review/a3/).

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Home | [Full page](design-review/a3/home-1440.png) | [Full page](design-review/a3/home-390.png) |
| Careers | [Full page](design-review/a3/careers-1440.png) | [Full page](design-review/a3/careers-390.png) |
| VCE programme | [Full page](design-review/a3/vce-maths-1440.png) | [Full page](design-review/a3/vce-maths-390.png) |
| Tutoring enquiry | [Full page](design-review/a3/enquire-1440.png) | [Full page](design-review/a3/enquire-390.png) |
| Administration | [Full page](design-review/a3/admin-1440.png) | Covered by responsive browser checks |
| Local-only booking preview | [Full page](design-review/a3/booking-1440.png) | Retained interaction |
| Local-only recruitment preview | [Full page](design-review/a3/recruitment-1440.png) | Covered by the careers journey |

## Accessibility

Representative token contrasts measured 13.48:1 for ink on ivory, 15.33:1 for light text on deep navy, 10.94:1 for gold on deep navy, 6.02:1 for terracotta on sand, 11.09:1 for light teaching copy on its corrected dark background, and 4.01:1 for form-control outlines. Browser coverage includes keyboard opening, closing and focus restoration for navigation, reduced motion and homepage reflow at 200% root text size on a 390 px viewport. Product routes use the same semantic form labels, skip link and review headings. A full assistive-technology audit, physical devices, and browser engines outside Chromium remain pending.

## Performance and deployment

A single unthrottled local Chrome pass against the development server observed LCP of 1.56 s at 1440 px and 0.96 s at 390 px. Desktop requested the 138,984-byte hero image and mobile requested the 48,082-byte derivative. Treat these timings as local observations, since they include development-server behaviour and provide no field or production-hosting performance data. The production build statically renders 23 public routes and keeps the existing fallback for the ordinary app. Review-only booking and component routes are excluded. Apache configuration under the actual hosting account remains unverified.
