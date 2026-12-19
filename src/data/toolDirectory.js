import {PM_AI_TOOL_GROUPS, PM_AI_TOOL_RECOMMENDATIONS} from "./pmAiTools.js";
import {business, data, generative, agentic} from "./analystTools.js";

const groups = {
  "product-management": [...PM_AI_TOOL_GROUPS, ...PM_AI_TOOL_RECOMMENDATIONS],
  "business-analytics": business,
  "data-analytics": data,
  "gen-ai-agentic-ai": [...generative, ...agentic],
};

export function directoryFor(program) {
  const used = new Set();
  return groups[program].map(({label, items}) => ({
    label,
    tools: items.map(([name, domain, use]) => {
      const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      let id = base;
      for (let n = 2; used.has(id); n++) id = base + "-" + n;
      used.add(id);
      const logo = `/pm-tools/${domain.endsWith(".svg") ? domain : domain + ".png"}`;
      return {id, name, use, logo};
    }),
  }));
}
