import { tool } from "ai";
import { z } from "zod/mini";

export const dateTime = tool({
  description: "Gets the current time and date.",
  inputSchema: z.object({}),
  execute: async () => {
    return new Date().toISOString();
  },
});
