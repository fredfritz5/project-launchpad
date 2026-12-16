
# Trigon website prototype

An independent React, TypeScript and Vite prototype for a Victorian specialist mathematics education provider.

## Run and review

Use Node.js 22 and npm from this directory.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the homepage](http://127.0.0.1:5173/), [programmes](http://127.0.0.1:5173/programmes), [the tutoring request](http://127.0.0.1:5173/enquire), [careers](http://127.0.0.1:5173/careers) or [the administration prototype](http://127.0.0.1:5173/admin).

To review a complete workflow, open University Maths Help and select its enquiry action. Choose University, supply a sample topic and submit with a fictional address such as learner@example.test. Open the sample record from the confirmation page. Move it through Under review, Contacted and Ready for booking. Convert it, assign a tutor, add arrangements and a sample fee and terms reference, then propose the lesson. Move it to Awaiting acceptance, record sample acceptance and confirm. Return to the booking to try rescheduling or cancellation.

Open the sample vacancy under Administration → Vacancies to simulate publication. Follow the public Careers application with educator@example.test and review the result under Recruitment. Use the app’s links to preserve sample state. Reloading clears changes and restores the fictional fixtures. The prototype does not transmit submissions. Administration is available directly and represents a mock session.

```powershell
npm.cmd run check
npm.cmd run lint
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:browser
npm.cmd run build
npm.cmd run preview
```

When using an installed Chromium browser, set TRIGON_CHROME to its executable. See the [roadmap](docs/DEVELOPMENT_ROADMAP.md), [review results](docs/FRONTEND_QA_REPORT.md), [hosting outline](docs/HOSTING_COMPATIBILITY.md) and [client decisions](docs/CLIENT_APPROVALS_REQUIRED.md).

Set TRIGON_PREVIEW to 1 after building to run the browser suite against production output. The production-only test skips when the suite runs against the development server.
## Design concept previews

The default local site shows the [Session 3 refinement](docs/DESIGN_A3.md). Open the [main homepage](http://127.0.0.1:5173/) or the [A3 review index](http://127.0.0.1:5173/design-review/a3). [A2](http://127.0.0.1:5173/design-review/a2) and the [earlier concept comparison](http://127.0.0.1:5173/design-review) remain development-only.
