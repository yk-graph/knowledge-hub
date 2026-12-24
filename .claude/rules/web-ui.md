---
paths:
  - '**/*.tsx'
  - '**/*.css'
---

- Build with Tailwind CSS, shadcn/ui, and Lucide icons. Check for an existing shadcn/ui component before writing one.
- The base color is Tailwind's `amber-700`. Use semantic tokens (`bg-primary`), not palette classes (`bg-amber-700`), in components.
- Employee screens are designed for a phone browser first. Size full-height layouts to the visible area without the address bar (`dvh`), not `vh`.
- Manager and owner screens must work on phone, tablet, and laptop.
- The UI is in English. Keep UI text easy to extract, because more languages come in phase 2: no sentences assembled from fragments.
- Knowledge text allows headings H1 to H3 only. Media belongs to an H2 section, never to the whole knowledge item.
