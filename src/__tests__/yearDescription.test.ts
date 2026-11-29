import * as d3 from "d3";
import { YearDescription } from "../models/periodDescriptions/YearDescription";

test("a tooltip in year view names the month, not just the year", () => {
    const format = d3.timeFormat(new YearDescription(2025).timeFormatString());

    expect(format(new Date(2025, 4, 1))).toBe("05-2025");
});
