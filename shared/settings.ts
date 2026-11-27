import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

/** When the composer chip is drawn. The chip never affects sending; Paseo has no submit gate. */
export const peakPreferences = defineSettings({
	id: "deepseek-peak",
	scope: "host",
	version: 1,
	schema: z.object({
		show: z.enum(["peak", "always", "off"]).default("peak"),
	}),
});

export type ShowMode = z.output<typeof peakPreferences.schema>["show"];
