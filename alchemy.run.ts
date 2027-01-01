import { existsSync } from "node:fs";

import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Infisical from "@alchemy.run/infisical";
import * as Alchemy from "alchemy";
import * as Secrets from "alchemy/Secrets";
import { Stack } from "alchemy/Stack";
import { passphraseEncryption } from "alchemy/State/PassphraseEncryption";
import * as Config from "effect/Config";
import * as ConfigProvider from "effect/ConfigProvider";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

const workerName = "pennywise";
const productionStage = "production";
const infisicalProject = "pennywise";
const domain = "pennywise.dennise.me";
const title = "Pennywise";

/**
 * Derives every resource name from `workerName`: the app Worker and the database are `pennywise`. Every other stage
 * appends its own name, so `pennywise` becomes `pennywise-staging`. Names only allow lowercase letters, digits, and
 * hyphens, so `dev_dennise` becomes `dev-dennise`.
 */
const names = Effect.gen(function* () {
  const { stage } = yield* Stack;
  const suffix = stage === productionStage ? "" : `-${stage.toLowerCase().replace(/[^a-z0-9-]+/g, "-")}`;
  return (resource?: string) => `${workerName}${resource ? `-${resource}` : ""}${suffix}`;
});

const secret = (key: string) => Config.Redacted(key);

/** Only production is protected, so a test stage can still be destroyed. */
const protectProduction = Alchemy.RemovalPolicy.protect(Effect.map(Stack, ({ stage }) => stage === productionStage));

export const Database = Effect.gen(function* () {
  const name = yield* names;
  return yield* Cloudflare.D1.Database("Database", { name: name(), migrations: "./migrations" }).pipe(
    protectProduction,
  );
});

export const App = Cloudflare.Website.Vite(
  "App",
  Effect.gen(function* () {
    const { stage } = yield* Stack;
    const name = yield* names;
    const production = stage === productionStage;
    const development = process.env.ALCHEMY_DEV === "true";
    // Production keeps its custom domain and never resolves to `workers.dev`. Every other stage uses the URL the
    // Worker is served at, which is `workers.dev` when deployed and the local server under `alchemy dev`.
    const url = production ? `https://${domain}` : Cloudflare.Worker.URL;
    return {
      name: name(),
      main: "./src/server.ts",
      compatibility: { date: "2026-10-01", flags: ["nodejs_compat"] },
      // Production is served only on its custom domain; other stages use their workers.dev URL.
      domain: production ? domain : undefined,
      workersDev: !production,
      dev: { port: 3000 },
      observability: {
        enabled: true,
        logs: { enabled: true, invocationLogs: true },
        traces: { enabled: true },
        issues: { enabled: true },
      },
      env: {
        BETTER_AUTH_SECRET: secret("BETTER_AUTH_SECRET"),
        BETTER_AUTH_URL: url,
        OPENROUTER_API_KEY: secret("OPENROUTER_API_KEY"),
        OPENROUTER_MODEL: secret("OPENROUTER_MODEL"),
        // OpenRouter attributes requests to the app's URL and name, marking every stage other than production.
        OPENROUTER_REFERER: url,
        OPENROUTER_TITLE: production ? title : `${title} (${development ? "Development" : "Preview"})`,

        // Counts sign-in and sign-up attempts per client IP.
        AUTH_LIMIT: Cloudflare.RateLimit("AUTH_LIMIT", { namespaceId: 1501, simple: { limit: 10, period: 60 } }),
        // Caps each signed-in user's chat requests, since every one spends OpenRouter credits.
        CHAT_LIMIT: Cloudflare.RateLimit("CHAT_LIMIT", { namespaceId: 1500, simple: { limit: 10, period: 60 } }),
        // Caps each signed-in user's community post changes to prevent feed spam.
        POST_LIMIT: Cloudflare.RateLimit("POST_LIMIT", { namespaceId: 1502, simple: { limit: 10, period: 60 } }),
        DATABASE: yield* Database,
      },
    };
  }),
);

export type AppEnv = Cloudflare.InferEnv<typeof App>;

export default Alchemy.Stack(
  "Pennywise",
  {
    providers: Cloudflare.providers(),
    // The app's secrets come from Infisical: `prod` for production and `dev` for every other stage. Outside production,
    // a local `.env` overrides the values it lists, and replaces Infisical for someone without access to it. The shell
    // comes first, so it only fills in what the sources lack, such as the deployment credentials.
    secrets: ({ stage }) => {
      const infisical = Infisical.Secrets({
        project: infisicalProject,
        environment: stage === productionStage ? "prod" : "dev",
      });
      if (stage === productionStage || !existsSync(".env")) return [Secrets.ProcessEnv(), infisical];
      const optional = infisical.layer.pipe(
        Layer.catch((error) =>
          ConfigProvider.layerAdd(
            Effect.logWarning(`${error instanceof Error ? error.message : String(error)} Using only \`.env\`.`).pipe(
              Effect.as(ConfigProvider.fromEnv({ env: {} })),
            ),
          ),
        ),
      );
      return [Secrets.ProcessEnv(), optional, Secrets.DotEnv()];
    },
    // `alchemy dev` keeps its state on this machine; deployed stages use the store that every project
    // shares, which the Denizen repository provisions, with secrets in state encrypted by `ALCHEMY_PASSWORD`.
    state:
      process.env.ALCHEMY_DEV === "true"
        ? Alchemy.localState()
        : Cloudflare.state({ workerName: "denizen-state", domain: "state.dennise.me" }).pipe(
            Layer.provide(Layer.orDie(passphraseEncryption({ passphrase: Config.Redacted("ALCHEMY_PASSWORD") }))),
          ),
  },
  Effect.gen(function* () {
    // A Worker can hold Durable Object data, so production refuses a plan that would replace or delete it.
    const app = yield* App.pipe(protectProduction);
    return { url: app.url };
  }),
);
