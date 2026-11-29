import { alignToBars, breakAtGaps, toSeries } from "../lib/temperatureSeries";

const at = (day: number) => new Date(2026, 0, day);
const normalize = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

test("toSeries drops missing values but keeps zero", () => {
    const rows = [
        { timestamp: at(1).toISOString(), zolder: null },
        { timestamp: at(2).toISOString(), zolder: 0 },
        { timestamp: at(3).toISOString() }
    ];
    expect(toSeries(rows, "zolder")).toEqual([{ timestamp: at(2), value: 0 }]);
});

test("alignToBars gives null for bars without a temperature in the same slot", () => {
    const bars = [1, 2, 3].map((d) => ({ timestamp: at(d), value: 1 }));
    expect(alignToBars(bars, [{ timestamp: at(2), value: -3 }], normalize)).toEqual([null, -3, null]);
});

test("breakAtGaps puts an empty point in a gap so no line is drawn across it", () => {
    const day = 24 * 3600 * 1000;
    const values = [1, 2, 9, 10].map((d) => ({ timestamp: at(d), value: d }));

    expect(breakAtGaps(values, 1.5 * day).map((v) => v.value)).toEqual([1, 2, NaN, 9, 10]);
    expect(breakAtGaps([], day)).toEqual([]);
});
