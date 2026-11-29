import type { PluginHostProps } from "@getpaseo/plugin/client";
import { ExternalLink } from "@getpaseo/plugin/client/ui";
import { useMemo } from "react";
import { Text, View } from "react-native";
import {
	PRICING_URL,
	minutesUntil,
	nextPeakStart,
	peakEnd,
	ratesFor,
	utcClock,
} from "../shared/pricing";

/** Peak or off-peak state at `now`, its end, and the rate card of `modelId`. */
export function PeakFacts({
	theme,
	modelId,
	now,
}: {
	theme: PluginHostProps["theme"];
	modelId: string | null;
	now: Date;
}) {
	const peakUntil = peakEnd(now);
	const nextStart = peakUntil ? null : nextPeakStart(now);
	const rates = ratesFor(modelId);
	const styles = useMemo(
		() => ({
			title: { color: theme.colors.foreground, fontSize: 16, fontWeight: "600" as const },
			body: { color: theme.colors.foreground, fontSize: 14 },
			muted: { color: theme.colors.foregroundMuted, fontSize: 13 },
			row: { flexDirection: "row" as const, justifyContent: "space-between" as const, gap: 12 },
			rateHead: {
				color: theme.colors.foregroundMuted,
				fontSize: 12,
				textTransform: "uppercase" as const,
			},
		}),
		[theme],
	);

	const detail = peakUntil
		? `DeepSeek bills double until ${utcClock(peakUntil)} UTC (${minutesUntil(peakUntil, now)} min).`
		: nextStart
			? `DeepSeek bills half right now. Peak starts ${utcClock(nextStart)} UTC.`
			: "DeepSeek bills half right now.";

	return (
		<>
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
				Weekends and Chinese public holidays are off-peak all day. This plugin only reports prices:
				Paseo plugins cannot hold back a send.
			</Text>

			<ExternalLink href={PRICING_URL}>DeepSeek pricing page</ExternalLink>
		</>
	);
}
