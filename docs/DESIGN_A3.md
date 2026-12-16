
# Trigon Session 3 design refinement

The refined A2 direction is now the default local homepage at `/`. It builds through the existing public application with the programme, enquiry, recruitment and administration routes. The A, B, C and A2 comparison pages remain available in development. The recoverable baseline is Git tag `design-session-2` at `858f7bf`. This session did not deploy anything.

## Review URLs

| Screen | Local route | Development review |
| --- | --- | --- |
| Homepage and three visitor pathways | [Homepage](http://127.0.0.1:5173/) | [A3 home](http://127.0.0.1:5173/design-review/a3) |
| Finder and lessons | [Finder](http://127.0.0.1:5173/#finder), [teaching demonstration](http://127.0.0.1:5173/#teaching) | On A3 home |
| Programme example | [VCE Maths](http://127.0.0.1:5173/programmes/vce-maths) | [Programme](http://127.0.0.1:5173/design-review/a3/programme) |
| Guided enquiry | [Request tutoring](http://127.0.0.1:5173/enquire) | [Enquiry](http://127.0.0.1:5173/design-review/a3/enquire) |
| Educators | [Careers](http://127.0.0.1:5173/careers), [expression of interest](http://127.0.0.1:5173/careers/expression-of-interest) | [Careers](http://127.0.0.1:5173/design-review/a3/careers), [recruitment](http://127.0.0.1:5173/design-review/a3/recruitment) |
| Sample booking and operational administration | [Administration](http://127.0.0.1:5173/admin) | [Customer booking](http://127.0.0.1:5173/design-review/a3/booking), [administration](http://127.0.0.1:5173/design-review/a3/admin) |
| Components and motion | | [Patterns](http://127.0.0.1:5173/design-review/a3/system) |
| Earlier design | | [A2](http://127.0.0.1:5173/design-review/a2) |

## Direction and independent review

A2 brought context-aware programme recommendations, worked examples and the five-step enquiry. The previous fold looked like a worksheet because the graph paper and eight-option selector occupied most of the screen. The independent desktop and mobile review also found that educators had to scan learner choices to find their path. The original fold is recorded in [the A2 comparison screenshot](design-review/a2-current-fold.png).

Session 3 uses an editorial navy hero, warm library photography and a continuous visitor pathway immediately below the introduction. Primary colours are deep ink `#10253a` and navy `#193650`, with ivory `#faf7f0`, stone `#e8e7e1`, sand `#f0e9dc` and restrained terracotta `#82472f`. The client's multicoloured triangle is carried from the brand-guide raster. The final artwork file is still requested. Georgia provides the editorial headlines, Atkinson Hyperlegible Next the interface and reading text, and Bricolage Grotesque the wordmark typography. Both bundled fonts use their existing SIL Open Font License packages.

The pathways separate parents and carers, students and adult learners, and educators. Grouped discovery preserves the learner and year as visitors move between recommendations, programme examples and the five-step enquiry. The finder respects the mock CMS publication and availability flags. The fractions and derivatives demonstrations and online/library switch carry over from A2. The recruitment route puts vacancies, screening expectations and expressions of interest up front. Applicants can review and edit their fictional details before submitting.

Programme routes add topic-specific examples and diagrams. Careers receives an editorial photo, a vacancy search when sample vacancies are published, and a route to express interest when none are listed. About and policy pages use the same visual system and original content. The admin retains the working full module set and uses navy and neutral surfaces at operational density. A3 uses CSS feedback for controls, figure updates and form steps, with a reduced-motion override. No new animation library is required.

## Photography and provenance

These scenes were made with built-in ImageGen as illustrative editorial photography. They show fictional people and places, and captions identify them as AI-generated. The earlier stock library photograph is not used. Responsive WebP derivatives live under [public/images](../public/images/). The initial hero image is eager and prioritised, and other editorial photos are lazy except for the Careers hero. The original SVG maths examples remain code-native.

| Files | Placement | Size |
| --- | --- | --- |
| school-tutoring-640.webp and school-tutoring-1200.webp | Homepage and relevant programme detail | 48,082 and 138,984 bytes |
| educator-planning-640.webp and educator-planning-960.webp | Educator feature and Careers | 31,408 and 64,640 bytes |
| university-study-640.webp and university-study-960.webp | University, VCE and initial teacher-education detail | 32,790 and 65,776 bytes |

### Generation prompts

1. photorealistic-natural. Editorial photography, landscape 4:3, for a sophisticated independent Victorian maths tutoring brand. A female educator with dark curly hair in a soft navy shirt and an early-teen student in a muted terracotta knit working together over a squared notebook at a honey oak table. Three-quarter angle, focus on their concentrated, quietly engaged expressions and the shared notebook. Student holds a pencil, tutor indicates a simple graph with her gesture. A parent or carer reading nearby in the public library seating is softly visible in the middle background. Contemporary public library, books and pale timbers, soft late afternoon Australian window light, neutral warm stone and deep ink palette, natural unretouched expressions and hands. Balanced composition with subjects comfortably inside the central 70 percent for desktop and narrow crops. No typography, logos, signage or prominent legible equations. Realistic magazine reportage, no staged smiles.

2. photorealistic-natural. Horizontal 4:3 magazine feature photography for a Victorian mathematics education website, of a prospective female mathematics educator aged 30–45 at a light timber library worktable, wearing a deep navy textured jacket and preparing a maths lesson, with open squared notebook, plain pencil, a small stack of books. She is absorbed and looking down and to the side, genuine and professional. Camera from slightly across the table, subtle depth with unbranded shelves, architectural window light, natural texture and muted tobacco, navy, warm cream palette. Frame face, hands and notebook within central 70 percent. No readable text, logos or signage. Authentic editorial photography, no awkward hand poses or polished stock-photo smile.

3. photorealistic-natural. Horizontal editorial reportage photograph for an Australian maths education website. Adult university learner in their early twenties at a simple oak desk near a large quiet library window, studying independently with a squared notebook, pen, and a closed navy textbook, focused expression. Mid shot with enough room to crop at 4:3 or 3:2. Warm ivory walls, soft stone, natural window light, deep navy knit, realistic textures and restrained colours. No branding, readable writing, logos or staged smile. Distinct from a school tutoring scene.

## Browser evidence

See the [verification results and desktop and mobile screenshots](SESSION_3_QA.md). The independent reviewer rechecked the corrected headline, teaching visibility, educator photograph and Careers copy in the rendered desktop captures.

## Approval and scope

Local promotion represents the requested design direction. Final brand and photo approval, Selective Entry availability, production acceptance rules and safe reporting details remain client decisions. The booking, enquiry and educator submission flows are fictional. The proposed acceptance flow remains in review. Static prerendering and Apache fallback are retained, with design-review routes excluded from the production build. Account-specific rewrites, production integrations and deployment remain pending.
