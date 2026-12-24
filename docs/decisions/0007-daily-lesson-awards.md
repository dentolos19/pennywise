# 0007. Award Lesson Points Once a Day

- Status: Accepted
- Date: 2026-12-23

## Context

The server checked a lesson's answers but kept no record of who had passed it, so sending the same correct request again added the points again, without limit. One account could reach any reward in seconds. The app also could not show which lessons a user had passed.

## Decision

Record each award in an `awards` table whose primary key is the user, the lesson, and the date, so a lesson awards its points once a day. [`completeLesson`](../../src/lib/rewards.server.ts) adds the points and records the award in one D1 batch, so repeated or simultaneous requests award once. The day starts at midnight in Singapore.

### Alternatives Considered

- **Award each lesson once, ever.** All lessons together give 6,000 points, so the rewards that cost 7,000 and 9,000 points could never be reached.
- **Limit requests with a rate limit binding.** It slows farming down but does not stop it, and it cannot show progress.

## Consequences

- The next deployment applies the `lesson_awards` migration, which only adds a table.
- Lessons passed before this change are not marked as passed, and existing balances stay as they are.
- The correct answers are still in the page, which needs them to mark each question, so points show practice, not skill. That is enough for rewards that are never delivered.
