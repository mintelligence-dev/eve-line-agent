import { anthropic } from "@ai-sdk/anthropic";
import { defineAgent } from "eve";

export default defineAgent({
  // Anyone who adds the LINE Official Account can talk to this agent, and it
  // needs only the demo tools the line-sales extension mounts (see
  // agent/extensions/sales.ts). Turn off eve's optional default
  // tools (bash, file tools, web_fetch, web_search, agent) so a customer
  // cannot steer the model into running commands or browsing the web.
  defaultTools: false,
  // Calls Anthropic directly with ANTHROPIC_API_KEY (a Claude Console key)
  // instead of routing through Vercel AI Gateway.
  model: anthropic("claude-sonnet-5"),
});
