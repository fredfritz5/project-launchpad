# Concept A2: design review

Status: **for owner review. Not approved, and not applied to the live site.** Development preview only.

Start the development server with `npm run dev`, then open <http://127.0.0.1:5173/design-review/a2>.

| Screen | Path under `/design-review/a2` |
| --- | --- |
| Homepage with learner finder, teaching demonstration and navigation | (root) |
| Programme detail (works for all seven) | `/programme/vce-maths` and other programme slugs |
| Enquiry journey | `/enquire` |
| Managed booking proposal and confirmation (simulated) | `/booking` |
| Administration | `/admin` |
| Motion, colour and component states | `/system` |

Concepts A, B and C remain at `/design-review`.

## Direction

The finder is the hero. The first screen asks who the maths is for, then answers with the programmes that fit and a figure the visitor can change. The identity comes from mathematical figures drawn in code, a graph-paper surface and one dark teaching panel.

| Concept A | Concept A2 |
| --- | --- |
| Split hero: navy panel beside one photograph | Headline over a full-width finder with eight audiences |
| Static programme list | Year-aware recommendations that carry into enquiry forms |
| No demonstration | Fraction misconception walkthrough and derivative explorer (from B) |
| Plain navigation | Grouped programmes menu, mobile drawer, section navigation, breadcrumbs |
| Navy, teal and amber | One blue family |
| Photography | Original figures and diagrams |

## Colour

Tokens are in `src/design-review/a2/tokens.css`. Teal and amber remain only inside the client logo. Red, green and amber-brown appear only for error, success and warning states, with words.

`ink-950 #081729`, `navy-900 #122b49`, `navy-800 #1a3a61`, `blue-700 #1f4f87`, `blue-600 #2a66ab`, `blue-400 #6b9fd6`, `blue-200 #bdd5ef`, `blue-100 #dfecf9`, `blue-50 #f1f7fd`, `slate-600 #46566d`.

| Pair | Contrast |
| --- | --- |
| Navy text on white / blue-50 | 14.31 / 13.26 |
| Secondary text on white / blue-50 | 7.47 / 6.92 |
| Links on white / blue-50 | 8.31 / 7.70 |
| White on navy / hover / selected year | 14.31 / 8.31 / 5.85 |
| White and pale blue text on ink | 18.03 / 11.96 |
| Control border on white (non-text) | 3.79 |
| Focus ring on white / blue-50 / ink | 5.85 / 5.43 / 18.03 |
| Error / success / warning text on white | 7.10 / 6.48 / 5.93 |

## Type

Bricolage Grotesque for headings, Atkinson Hyperlegible Next for reading and controls. Both are self-hosted `@fontsource` packages under the SIL Open Font License. Atkinson keeps 1, l, I, 0 and O distinct.

## Motion

CSS and the View Transitions API only; no animation library. Micro 150 ms, component 220 ms, form step 280 ms, entrance 420 ms, easing `cubic-bezier(.2,.7,.2,1)`. Motion answers an action: selection, menu, step change, figure redraw, record filling in. With reduced motion set, animations and transitions are removed and all content is present.

## Navigation

Sticky header. Programmes menu grouped as School years, Home education, and VCE, university and teaching; closes on Escape, outside click and focus leaving. Below 1120px a native dialog drawer replaces it. Programme pages have breadcrumbs and a sticky section bar that marks the current section.

## Implemented in the preview

- Learner finder, year rules and context passed to programme pages and the enquiry.
- Interactive figures: line gradient, tangent point, rectangle area, fraction demonstration.
- Programme pages: subject or year chooser, stepped worked example, format switch, questions, related programmes, availability state.
- Five-step enquiry with inline validation, preserved state, review, edit and simulated confirmation. It collects only the existing request fields.
- Booking simulation: accept, ask for a change, confirm, decline or cancel.
- Administration: overview queue, clickable counts, enquiry search, filter and sort, detail panels, status changes, confirmations, unsaved-note warning, draft booking with tutor assignment and clash check, week calendar, empty states.

## Not implemented (future or unchanged)

- Nothing is sent, stored or booked. No email, accounts, payments or booking links.
- Administration modules other than Overview, Enquiries, Bookings and Calendar link to the existing screens in the current design. That includes content editing and publication previews. Safeguarding stays separate and restricted.
- Recruitment screens are the existing ones in the current design; see below.
- Loading and error states are shown on the motion page as patterns, since the preview has no network requests.

## Recruitment design direction (documented only)

Careers keeps its own entry points and never mixes with tutoring requests. Proposed: vacancy list with filters for capability, format and location; vacancy detail with a persistent Apply action; a stepped application reusing the enquiry pattern (capabilities, availability, format, location, contact, review); a confirmation that states screening applies before any work with students; and a no-vacancy state that leads to expression of interest.

## Assets

No stock or client photography is used. A search for high-resolution maths photographs returned nothing that could be checked and licensed, so none was added. Figures and room diagrams are original. The logo is a cut from the brand guide PDF; an original vector file is needed.

## Review and checks

An independent critique pass by a general-purpose agent raised twelve findings. Eleven were addressed, including wrong programme choices in the enquiry for some years, graph gridlines that did not match plotted points, and "cancel lesson" wording before anything was booked. The twelfth, the logo's colours, needs an owner decision.

Screenshots: `docs/design-review/a2/pages` and `docs/design-review/a2/states` (1440 and 390 px).

## Decisions needed

1. Approve A2, or list changes.
2. The logo's teal and gold are the only other strong colours. Supply an approved one-colour or navy version, or keep the current mark.
3. Supply real photographs with consent, or continue with drawn figures.
4. Approve the sample teaching content and worked examples; a maths educator should check them.
5. Managed booking and the acceptance method are still unapproved.
6. Selective Entry availability.

## After approval

Move tokens and components into the production app, apply to public pages, then enquiry, recruitment and administration. Check prerendering for each route, rerun accessibility testing with screen readers and other browsers, and replace the preview-only dependencies with production ones.
