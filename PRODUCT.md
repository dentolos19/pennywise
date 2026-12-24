# Product Specifications

## Purpose

Pennywise is a financial community and resource app that increases awareness and improves financial literacy among teenagers, covering topics such as debt management, loans, and saving. It was built for the Code Overflow 2024 hackathon and won the Committee Choice Award.

## Users

- Teenagers learning to manage money.

## Core Features

- **Landing Page**: Visitors can try one question from the first lesson before signing up. Someone already signed in gets links into the app instead.
- **Accounts**: Users sign up and sign in with email and password through Better Auth. Sessions last seven days. See [`src/lib/auth.server.ts`](src/lib/auth.server.ts).
- **Lessons**: The learn page lists quiz lessons from [`src/lib/data/lessons.json`](src/lib/data/lessons.json), with the next one to take first. Choices appear in a new order each attempt, and after each question the learner sees the correct answer and why it is correct. Answering every question correctly awards the lesson's points once a day, which the server validates in [`src/lib/rewards.server.ts`](src/lib/rewards.server.ts), and marks the lesson as passed. See [0007](docs/decisions/0007-daily-lesson-awards.md).
- **Resources**: The learn page also links to external articles from [`src/lib/data/resources.json`](src/lib/data/resources.json).
- **Shop**: Users redeem points for rewards listed in [`src/lib/data/shop.json`](src/lib/data/shop.json). Each item shows how many points are missing, and redeeming asks for confirmation. Redemption fails when the user has too few points.
- **Community**: Users publish text posts, and can edit or delete their own. A post can also carry an image address, which the form does not offer. The feed shows the latest 100 posts.
- **Assistance**: Signed-in users chat with an AI assistant that streams responses from an OpenRouter model. Its instructions in [`src/lib/chat.server.ts`](src/lib/chat.server.ts) keep it to explaining money topics, without personal financial advice. Conversations are not stored.
- **Budgeting**: Users record expenses with an amount and a category, and optionally a name, date, quantity, and description. They set a monthly budget and see what is left of it, how much that leaves for each day, and this month's spending by category. An expense stores its category as a tag. See [`src/lib/categories.ts`](src/lib/categories.ts).
- **Profile**: Users see their name and description, change them in settings, and sign out. Every page shows their current points.

## Scope

- Users can only read and change their own expenses, and only change their own posts.
- Lessons, resources, and shop items are static data in the repository, not managed in the app.
- Shop redemptions deduct points only. There is no fulfillment of the rewards.
- Email addresses cannot be changed after sign-up.
