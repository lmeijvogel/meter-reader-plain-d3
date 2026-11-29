import { ValueWithTimestamp } from "../models/ValueWithTimestamp";

/* Rows without a value are left out, so that a graph shows nothing instead of 0 °C. */
export function toSeries(rows: Record<string, any>[], field: string): ValueWithTimestamp[] {
    return rows
        .filter((row) => row[field] != null)
        .map((row) => ({ timestamp: new Date(Date.parse(row.timestamp)), value: Number(row[field]) }));
}

/* For each bar the temperature of the same hour, day or month, or null if there is none. */
export function alignToBars(
    bars: ValueWithTimestamp[],
    temps: ValueWithTimestamp[],
    normalize: (date: Date) => Date
): (number | null)[] {
    const bySlot = new Map(temps.map((t) => [normalize(t.timestamp).getTime(), t.value]));

    return bars.map((bar) => bySlot.get(normalize(bar.timestamp).getTime()) ?? null);
}

/* A line chart joins neighbouring points however far apart they are. A NaN point
 * in between makes ECharts leave the gap open.
 */
export function breakAtGaps(values: ValueWithTimestamp[], maxGapMs: number): ValueWithTimestamp[] {
    return values.flatMap((current, i) => {
        const previous = values[i - 1];

        if (!previous || current.timestamp.getTime() - previous.timestamp.getTime() <= maxGapMs) return [current];

        return [{ timestamp: new Date(previous.timestamp.getTime() + 1), value: NaN }, current];
    });
}
