# Product Specifications

## Purpose

Pennywise improves financial literacy among teenagers, covering topics such as saving, loans, and debt management. It was built for the Code Overflow 2024 hackathon and won the Committee Choice Award.

## Users

- Teenagers learning to manage money.

## Core Features

- **Landing Page**: Visitors can try one question from the first lesson before signing up. Someone already signed in gets links into the app instead.
- **Accounts**: Users sign up and sign in with email and password. Sessions last seven days.
- **Lessons**: The learn page lists quiz lessons, with the next one to take first. Choices appear in a new order each attempt, and after each question the learner sees the correct answer and why it is correct. Answering every question correctly marks the lesson as passed and awards its points once a day. The server checks the answers. See [0007](docs/decisions/0007-daily-lesson-awards.md).
- **Resources**: The learn page also links to external articles.
- **Shop**: Users redeem points for rewards. Each item shows how many points are missing, and redeeming asks for confirmation.
- **Community**: Users publish text posts, and can edit or delete their own. A post can also carry an image address, which the form does not offer. The feed shows the latest 100 posts.
- **Assistance**: Signed-in users chat with an AI assistant that explains money topics without giving personal financial advice. Conversations are not stored.
- **Budgeting**: Users record expenses with an amount and a category, and optionally a name, date, quantity, and description. They set a monthly budget and see what is left of it, how much that leaves for each day, and this month's spending by category.
- **Profile**: Users change their name and description in settings. Every page shows their current points.

## Scope

- Users can only read and change their own expenses, and only change their own posts.
- Lessons, resources, and shop items are static data in [`src/lib/data/`](src/lib/data/), not managed in the app.
- Shop redemptions deduct points only. There is no fulfillment of the rewards.
- Email addresses cannot be changed after sign-up.
