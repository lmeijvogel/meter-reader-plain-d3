import { lineChart } from "../charts/lineChart";
import { TemperatuurGraphDescription } from "../models/GraphDescription";
import { DayDescription } from "../models/periodDescriptions/DayDescription";

const handlers = new Set<string>(["click"]); // left behind by a bar chart on the same element

jest.mock("echarts", () => ({
    graphic: {},
    getInstanceByDom: () => ({ off: (event: string) => handlers.delete(event), setOption: () => undefined })
}));
jest.mock("../charts/chartHelpers", () => ({ getChartTextColor: () => "#333", resizeObservers: new WeakMap() }));

test("drawing a line chart removes a bar chart's click handler", () => {
    const day = new DayDescription(2025, 5, 1);

    lineChart()
        .domain([0, 1])
        .setData(day, new TemperatuurGraphDescription(day), [])
        .call({ node: () => ({}) } as any);

    expect([...handlers]).toEqual([]);
});
