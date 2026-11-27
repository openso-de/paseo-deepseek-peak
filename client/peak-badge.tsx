import type { PluginHostProps } from "@getpaseo/plugin/client";
import { useComposer, useSettings } from "@getpaseo/plugin/client";
import { ExternalLink, Modal } from "@getpaseo/plugin/client/ui";
import { useEffect, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
	PRICING_URL,
	isDeepSeekModel,
	minutesUntil,
	nextPeakStart,
	peakEnd,
	ratesFor,
	utcClock,
} from "../shared/pricing";
import { peakPreferences } from "../shared/settings";

const TICK_MS = 30_000;

/**
 * Price chip in the composer toolbar: red while DeepSeek bills double, green while it bills half.
 * DeepSeek models that are neither deepseek-flash nor deepseek-v4-pro still get the chip, only
 * without the rate table.
 */
export function PeakBadge({ theme }: PluginHostProps) {
	const composer = useComposer();
	const settings = useSettings(peakPreferences);
	const mode = settings.status === "ready" ? settings.values.show : "peak";
	const modelId = composer.agent.model;
	const deepSeek = isDeepSeekModel(composer.agent.provider, modelId);

	const [now, setNow] = useState(() => new Date());
	const [open, setOpen] = useState(false);

	useEffect(() => {
		const timer = setInterval(() => setNow(new Date()), TICK_MS);
		return () => clearInterval(timer);
	}, []);

	const peakUntil = peakEnd(now);
	const nextStart = peakUntil ? null : nextPeakStart(now);
	const rates = ratesFor(modelId);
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
			title: { color: theme.colors.foreground, fontSize: 16, fontWeight: "600" as const },
			body: { color: theme.colors.foreground, fontSize: 14 },
			muted: { color: theme.colors.foregroundMuted, fontSize: 13 },
			row: { flexDirection: "row" as const, justifyContent: "space-between" as const, gap: 12 },
			rateHead: { color: theme.colors.foregroundMuted, fontSize: 12, textTransform: "uppercase" as const },
		};
	}, [theme, peakUntil]);

	if (!deepSeek || mode === "off") return null;
	if (!peakUntil && mode === "peak") return null;

	const label = peakUntil
		? `peak ×2 · ${minutesUntil(peakUntil, now)} min`
		: "off-peak ½";
	const detail = peakUntil
		? `DeepSeek bills double until ${utcClock(peakUntil)} UTC (${minutesUntil(peakUntil, now)} min).`
		: nextStart
			? `DeepSeek bills half right now. Peak starts ${utcClock(nextStart)} UTC.`
			: "DeepSeek bills half right now.";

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
					<Text style={styles.title}>{peakUntil ? "Peak: double rates" : "Off-peak: half rates"}</Text>
					<Text style={styles.muted}>{detail}</Text>

					<View style={styles.row}>
						<Text style={styles.muted}>Model</Text>
						<Text style={styles.body}>{modelId ?? "unknown"}</Text>
					</View>

					<View style={styles.row}>
						<Text style={styles.muted}>Peak hours</Text>
						<Text style={styles.body}>01:00–04:00, 06:00–10:00 UTC, Mon–Fri</Text>
					</View>

					{rates ? (
						<View style={{ gap: 6 }}>
							<Text style={styles.rateHead}>USD per 1M tokens (input miss / output)</Text>
							<View style={styles.row}>
								<Text style={styles.body}>Off-peak</Text>
								<Text style={styles.body}>
									${rates.offPeak[0]} / ${rates.offPeak[1]}
								</Text>
							</View>
							<View style={styles.row}>
								<Text style={styles.body}>Peak</Text>
								<Text style={styles.body}>
									${rates.peak[0]} / ${rates.peak[1]}
								</Text>
							</View>
						</View>
					) : (
						<Text style={styles.muted}>No rate card for this model id; see the DeepSeek price page.</Text>
					)}

					<Text style={styles.muted}>
						Weekends and Chinese public holidays are off-peak all day. This chip only reports prices: Paseo
						plugins cannot hold back a send. The Pi extension on this machine asks before it sends a DeepSeek
						prompt inside a peak window.
					</Text>

					<ExternalLink href={PRICING_URL}>DeepSeek pricing page</ExternalLink>
				</Modal.Content>
			</Modal>
		</>
	);
}
