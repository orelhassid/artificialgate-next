import { createStore } from "zustand/vanilla";
import { useStore } from "zustand";

export type PromptBuilderApi = Record<string, unknown>;

export const promptBuilderApiStore = createStore<PromptBuilderApi>(() => ({}));

export function usePromptBuilder(): PromptBuilderApi {
  return useStore(promptBuilderApiStore);
}
