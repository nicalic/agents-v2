import { evaluate } from "@lmnr-ai/lmnr";
import { multiTurnWithMocks } from "./executors.ts";
import { llmJudge } from "./evaluators.ts";

import type {
  MultiTurnEvalData,
  MultiTurnResult,
  MultiTurnTarget,
} from "./types";

import dataset from "./data/agent-multiturn.json" with { type: "json" };

const executor = async (data: MultiTurnEvalData): Promise<MultiTurnResult> => {
  return multiTurnWithMocks(data);
};

evaluate({
  data: dataset as unknown as Array<{
    data: MultiTurnEvalData;
    target: MultiTurnTarget;
  }>,
  executor,
  evaluators: {
    outputQuality: async (output, target) => {
      if (!target) return 1;

      return llmJudge(output, target);
    },
  },
  config: {
    projectApiKey: process.env.LMNR_API_KEY,
  },
  groupName: "agent-multiturn",
});
