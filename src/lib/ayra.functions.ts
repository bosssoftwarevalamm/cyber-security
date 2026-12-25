import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { askAyra } from "./ayra.server";

const input = z.object({
  question: z.string().trim().min(1).max(500),
  history: z.array(z.object({ who: z.enum(["you", "ayra"]), text: z.string().max(1500) })).max(6),
  moduleId: z.string().max(40).optional(),
  pageId: z.string().max(80).optional(),
});

/** AYRA explains the findings the app shows. Open to anyone who can open the app. */
export const askAyraFn = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(({ data }) => askAyra(data.question, data.history, data.moduleId, data.pageId));
