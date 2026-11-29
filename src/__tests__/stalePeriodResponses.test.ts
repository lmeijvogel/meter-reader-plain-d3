import { fetchAndDrawGasChart } from "../periodDataFetchers/fetchAndDrawGasChart";
import { fetchAndDrawGenerationChart } from "../periodDataFetchers/fetchAndDrawGenerationChart";
import { fetchAndDrawStroomChart } from "../periodDataFetchers/fetchAndDrawStroomChart";
import { fetchAndDrawTemperatureChart } from "../periodDataFetchers/fetchAndDrawTemperatureChart";
import { fetchAndDrawWaterChart } from "../periodDataFetchers/fetchAndDrawWaterChart";
import { PriceCalculator } from "../lib/PriceCalculator";
import { MonthDescription } from "../models/periodDescriptions/MonthDescription";
import { PeriodDescription } from "../models/periodDescriptions/PeriodDescription";

/* There is no DOM in these tests: a card accepts every d3 call and does nothing. */
jest.mock("d3", () => {
    const card: any = new Proxy({}, { get: (_target, name) => (name === "node" ? () => ({}) : () => card) });
    return { ...jest.requireActual("d3"), select: () => card };
});
jest.mock("echarts", () => ({}));
jest.mock("../charts/lineChart", () => ({}));

const card: any = jest.requireMock("d3").select();
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((r) => (resolve = r));
    return { promise, resolve };
}

function recordingChart() {
    const drawn: string[] = [];
    const api: any = new Proxy(
        {},
        {
            get: (_target, name) =>
                (...args: any[]) => {
                    if (name === "data" || name === "setData") drawn.push(args[0].toTitle());
                    return api;
                }
        }
    );
    return { api, drawn };
}

type Draw = (period: PeriodDescription, api: any, temperatures: Promise<any>, isStillShown: () => boolean) => void;

/* The calculator complains about periods without a known price; irrelevant here. */
beforeAll(() => void jest.spyOn(console, "error").mockImplementation(() => undefined));

const prices = new PriceCalculator();
const thermometer: any = { hide: () => undefined };

/* Cast to any: the test passes a plain object where the code expects chart APIs. */
const charts: [string, Draw][] = [
    ["gas", (p, api, t, shown) => (fetchAndDrawGasChart as any)(p, t, api, thermometer, false, prices, shown)],
    ["water", (p, api, _t, shown) => (fetchAndDrawWaterChart as any)(p, api, false, prices, shown)],
    ["stroom", (p, api, _t, shown) => (fetchAndDrawStroomChart as any)(p, api, false, prices, shown)],
    ["generation", (p, api, _t, shown) => (fetchAndDrawGenerationChart as any)(p, api, prices, false, shown)],
    ["temperature", (p, api, t, shown) => (fetchAndDrawTemperatureChart as any)(p, t, api, card, shown)]
];

test.each(charts)("%s: a late response for an earlier period is not drawn", async (_name, draw) => {
    const earlier = new MonthDescription(2025, 0);
    const later = new MonthDescription(2025, 1);
    const gates = { earlier: deferred<void>(), later: deferred<void>() };

    global.fetch = jest.fn(async (url: any) => {
        await (String(url).endsWith(earlier.toUrl()) ? gates.earlier : gates.later).promise;
        return { ok: true, json: async () => [] };
    }) as any;

    const chart = recordingChart();
    let shown: PeriodDescription = earlier;

    for (const [period, gate] of [[earlier, gates.earlier], [later, gates.later]] as const) {
        shown = period;
        const temperatures = gate.promise.then(() => new Map());
        draw(period, chart.api, temperatures, () => period.equals(shown));
    }

    gates.later.resolve();
    await flush();
    gates.earlier.resolve();
    await flush();

    expect(chart.drawn).toEqual([later.toTitle()]);
});
