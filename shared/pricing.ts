/**
 * DeepSeek peak pricing.
 *
 * DeepSeek bills double during 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday,
 * except on Chinese public holidays.
 * Source: https://api-docs.deepseek.com/quick_start/pricing/ (read 2026-11-27)
 */
export const PRICING_URL = "https://api-docs.deepseek.com/quick_start/pricing/";

// peak windows as UTC hours [from, to)
const PEAK_WINDOWS: Array<[number, number]> = [
	[1, 4],
	[6, 10],
];

// Chinese public holidays (Beijing dates), off-peak all day.
// Sources: 2026 国办发明电〔2025〕7号, 2027 国办发明电〔2026〕10号 (gov.cn).
// Add next year's ranges each November, when the State Council publishes them.
const HOLIDAYS: Record<number, string[]> = {
	2026: ["01-01..01-03", "02-15..02-23", "04-04..04-06", "05-01..05-05", "06-19..06-21", "09-25..09-27", "10-01..10-07"],
	2027: ["01-01..01-03", "02-05..02-13", "04-03..04-05", "05-01..05-05", "06-09", "09-15", "10-01..10-07"],
};

const holidayCache = new Map<number, Set<string>>();

function isHoliday(day: Date): boolean {
	const year = day.getUTCFullYear();
	const ranges = HOLIDAYS[year];
	if (!ranges) return false;

	let days = holidayCache.get(year);
	if (!days) {
		days = new Set<string>();
		for (const range of ranges) {
			const [from, to] = range.split("..");
			const start = Date.parse(`${year}-${from}T00:00:00Z`);
			const end = Date.parse(`${year}-${to ?? from}T00:00:00Z`);
			for (let t = start; t <= end; t += 86_400_000) {
				days.add(new Date(t).toISOString().slice(0, 10));
			}
		}
		holidayCache.set(year, days);
	}
	return days.has(day.toISOString().slice(0, 10));
}

/**
 * End of the peak window that contains `now`, or null when prices are off-peak right now.
 * Every peak hour falls on the same UTC and Beijing calendar date, so one date check covers both.
 */
export function peakEnd(now: Date): Date | null {
	const weekday = now.getUTCDay();
	if (weekday === 0 || weekday === 6) return null;
	if (isHoliday(now)) return null;

	const hour = now.getUTCHours();
	const window = PEAK_WINDOWS.find(([from, to]) => hour >= from && hour < to);
	if (!window) return null;

	const end = new Date(now);
	end.setUTCHours(window[1], 0, 0, 0);
	return end;
}

/** Start of the next peak window, looking up to eight days ahead. */
export function nextPeakStart(now: Date): Date | null {
	const hourFloor = Math.ceil(now.getTime() / 3_600_000) * 3_600_000;
	for (let i = 0; i <= 24 * 8; i++) {
		const candidate = new Date(hourFloor + i * 3_600_000);
		if (candidate.getTime() <= now.getTime()) continue;
		if (PEAK_WINDOWS.some(([from]) => from === candidate.getUTCHours()) && peakEnd(candidate)) return candidate;
	}
	return null;
}

export function minutesUntil(target: Date, now: Date): number {
	return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 60_000));
}

/** `04:00` from a date, in UTC, the way DeepSeek documents its windows. */
export function utcClock(when: Date): string {
	return when.toISOString().slice(11, 16);
}

export interface Rates {
	/** USD per 1M tokens: cache-miss input and output. */
	peak: [number, number];
	offPeak: [number, number];
}

// Rate card for the two current models, USD per 1M tokens.
const RATES: Record<string, Rates> = {
	flash: { peak: [0.3, 1.2], offPeak: [0.15, 0.6] },
	pro: { peak: [1.32, 3.96], offPeak: [0.66, 1.98] },
};

/** Rates for a model id such as `deepseek-flash` or `deepseek-v4-pro`; null when unknown. */
export function ratesFor(modelId: string | null): Rates | null {
	if (!modelId) return null;
	if (/flash/i.test(modelId)) return RATES.flash;
	if (/pro/i.test(modelId)) return RATES.pro;
	return null;
}

export function isDeepSeekModel(provider: string | null, modelId: string | null): boolean {
	return /deepseek/i.test(`${provider ?? ""}/${modelId ?? ""}`);
}
