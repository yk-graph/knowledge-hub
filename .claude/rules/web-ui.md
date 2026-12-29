---
paths:
  - '**/*.tsx'
  - '**/*.css'
---

- Build with Tailwind CSS, shadcn/ui, and Lucide icons. Check for an existing shadcn/ui component before writing one.
- The base color is Tailwind's `amber-700`. Use semantic tokens (`bg-primary`), not palette classes (`bg-amber-700`), in components.
- Colors, radius, and the font are defined in `apps/web/src/app/globals.css` and match the Foundations page in Figma. The design is light only, so do not add dark colors. Keep the `dark` variant in that file: without it, `dark:` classes in shadcn/ui components follow the phone's dark mode.
- Add a component with `pnpm dlx shadcn@latest add <name>` in `apps/web`, together with the first screen that uses it. Then match its sizes, colors, and states to Figma, move new dependencies to the catalog, and remove the variants and `dark:` classes the design does not have.
- Buttons under input fields use the default size (48 px). All other buttons use `lg` (40 px), apart from icon buttons and the small ones inside knowledge (`sm`).
- Anything that can be pressed has a touch area at least 48 px high. Text in inputs is at least 16 px, because iPhones zoom in on smaller text.
- Do not use `export const instant`. Wrap what waits for data in `<Suspense>` with a skeleton from `components/shared/skeletons.tsx`, and set `loading` on the pressed `Button` while an action is pending. Forms in a dialog use `PageDialog`, which stays open meanwhile ([ADR 0012](../../docs/adr/0012-loading-states.md)).
- Employee screens are designed for a phone browser first. Size full-height layouts to the visible area without the address bar (`dvh`), not `vh`.
- Manager and owner screens must work on phone, tablet, and laptop.
- The UI is in English. Keep UI text easy to extract, because more languages come in phase 2: no sentences assembled from fragments.
- Knowledge has only two heading levels: H1 for the title and H2 for a section. Media belongs to an H2 section, never to the whole knowledge item.
