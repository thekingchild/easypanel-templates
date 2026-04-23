import { Output, randomPassword, Services } from "~templates-utils";
import { Input } from "./meta";

export function generate(input: Input): Output {
  const services: Services = [];

  const apiServerKey = input.apiServerKey || randomPassword();

  // ── Startup command ────────────────────────────────────────────────────────
  // Runs as root so it can fix /opt/data ownership before dropping into hermes.
  // This resolves the PermissionError: [Errno 13] Permission denied: '/opt/data/.env'
  // introduced when the upstream image changed its default user.
  //
  // Steps:
  //   1. mkdir -p /opt/data          — ensure the data dir exists on first boot
  //   2. chown -R root:root /opt/data — take ownership (safe: we are root)
  //   3. chmod -R 755 /opt/data      — make everything readable/executable
  //   4. chmod 644 /opt/data/.env    — .env must be readable but not world-writable
  //   5. exec hermes gateway run     — hand off to hermes (replaces shell process
  //                                    so Docker stop/restart signals work correctly)
  const permissionFixCommand = [
    `mkdir -p /opt/data`,
    `chown -R root:root /opt/data`,
    `chmod -R 755 /opt/data`,
    `[ -f /opt/data/.env ] && chmod 644 /opt/data/.env || true`,
    `exec hermes gateway run`,
  ].join(" && ");

  // Build domains array — only populated if API server or MCPorter OAuth is enabled
  const domains = [];

  if (input.apiServerEnabled) {
    domains.push({
      host: "$(EASYPANEL_DOMAIN)",
      port: 8642,
      https: true,
      path: "/",
    });
  }

  if (input.mcporterOauthEnabled && input.mcporterCallbackHost) {
    domains.push({
      host: input.mcporterCallbackHost,
      port: 3000,
      https: true,
      path: "/",
    });
  }

  services.push({
    type: "app",
    data: {
      serviceName: input.appServiceName,
      source: {
        type: "image",
        image: input.appServiceImage,
      },
      deploy: {
        // Run as root so the permission-fix step can chown /opt/data
        command: `/bin/sh -c "${permissionFixCommand}"`,
      },
      env: [
        // ── Required runtime paths ─────────────────────────────────────────
        `PATH=/opt/hermes/.venv/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,
        `HERMES_HOME=/opt/data`,

        // ── API server (OpenAI-compatible endpoint on port 8642) ───────────
        ...(input.apiServerEnabled
          ? [
              `API_SERVER_ENABLED=true`,
              `API_SERVER_HOST=0.0.0.0`,
              `API_SERVER_PORT=8642`,
              `API_SERVER_KEY=${apiServerKey}`,
            ]
          : []),

        // ── MCPorter OAuth callback ────────────────────────────────────────
        ...(input.mcporterOauthEnabled && input.mcporterCallbackHost
          ? [`MCPORTER_OAUTH_REDIRECT_HOST=${input.mcporterCallbackHost}`]
          : []),

        // ── AI provider keys ───────────────────────────────────────────────
        ...(input.anthropicApiKey
          ? [`ANTHROPIC_API_KEY=${input.anthropicApiKey}`]
          : []),
        ...(input.openaiApiKey
          ? [
              `OPENAI_API_KEY=${input.openaiApiKey}`,
              `OPENAI_BASE_URL=${input.openaiBaseUrl || "https://api.openai.com/v1"}`,
            ]
          : []),
        ...(input.openrouterApiKey
          ? [`OPENROUTER_API_KEY=${input.openrouterApiKey}`]
          : []),

        // ── Model provider selection ───────────────────────────────────────
        ...(input.modelProvider
          ? [`HERMES_MODEL_PROVIDER=${input.modelProvider}`]
          : []),

        // ── Messaging platform tokens ──────────────────────────────────────
        ...(input.telegramBotToken
          ? [`TELEGRAM_BOT_TOKEN=${input.telegramBotToken}`]
          : []),
        ...(input.discordBotToken
          ? [`DISCORD_BOT_TOKEN=${input.discordBotToken}`]
          : []),
      ].join("\n"),

      // Only attach domains if there's something to expose
      ...(domains.length > 0 ? { domains } : {}),

      mounts: [
        {
          type: "volume",
          name: "data",
          mountPath: "/opt/data",
        },
      ],
    },
  });

  return { services };
}
