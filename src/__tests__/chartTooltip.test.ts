import { chartTooltipHtml } from "../charts/chartTooltip";

test("each row gets a dot in its series color and a capitalised caption", () => {
    const html = chartTooltipHtml("12:00", [{ label: "huiskamer", value: "20.1 °C", color: "#ff0000" }]);

    expect(html).toContain("12:00");
    expect(html).toContain("background:#ff0000");
    expect(html).toMatch(/Huiskamer<\/td><td[^>]*>20\.1 °C</);
});
