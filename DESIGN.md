# Design System

## Framework

- The UI uses MUI (`@mui/material`) with `@mui/icons-material` for icons and `@mui/x-date-pickers` with Day.js for dates.
- [`src/components/app-provider.tsx`](src/components/app-provider.tsx) wraps the app in an Emotion cache that puts MUI's styles in the `mui` CSS layer, the theme provider, `CssBaseline`, and the date picker localization provider.
- Chat responses render Markdown with `react-markdown` inside Tailwind Typography `prose prose-invert` classes.

## Styling

- Use MUI components for structure and controls, and Tailwind CSS utility classes through `className` for layout, spacing, sizing, and text size.
- [`src/styles.css`](src/styles.css) imports the Tailwind theme, preflight, and utility layers with the Typography plugin.
- Combine conditional classes with `cn` from [`src/lib/utils.ts`](src/lib/utils.ts).

## Tokens

- [`src/theme.ts`](src/theme.ts) defines a dark MUI palette with default MUI colors and radius.
- Typography uses Roboto at weights 300, 400, 500, and 700, bundled from `@fontsource-variable/roboto`.
- No custom Tailwind theme tokens are defined.

## Layout

- The public landing page lives in `src/routes/(public)/`, and signed-in pages live in `src/routes/(platform)/` inside [`src/components/app-shell.tsx`](src/components/app-shell.tsx).
- The shell has a top app bar with the user's points, a permanent 200 pixel navigation drawer from the `sm` breakpoint, and a temporary drawer opened from a menu button on small screens.
- Content columns are centered with responsive widths, such as `mx-auto w-[90%] md:w-[60%] lg:w-[40%]`, and creation actions use a fixed `Fab` in the bottom right corner.

## Components

- Put shared views, such as the login and message views, in `src/components/views/`. The router's loading, error, and not found states are in `src/components/`.
- Put React contexts in `src/components/contexts/`. Show feedback with the toast context, which renders an MUI `Snackbar` with an `Alert`.
- Build forms with [`src/components/ui/form.tsx`](src/components/ui/form.tsx), which passes the pending state to the submit button's `loading` prop and keeps the fields when saving fails.
- Put route-only components in a `-components/` folder next to the route. Link with the router-aware components in [`src/components/ui/links.tsx`](src/components/ui/links.tsx).
- Static images live in `public/assets/`.
