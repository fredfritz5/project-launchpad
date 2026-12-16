
# Frontend quality assurance

## Executed checks

| Check | Result |
| --- | --- |
| TypeScript | Passed in the final production build |
| ESLint | Passed |
| Unit tests | 4 passed |
| Chrome and Playwright against the production preview | 10 passed |
| Production build | Passed. Emitted 23 statically rendered public pages, a client fallback shell and local assets |
| Local development server | Homepage returned HTTP 200 at 127.0.0.1:5173 |

Browser checks opened the programme, public, policy and administrative routes and reported no unhandled page errors. Tests covered direct static HTML and hydration, programme preselection, adult conditional fields, library supervision, required-field validation, back-step retention, fictional acknowledgement, enquiry filtering and conversion, tutor assignment, acceptance gating, booking rescheduling and cancellation, follow-up drafts, vacancy visibility, recruitment separation, and editorial approval controls.

## Responsive and visual review

Chrome checked for document-level horizontal overflow at 360, 390, 768, 1024 and 1440 pixels on the homepage, programme index, enquiry, administration overview, enquiries and calendar. Mobile menu keyboard and pointer actions passed. Desktop screenshot review identified a redundant compact menu button. The corrected build now checks that the compact button is hidden on desktop. The diagram now scales with its intrinsic ratio and intake screens show the fictional-data notice before the form.

Inspected representative homepage layouts on phone, tablet and desktop, the administrative overview and the mobile enquiry. Other routes received browser rendering checks. Screenshots are saved in the project.

- [Desktop homepage](screenshots/home-1440.png)
- [Tablet homepage](screenshots/home-768.png)
- [Phone homepage](screenshots/home-390.png)
- [Phone enquiry](screenshots/enquiry-390.png)
- [Desktop administration](screenshots/admin-1440.png)

## Accessibility observations and remaining checks

Reviewed landmarks, skip links, heading levels, labelled controls, focus visibility, responsive menu keyboard behaviour, native validation, alert semantics, touch targets and the reduced-motion styling. Measured representative colour pairs. Body text on paper measured 12.34:1, muted text on paper 6.40:1, terracotta text on cream 5.97:1, light text on evergreen 11.93:1 and the revised control outline on its background 3.60:1.

Screen-reader walkthroughs, zoom and text-spacing overrides, additional browsers and physical devices, and a complete WCAG 2.2 AA audit remain. The administrative calendar is an agenda with day, tutor and format filters. Mobile admin tables scroll within their own regions. The workflow checks use fictional fixtures.

Deployment to the actual Namecheap account, Apache rewrite behaviour under that account, and production safeguarding and communication routing are pending.
## Design session 1: concept previews

| Check | Result |
| --- | --- |
| TypeScript and ESLint | Passed |
| Unit tests | 4 passed |
| Playwright against the development server | 9 passed, 1 production-only test skipped |
| Playwright against the production preview | 10 passed |
| Production build | 23 pages prerendered. No preview code or fonts found in `dist` |
| Concepts at 360, 390, 768, 1024 and 1440 | No horizontal overflow or page errors |
| Menu, learner chooser, worked example steps | Passed |
| Keyboard focus ring contrast at 1440 | 3:1 or better after fixes, measured against the surface behind |

Text contrast was computed on the first drafts with no AA failures in HTML text. It was not re-run after refinement and does not cover text inside SVG figures. Some inline text links are under 44px high. Screen readers, zoom, text spacing, other browsers and physical devices remain untested. Screenshot folders are listed in [design concepts](DESIGN_CONCEPTS.md).

## Design session 2: concept A2 preview

| Check | Result |
| --- | --- |
| TypeScript and ESLint | Passed |
| Unit tests | 4 passed |
| Playwright against the development server | 13 passed (4 new preview tests), 1 production-only test skipped |
| Playwright against the production preview | 10 passed, 4 skipped (preview tests do not apply) |
| Production build | 23 pages prerendered. No preview code found in `dist` |
| Widths 360, 390, 768, 1024, 1440 | No horizontal overflow or page errors, including at 200% root text size |
| Computed text contrast, default and clicked states | No AA failures in HTML text. SVG figure text not measured automatically |
| Touch targets | 44px or more, excluding links inside sentences and native radio dots inside larger labels |
| Keyboard, homepage | Every one of 69 tab stops showed an outline; earlier contrast values are listed in [concept A2](DESIGN_A2.md) |
| Reduced motion | No running animations on the homepage |

Not tested: screen readers, browser zoom as distinct from text size, text spacing overrides, Firefox, Safari, Edge-specific behaviour, physical devices and performance measurement.
