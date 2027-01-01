import { evaluate } from "@lmnr-ai/lmnr";
import { toolsAvoided, toolSelectionScore, toolsSelected } from "./evaluators";

import type { EvalData, EvalTarget } from "./types";
import dataset from "./data/shell-tools.json" with { type: "json" };
import { singleTurnExecutor } from "./executors";

const executor = async (data: EvalData) => {
  return singleTurnExecutor(data);
};

evaluate({
  data: dataset as any,
  executor,
  evaluators: {
    selectionScore: (output, target: any) => {
      return toolSelectionScore(output, target);
    },
    toolsSelected: (output, target: any) => {
      if (target?.category !== "golden") return 1;

      return toolsSelected(output, target);
    },
    toolsAvoided: (output, target: any) => {
      if (target?.category !== "negative") return 1;

      return toolsAvoided(output, target);
    },
  },
  groupName: "shell-tools-selection",
  config: {
    projectApiKey: process.env.LMNR_API_KEY,
  },
});
