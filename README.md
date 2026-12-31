<img alt="Pennywise" src="docs/banner.png">

[![Website: pennywise.dennise.me](https://img.shields.io/badge/Website-pennywise.dennise.me-e8a93a?style=flat-square)](https://pennywise.dennise.me)

---

Pennywise helps teenagers build money skills, from saving to managing debt. It was built for the Code Overflow 2024 hackathon, where it won the Committee Choice Award.

> [!NOTE]
> This is a concept project and is not for use in real situations.

<img alt="The Pennywise home page with a budgeting game" src="docs/demo.png">

## Features

- **Lessons**: Take quizzes that award points.
- **Resources**: Read articles on personal finance.
- **Budgeting**: Track expenses against a monthly budget.
- **Shop**: Redeem points for rewards.
- **Community**: Share posts with other users.
- **Assistant**: Ask an AI assistant about money.

## Development

You need:

- [Bun](https://bun.sh) 1.5 or newer
- [Node.js](https://nodejs.org) 22.23 or newer
- [Just](https://just.systems)

```sh
just setup
just start
```

Then open http://localhost:3000.

Secrets come from Infisical or a `.env` file. Set them up first by following [Local Development](docs/guides/development.md).

## Documentation

- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
- [Agent Instructions](AGENTS.md)

## License

Licensed under the [MIT License](LICENSE).
