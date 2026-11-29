import { barChart } from "../charts/barChart";
import { GasGraphDescription, TemperatuurGraphDescription } from "../models/GraphDescription";
import { MonthDescription } from "../models/periodDescriptions/MonthDescription";

let option: any;

jest.mock("echarts", () => ({
    getInstanceByDom: () => ({ off: () => undefined, on: () => undefined, setOption: (o: any) => (option = o) })
}));
jest.mock("../charts/chartHelpers", () => ({ getChartTextColor: () => "#333", resizeObservers: new WeakMap() }));

const month = new MonthDescription(2025, 0);
const day = (n: number) => new Date(2025, 0, n);

/* Gas bars for three days; outside temperature for the first two only. */
function tooltips(withTemperature = true): string[] {
    const chart = barChart()
        .label("Gas")
        .data(month, new GasGraphDescription(month), [1, 2, 3].map((n) => ({ timestamp: day(n), value: n })));

    if (withTemperature) {
        chart.addLineData(
            [{ timestamp: day(1), value: 6.34 }, { timestamp: day(2), value: 0 }],
            new TemperatuurGraphDescription(month),
            "Buiten (gem.)"
        );
    }

    chart.call({ node: () => ({}) } as any);

    return [0, 1, 2].map((dataIndex) => option.tooltip.formatter([{ dataIndex }]) as string);
}

const row = (caption: string, value: string) => new RegExp(`${caption}</td><td[^>]*>${value}<`);

test("the tooltip shows the usage and the outside temperature of that day", () => {
    const [first] = tooltips();

    expect(first).toContain("Wed 01-01-2025");
    expect(first).toMatch(row("Gas", "1.00 m³"));
    expect(first).toMatch(row("Buiten \\(gem\\.\\)", "6.3 °C"));
});

test("a temperature of zero is shown", () => {
    expect(tooltips()[1]).toMatch(row("Buiten \\(gem\\.\\)", "0.0 °C"));
});

test("without a measurement the temperature is left out", () => {
    expect(tooltips()[2]).not.toContain("Buiten");
});

test("without a temperature line only the usage is shown", () => {
    const [first] = tooltips(false);

    expect(first).toMatch(row("Gas", "1.00 m³"));
    expect(first).not.toContain("Buiten");
});
