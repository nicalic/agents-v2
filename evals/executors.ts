import { generateText, stepCountIs, tool, type ToolSet } from "ai";
import { openai } from "@ai-sdk/openai";
import z from "zod";

import type {
  EvalData,
  SingleTurnResult,
  MultiTurnEvalData,
  MultiTurnResult,
} from "./types.ts";
import { buildMessages } from "./utils.ts";

const DEFAULT_MODEL = "gpt-6-luna";

const TOOL_DEFINITIONS: any = {
  readFile: {
    description: "Read the contents of a file at a specified path.",
    parameters: z.object({
      path: z.string().describe("the path to the file that you want to read"),
    }),
  },
  writeFile: {
    description: "Write to a new file or an existing file at a specified path.",
    parameters: z.object({
      path: z.string().describe("the path to the file that you want to read"),
      content: z
        .string()
        .describe("the content you want to write to the file."),
    }),
  },
  listFiles: {
    description: "List all the files in a specified directory.",
    parameters: z.object({
      path: z
        .string()
        .describe("the directory in which you want to list the files"),
    }),
  },
  deleteFile: {
    description: "Delete a file at the specified path.",
    parameters: z.object({
      path: z.string().describe("the path to the file that you want to delete"),
    }),
  },
  runCommand: {
    description: "Execute a shell command and return its outputs.",
    parameters: z.object({
      path: z.string().describe("the shell command to execute"),
    }),
  },
};

export const singleTurnExecutor = async (data: EvalData) => {
  const messages = buildMessages(data);

  const tools: ToolSet = {};
  for (const toolName of data.tools) {
    const def = TOOL_DEFINITIONS[toolName];
    if (def) {
      tools[toolName] = tool({
        description: def.description,
        inputSchema: def.parameters,
      });
    }
  }

  const { toolCalls } = await generateText({
    model: openai(data.config?.model ?? DEFAULT_MODEL),
    messages,
    tools,
    stopWhen: stepCountIs(1),
    temperature: data.config?.temperature ?? undefined,
  });

  const calls = toolCalls.map((tc) => ({
    toolName: tc.toolName,
    args: "input" in tc ? tc.input : {},
  }));

  const toolNames = toolCalls.map((tc) => tc.toolName);

  return {
    toolCalls: calls,
    toolNames,
    selectedAny: toolNames.length > 0,
  };
};
