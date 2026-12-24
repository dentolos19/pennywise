# Design System

## Framework

- The UI uses MUI (`@mui/material`) with `@mui/icons-material` for icons and `@mui/x-date-pickers` with Day.js for dates.
- [`src/components/app-provider.tsx`](src/components/app-provider.tsx) wraps the app in an Emotion cache that puts MUI's styles in the `mui` CSS layer, the theme provider, `CssBaseline`, and the date picker localization provider.
- Chat responses render Markdown with `react-markdown` inside Tailwind Typography `prose prose-invert` classes, and never load images.

## Styling

- Use MUI components for structure and controls, and Tailwind CSS utility classes through `className` for layout, spacing, sizing, and text size.
- [`src/styles.css`](src/styles.css) orders the CSS layers so that Tailwind utilities override MUI's styles, and imports the Typography plugin. Write arbitrary grid values with underscores, such as `grid-rows-[auto_1fr]`.
- Combine conditional classes with `cn` from [`src/lib/utils.ts`](src/lib/utils.ts).

## Tokens

- [`src/theme.ts`](src/theme.ts) defines a dark MUI palette from the logo: navy ink for backgrounds, slate for lines and secondary text, and light blue for actions. Text on filled controls meets WCAG AA, and controls are at least 44 pixels. Use its palette tokens instead of colors from `@mui/material/colors`.
- The theme writes its colors as CSS variables, and [`src/styles.css`](src/styles.css) turns them into utilities: `ground`, `surface`, `track`, `divider`, `primary`, `muted`, `coin`, `success`, and `error`, such as `bg-surface` and `text-muted`. Change a color in the theme only.
- Gold (`coin`) only marks points. Green and red only mark correct, incorrect, and over budget, always with an icon or words. Blue marks actions, the current page, and bars.
- Typography uses Roboto, bundled from `@fontsource-variable/roboto`. Page titles are `text-3xl font-bold`, and the one figure a page is about is `text-5xl font-extrabold`.
- Cards and panels are `rounded-2xl border border-divider bg-surface`, without shadows. Controls use the theme's 10 pixel radius.

## Layout

- The public landing page lives in `src/routes/(public)/`, and signed-in pages live in `src/routes/(platform)/` inside [`src/components/app-shell.tsx`](src/components/app-shell.tsx).
- From the `md` breakpoint, the shell has a sidebar with the pages, the user's points, and the profile. On phones, it has a header with the points and the profile, and a navigation bar at the bottom.
- Wrap a page in `Page` and start it with `PageHeader`, both from [`src/components/ui/page.tsx`](src/components/ui/page.tsx). Forms and feeds narrow it with a class such as `max-w-2xl`. The header's action is a button beside the title, or on phones a floating button.
- The learn page features one lesson, the next to take, above the others. On phones, shop items are rows with a small photo, and the budget shows its top three categories, so lists stay short.
- Content that grows after an action, such as a question's explanation, starts at the top of the page and grows downward, so what was tapped stays in place.
- Every page ends with a slim notice that the app is a concept, not for use in real situations. [`src/components/concept-notice.tsx`](src/components/concept-notice.tsx) stays fixed at the bottom of the screen, so anything pinned there or sized to the screen subtracts `--bottom-height`, which also covers the navigation bar.

## Components

- Put shared views, such as the login and message views, in `src/components/views/`. The router's loading, error, and not found states are in `src/components/`.
- Put React contexts in `src/components/contexts/`. Show the result of an action with the toast context, which appears at the top, clear of the navigation. Show a problem with one field or form beside it instead.
- Build forms with [`src/components/ui/form.tsx`](src/components/ui/form.tsx), which passes the pending state to the submit button's `loading` prop and keeps the fields when saving fails. Give every field a `label`.
- Load a page's data with `useLoad` from [`src/lib/use-load.ts`](src/lib/use-load.ts), which handles loading, failure, retrying, and ended sessions.
- Format money and points with [`src/lib/money.ts`](src/lib/money.ts), show points with [`src/components/ui/points.tsx`](src/components/ui/points.tsx), take amounts with [`src/components/ui/money-field.tsx`](src/components/ui/money-field.tsx), and give numbers `tabular-nums`.
- Ask before deleting or spending points with [`src/components/ui/confirm-dialog.tsx`](src/components/ui/confirm-dialog.tsx).
- Put route-only components in a `-components/` folder next to the route. Link with the router-aware components in [`src/components/ui/links.tsx`](src/components/ui/links.tsx).
- Lists show `Skeleton` items while loading, [`src/components/ui/empty.tsx`](src/components/ui/empty.tsx) with what to do when empty, and the message view with `onRetry` when loading fails.
- Give every page one `h1` and a title with `pageHead`, and every icon button an `aria-label`.
- Static images live in `public/assets/`. Save photos as JPEG at most 960 pixels wide. The raccoon stands for the app in empty and error states and in the assistant.

## Wording

- Use Title Case for headings, buttons, and labels, and full sentences with periods for messages.
- Name actions the same everywhere: `Sign In`, `Sign Up`, `Sign Out`, `Save Changes`, `Add Expense`, `Create Post`, `Redeem`, `Delete`, `Cancel`, and `Try Again`.
