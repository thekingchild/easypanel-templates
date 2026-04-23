import { AppSchema } from "~templates-utils";
import { Input } from "./meta";

export const schema: AppSchema<Input> = {
  type: "object",
  required: ["appServiceName", "appServiceImage"],
  properties: {
    // ── Service identity ───────────────────────────────────────────────────
    appServiceName: {
      type: "string",
      title: "Service Name",
      default: "hermes-agent",
    },
    appServiceImage: {
      type: "string",
      title: "Docker Image",
      default: "nousresearch/hermes-agent:latest",
    },

    // ── AI Provider Keys ───────────────────────────────────────────────────
    anthropicApiKey: {
      type: "string",
      title: "Anthropic API Key",
      description: "Required if using Anthropic (Claude) as your model provider.",
    },
    openaiApiKey: {
      type: "string",
      title: "OpenAI API Key",
      description: "Required if using OpenAI or an OpenAI-compatible endpoint.",
    },
    openaiBaseUrl: {
      type: "string",
      title: "OpenAI Base URL",
      default: "https://api.openai.com/v1",
      description: "Override for OpenRouter or other OpenAI-compatible endpoints.",
    },
    openrouterApiKey: {
      type: "string",
      title: "OpenRouter API Key",
      description: "Required if using OpenRouter as your model provider.",
    },
    modelProvider: {
      type: "string",
      title: "Model Provider",
      default: "anthropic",
      description: "One of: anthropic, openai, openrouter. Must match the API key you provided.",
      enum: ["anthropic", "openai", "openrouter"],
    },

    // ── Messaging Platforms ────────────────────────────────────────────────
    telegramBotToken: {
      type: "string",
      title: "Telegram Bot Token",
      description: "From @BotFather. Leave blank to skip Telegram gateway.",
    },
    discordBotToken: {
      type: "string",
      title: "Discord Bot Token",
      description: "From the Discord Developer Portal. Leave blank to skip Discord gateway.",
    },

    // ── API Server ─────────────────────────────────────────────────────────
    apiServerEnabled: {
      type: "boolean",
      title: "Enable API Server",
      default: false,
      description: "Expose an OpenAI-compatible API endpoint on port 8642.",
    },
    apiServerKey: {
      type: "string",
      title: "API Server Key",
      description: "Bearer token for the API server. Auto-generated if left blank.",
    },

    // ── MCPorter OAuth ─────────────────────────────────────────────────────
    mcporterOauthEnabled: {
      type: "boolean",
      title: "Enable MCPorter OAuth",
      default: false,
      description: "Temporarily expose port 3000 for MCPorter OAuth callback. Disable after completing OAuth.",
    },
    mcporterCallbackHost: {
      type: "string",
      title: "MCPorter Callback Host",
      description: "Public hostname Easypanel will route MCPorter OAuth callbacks to.",
    },
  },
};
