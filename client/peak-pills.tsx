import type {
	PluginButtonBehavior,
	PluginButtonContentProps,
	PluginButtonIconProps,
	PluginButtonRegistration,
	PluginClientContext,
} from "@getpaseo/plugin/client";
import { settingsRpc } from "@getpaseo/plugin";
import { View } from "react-native";
import { isDeepSeekModel, minutesUntil, peakEnd } from "../shared/pricing";
import { peakPreferences, type ShowMode } from "../shared/settings";
import { useNow } from "./now";
import { PeakFacts } from "./peak-facts";

const TICK_MS = 30_000;

/** The subset of the agent snapshot a pill needs. */
interface PillAgent {
	id: string;
	workspaceId?: string | null;
	provider: string;
	model: string | null;
	background?: boolean;
}

interface Pill {
	registration: PluginButtonRegistration;
	workspaceId: string;
	model: string | null;
	label: string;
	visible: boolean;
}

function chipLabel(now: Date): string {
	const peakUntil = peakEnd(now);
	return peakUntil ? `peak ×2 · ${minutesUntil(peakUntil, now)} min` : "off-peak ½";
}

function chipVisible(mode: ShowMode, now: Date): boolean {
	if (mode === "off") return false;
	return mode === "always" || peakEnd(now) !== null;
}

/** Red dot at peak, green off-peak. */
function PriceDot({ theme }: PluginButtonIconProps) {
	const tone = peakEnd(new Date()) ? theme.colors.statusDanger : theme.colors.statusSuccess;
	return <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tone }} />;
}

function detailsFor(modelId: string | null) {
	return function PeakDetails({ theme }: PluginButtonContentProps) {
		const now = useNow();
		return <PeakFacts theme={theme} modelId={modelId} now={now} />;
	};
}

/**
 * A pill above the composer of every agent that runs DeepSeek. Composer items only reach the
 * composer's overflow sheet on a phone, so the pill carries the price state on every client.
 */
export function contributePeakPills(client: PluginClientContext): () => void {
	const pills = new Map<string, Pill>();
	const lifetime = new AbortController();
	let stopped = false;
	let mode: ShowMode = "peak";

	/** Update only what changed: the pill track re-renders on every store publish. */
	const present = (pill: Pill, now: Date, behavior?: PluginButtonBehavior) => {
		const label = chipLabel(now);
		const title = `DeepSeek pricing: ${label}`;
		const visible = chipVisible(mode, now);
		if (!behavior && label === pill.label && visible === pill.visible) return;
		pill.registration.update({ title, label, visible, ...(behavior ? { behavior } : {}) });
		pill.label = label;
		pill.visible = visible;
	};

	const remove = (agentId: string) => {
		pills.get(agentId)?.registration.remove();
		pills.delete(agentId);
	};

	const register = (agent: PillAgent) => {
		if (stopped) return;
		const workspaceId = agent.workspaceId;
		if (!isDeepSeekModel(agent.provider, agent.model) || !workspaceId || agent.background) {
			remove(agent.id);
			return;
		}

		const now = new Date();
		const current = pills.get(agent.id);
		if (current && current.workspaceId === workspaceId) {
			// Only a model change replaces the behavior; a new Content would close an open sheet.
			const behavior =
				current.model === agent.model
					? undefined
					: { kind: "popover" as const, Content: detailsFor(agent.model) };
			current.model = agent.model;
			present(current, now, behavior);
			return;
		}
		current?.registration.remove();

		const label = chipLabel(now);
		const title = `DeepSeek pricing: ${label}`;
		const visible = chipVisible(mode, now);
		pills.set(agent.id, {
			workspaceId,
			model: agent.model,
			label,
			visible,
			registration: client.addComposerPill({
				id: "peak",
				workspaceId,
				agentId: agent.id,
				button: {
					title,
					icon: PriceDot,
					label,
					visible,
					behavior: { kind: "popover", Content: detailsFor(agent.model) },
				},
			}),
		});
	};

	async function readMode(): Promise<ShowMode> {
		try {
			const result = await client.rpc(settingsRpc(peakPreferences.id).read, {});
			if (result.status !== "ready") return "peak";
			const parsed = peakPreferences.schema.safeParse(result.values);
			return parsed.success ? parsed.data.show : "peak";
		} catch {
			return "peak";
		}
	}

	const tick = async () => {
		mode = await readMode();
		if (stopped) return;
		const now = new Date();
		for (const pill of pills.values()) present(pill, now);
	};
	const timer = setInterval(() => void tick(), TICK_MS);

	void client.paseo.agents
		.list({ subscribe: {}, signal: lifetime.signal })
		.then(({ subscription }) => {
			subscription.subscribe({
				snapshot: ({ entries }) => {
					for (const pill of pills.values()) pill.registration.remove();
					pills.clear();
					for (const { agent } of entries) register(agent);
				},
				update: (message) => {
					if (message.type !== "agent_update") return;
					const update = message.payload;
					if (update.kind === "remove") remove(update.agentId);
					else register(update.agent);
				},
			});
			return undefined;
		})
		.catch((error: unknown) => {
			if (!stopped) console.error("DeepSeek peak: agent observation failed", error);
		});

	void tick();

	return () => {
		stopped = true;
		lifetime.abort();
		clearInterval(timer);
		for (const pill of pills.values()) pill.registration.remove();
		pills.clear();
	};
}
