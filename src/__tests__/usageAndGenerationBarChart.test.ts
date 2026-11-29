import { usageAndGenerationBarChart } from "../charts/usageAndGenerationBarChart";
import { StroomGraphDescription } from "../models/GraphDescription";
import { MonthDescription } from "../models/periodDescriptions/MonthDescription";

let option: any;

jest.mock("echarts", () => ({
    getInstanceByDom: () => ({ off: () => undefined, on: () => undefined, setOption: (o: any) => (option = o) })
}));
jest.mock("../charts/chartHelpers", () => ({ getChartTextColor: () => "#333", resizeObservers: new WeakMap() }));

/* One bar. backDelivery is negative, as fetchAndDrawStroomChart passes it. */
function drawBar(generation: number | undefined, backDelivery: number) {
    const month = new MonthDescription(2025, 5);
    const timestamp = new Date(2025, 5, 1);

    usageAndGenerationBarChart()
        .data(month, new StroomGraphDescription(month), {
            consumption: [{ timestamp, value: 3 }],
            generation: generation === undefined ? [] : [{ timestamp, value: generation }],
            backDelivery: [{ timestamp, value: backDelivery }]
        })
        .call({ node: () => ({}) } as any);

    return {
        selfUse: option.series.find((s: any) => s.name === "Van panelen").data[0],
        tooltip: option.tooltip.formatter([{ dataIndex: 0 }]) as string
    };
}

const row = (caption: string, value: string) => new RegExp(`${caption}</td><td[^>]*>${value}`);

test("self-use is generation minus feed-in", () => {
    const { selfUse, tooltip } = drawBar(10, -4);

    expect(selfUse).toBe(6);
    expect(tooltip).toMatch(row("Van panelen", "6"));
});

test.each([
    ["missing", undefined],
    ["incomplete", 1.5]
])("self-use is unknown when generation is %s and less than the feed-in", (_name, generation) => {
    const { selfUse, tooltip } = drawBar(generation, -12);

    expect(selfUse).toBeNull();
    expect(tooltip).toMatch(row("Van panelen", "onbekend"));
    expect(tooltip).toMatch(row("Naar net", "12"));
});

test("without generation or feed-in there is nothing unknown", () => {
    const { selfUse, tooltip } = drawBar(undefined, 0);

    expect(selfUse).toBe(0);
    expect(tooltip).not.toContain("Van panelen");
});

test("a difference within measuring precision is not reported as unknown", () => {
    const { selfUse, tooltip } = drawBar(2, -2.005);

    expect(selfUse).toBe(0);
    expect(tooltip).not.toContain("onbekend");
});
