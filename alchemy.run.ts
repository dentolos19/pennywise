import { existsSync } from "node:fs";

import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Infisical from "@alchemy.run/infisical";
import * as Alchemy from "alchemy";
import * as Secrets from "alchemy/Secrets";
import { Stack } from "alchemy/Stack";
import { passphraseEncryption } from "alchemy/State/PassphraseEncryption";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

const workerName = "pennywise";
const productionStage = "production";
const infisicalProject = "pennywise";
const domain = "pennywise.dennise.me";
const title = "Pennywise";

/**
 * Derives every resource name from `workerName`: the app Worker is `pennywise-app` and the database `pennywise`. Every
 * stage other than production appends its own name, so `pennywise-app` becomes `pennywise-app-staging`. Names only
 * allow lowercase letters, digits, and hyphens, so `dev_dennise` becomes `dev-dennise`.
 */
const names = Effect.gen(function* () {
  const { stage } = yield* Stack;
  const suffix = stage === productionStage ? "" : `-${stage.toLowerCase().replace(/[^a-z0-9-]+/g, "-")}`;
  return (resource?: string) => `${workerName}${resource ? `-${resource}` : ""}${suffix}`;
});

const secret = (key: string) => Config.Redacted(key);

/** Only production is protected, so a test stage can still be destroyed. */
const protectProduction = Effect.gen(function* () {
  const { stage } = yield* Stack;
  return stage === productionStage;
});

export const Database = Effect.gen(function* () {
  const name = yield* names;
  return yield* Cloudflare.D1.Database("Database", { name: name(), migrations: "./migrations" }).pipe(
    Alchemy.RemovalPolicy.protect(protectProduction),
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
      name: name("app"),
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
    // The app's secrets come from Infisical: `prod` for production and `dev` for every other stage. Other stages
    // use a local `.env` instead when one exists, so someone without Infisical access can still run the app;
    // production never reads it. The shell comes first, so it only fills in what the source lacks, such as the
    // deployment credentials.
    secrets: ({ stage }) =>
      stage !== productionStage && existsSync(".env")
        ? [Secrets.ProcessEnv(), Secrets.DotEnv()]
        : [
            Secrets.ProcessEnv(),
            Infisical.Secrets({
              project: infisicalProject,
              environment: stage === productionStage ? "prod" : "dev",
            }),
          ],
    // `alchemy dev` keeps its state on this machine; deployed stages share one store in Cloudflare, a Durable
    // Object Worker named after the app, with secrets in state encrypted by `ALCHEMY_PASSWORD`.
    state:
      process.env.ALCHEMY_DEV === "true"
        ? Alchemy.localState()
        : Cloudflare.state({ workerName: `${workerName}-state` }).pipe(
            Layer.provide(Layer.orDie(passphraseEncryption({ passphrase: Config.Redacted("ALCHEMY_PASSWORD") }))),
          ),
  },
  Effect.gen(function* () {
    // A Worker can hold Durable Object data, so production refuses a plan that would replace or delete it.
    const app = yield* App.pipe(Alchemy.RemovalPolicy.protect(protectProduction));
    // The cache namespace of the Vinext app this one replaced. Production protected it, and Alchemy refuses a plan that
    // removes a protected resource, so it stays declared without protection for one deployment. After that deployment,
    // delete this line and the next one removes the namespace. See decision 0006.
    yield* Cloudflare.KV.Namespace("AppIsrCache");
    return { url: app.url };
  }),
);
