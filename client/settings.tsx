import type { PluginSurfaceProps } from "@getpaseo/plugin/client";
import { useSettings } from "@getpaseo/plugin/client";
import { ExternalLink, SettingsCard, SettingsSection, SettingsSelect } from "@getpaseo/plugin/client/ui";
import { useMemo } from "react";
import { Text } from "react-native";
import { PRICING_URL } from "../shared/pricing";
import { type ShowMode, peakPreferences } from "../shared/settings";

const OPTIONS: Array<{ label: string; value: ShowMode }> = [
	{ label: "Only while DeepSeek bills double", value: "peak" },
	{ label: "Always, red or green", value: "always" },
	{ label: "Off", value: "off" },
];

export function PeakSettings({ theme, layout }: PluginSurfaceProps) {
	const settings = useSettings(peakPreferences);
	const mode: ShowMode = settings.status === "ready" ? settings.values.show : "peak";
	const styles = useMemo(
		() => ({
			body: { color: theme.colors.foregroundMuted, fontSize: 13, lineHeight: 19 },
			hint: {
				color: settings.saveError ? theme.colors.statusDanger : theme.colors.foregroundMuted,
				fontSize: 13,
			},
		}),
		[theme, settings.saveError],
	);

	return (
		<>
			<SettingsSection title="Composer chip">
				<SettingsCard>
					<SettingsSelect
						label="Show the price chip"
						hint="The chip sits next to the model picker and shows the current DeepSeek rate window."
						value={mode}
						options={OPTIONS}
						disabled={settings.status !== "ready" || settings.saving}
						onValueChange={(next) => {
							if (settings.status !== "ready") return;
							void settings.save({ ...settings.values, show: next }, settings.revision);
						}}
					/>
				</SettingsCard>
				{settings.saveError ? <Text style={styles.hint}>{settings.saveError}</Text> : null}
			</SettingsSection>

			<SettingsSection title="What this does" info="DeepSeek peak and off-peak rates">
				<Text style={styles.body}>
					DeepSeek charges double from 01:00 to 04:00 and 06:00 to 10:00 UTC, Monday to Friday. Weekends and
					Chinese public holidays are off-peak all day, at half price.
				</Text>
				<Text style={styles.body}>
					The chip only reports that state for the model the agent runs. Paseo plugins cannot hold back a send,
					so there is no confirmation here; the Pi extension on this machine asks before it sends a DeepSeek
					prompt inside a peak window. Nothing is sent to DeepSeek by this plugin, and no key is read.
				</Text>
				<ExternalLink href={PRICING_URL}>DeepSeek pricing page</ExternalLink>
			</SettingsSection>
		</>
	);
}
