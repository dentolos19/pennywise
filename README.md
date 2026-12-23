<img alt="Pennywise" src="banner.png">

---

Pennywise is a financial community and resource app that helps teenagers build money skills, from saving to managing debt and loans. It was built for the Code Overflow 2024 hackathon, where it won the Committee Choice Award.

Users learn through short quizzes, earn points to redeem in a rewards shop, share posts with the community, ask an AI assistant for help, and track their spending against a monthly budget.

## Features

- **Lessons**: Quiz lessons that award points when every answer is correct.
- **Resources**: Curated external articles on personal finance.
- **Shop**: Rewards that users redeem with their points.
- **Community**: Posts with text and optional media that users can edit or delete.
- **Assistance**: An AI assistant that streams answers from an OpenRouter model.
- **Budgeting**: An expense tracker with a monthly budget and this month's spending.

## Tech Stack

- [TanStack Start](https://tanstack.com/start) for routing, server rendering, and server functions.
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) and [D1](https://developers.cloudflare.com/d1/) for hosting and the database.
- [Alchemy](https://alchemy.run) for declaring and deploying the Cloudflare resources.
- [Infisical](https://infisical.com) for application secrets.
- [React](https://react.dev) for the user interface.
- [MUI](https://mui.com/material-ui/) and [Tailwind CSS](https://tailwindcss.com) for components and styling.
- [Drizzle ORM](https://orm.drizzle.team) for the database schema, queries, and migrations.
- [Better Auth](https://better-auth.com) for email and password accounts.
- [AI SDK](https://ai-sdk.dev) and [OpenRouter](https://openrouter.ai) for the AI assistant.
- [Bun](https://bun.sh) for dependencies, linting, formatting, type checking, and tests.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.5 or newer
- [Node.js](https://nodejs.org) 22.23 or newer
- [Just](https://just.systems)

### Setup

1. Run `just setup` to install packages.

   ```sh
   just setup
   ```

2. Connect Alchemy to the `pennywise` project in Infisical. Without Infisical access, copy `.env.template` to `.env` and fill in your own or the owner's secrets.

   ```sh
   bunx alchemy profile edit --add Infisical
   ```

3. Run `just start` and open http://localhost:3000. The app runs against a local D1 database.

   ```sh
   just start
   ```

## Documentation

- [Agent Instructions](AGENTS.md)
- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)

## License

Licensed under the [MIT License](LICENSE).
