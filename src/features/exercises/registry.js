import { choicePlugin } from "@/features/exercises/plugins/choice";
import { gapPlugin, fixPlugin, translatePlugin } from "@/features/exercises/plugins/input";
import { matchPlugin } from "@/features/exercises/plugins/match";
import { freePlugin } from "@/features/exercises/plugins/free";
import { essayPlugin } from "@/features/exercises/plugins/essay";

export const plugins = [choicePlugin, gapPlugin, fixPlugin, translatePlugin, matchPlugin, freePlugin, essayPlugin];

export const byKind = new Map(plugins.map((e) => [e.kind, e]));

export function getPlugin(e) {
  return byKind.get(e);
}
