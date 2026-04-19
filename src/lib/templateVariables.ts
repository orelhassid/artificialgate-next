import type { PromptVariable } from "@/types";

export const EMPTY_VARIABLE_PLACEHOLDER = "(not provided by user)";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function substituteTemplateVariables(
  basePrompt: string,
  variables: PromptVariable[],
  variableValues: Record<string, string | string[]>,
): { prompt: string; hadEmptyVariables: boolean } {
  let prompt = basePrompt;
  let hadEmptyVariables = false;

  for (const v of variables) {
    const val = variableValues[v.id];
    let strVal: string;

    if (val === undefined || val === "") {
      strVal = EMPTY_VARIABLE_PLACEHOLDER;
      hadEmptyVariables = true;
    } else if (Array.isArray(val)) {
      if (val.length === 0) {
        strVal = EMPTY_VARIABLE_PLACEHOLDER;
        hadEmptyVariables = true;
      } else {
        strVal = val.join(", ");
      }
    } else {
      strVal = val;
    }

    prompt = prompt.replace(
      new RegExp(`\\{\\{${escapeRegExp(v.id)}\\}\\}`, "g"),
      strVal,
    );
  }

  return { prompt, hadEmptyVariables };
}
