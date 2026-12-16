
# Technical architecture

React, TypeScript and Vite are retained. Public and administrative route layouts share design tokens and small semantic UI primitives. A typed in-memory service holds fictional records for the current application instance. Route navigation preserves that state. The workflow module defines transition and collision rules independently of the UI.

The build renders known public pages to static HTML and hydrates on the client. Dynamic paths and administration use the client shell with Apache rewrite support. Metadata is defined centrally. VITE_SITE_ORIGIN may be set to an approved HTTPS host for canonical and social URL output. Indexing is disabled throughout the review build. A production pipeline should generate a sitemap only from approved, canonical public routes and filter confirmation routes, review-only pages, administration and unpublished content.

A future backend can replace the demo layer with API reads and scoped mutations. Persist each workflow update atomically, revalidate data on the server and keep restricted safeguarding records outside ordinary customer operations.