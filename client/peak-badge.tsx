import type { PluginHostProps } from "@getpaseo/plugin/client";
import { useComposer, useSettings } from "@getpaseo/plugin/client";
import { Modal } from "@getpaseo/plugin/client/ui";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { isDeepSeekModel, minutesUntil, peakEnd } from "../shared/pricing";
import { peakPreferences } from "../shared/settings";
import { useNow } from "./now";
import { PeakFacts } from "./peak-facts";

/**
 * Price chip in the draft and New workspace composers, where no agent pill exists yet.
 * Agent composers show the pill above the composer instead.
 */
export function PeakBadge({ theme }: PluginHostProps) {
	const composer = useComposer();
	const settings = useSettings(peakPreferences);
	const mode = settings.status === "ready" ? settings.values.show : "peak";
	const modelId = composer.agent.model;
	const deepSeek = isDeepSeekModel(composer.agent.provider, modelId);
	const now = useNow();
	const [open, setOpen] = useState(false);

	const peakUntil = peakEnd(now);
	const styles = useMemo(() => {
		const tone = peakUntil ? theme.colors.statusDanger : theme.colors.statusSuccess;
		return {
			chip: {
				flexDirection: "row" as const,
				alignItems: "center" as const,
				gap: 6,
				paddingHorizontal: 8,
				paddingVertical: 3,
				borderRadius: 999,
				borderWidth: 1,
				borderColor: tone,
			},
			dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: tone },
			chipText: { color: tone, fontSize: 12, fontWeight: "600" as const },
		};
	}, [theme, peakUntil]);

	if (composer.context === "agent" || !deepSeek || mode === "off") return null;
	if (!peakUntil && mode === "peak") return null;

	const label = peakUntil
		? `peak ×2 · ${minutesUntil(peakUntil, now)} min`
		: "off-peak ½";

	return (
		<>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={`DeepSeek pricing: ${label}. Open details.`}
				onPress={() => setOpen(true)}
				style={styles.chip}
			>
				<View style={styles.dot} />
				<Text style={styles.chipText}>{label}</Text>
			</Pressable>

			<Modal title="DeepSeek pricing" open={open} onOpenChange={setOpen}>
				<Modal.Content>
					<PeakFacts theme={theme} modelId={modelId} now={now} />
				</Modal.Content>
			</Modal>
		</>
	);
}
