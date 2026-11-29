/* The shared look of all chart tooltips. The content is styled in main.css. */

export type TooltipRow = {
    label: string;
    value: string;
    color: string;
};

/* The box itself. ECharts sets these inline, so they can't live in main.css. */
export const chartTooltipStyle = {
    backgroundColor: "var(--color-bg)",
    borderColor: "var(--color-border)",
    borderWidth: 1,
    padding: [8, 12],
    textStyle: { color: "var(--color-text)", fontFamily: "var(--font-body)", fontSize: 13 },
    extraCssText: "border-radius: var(--radius-sm); box-shadow: 0 4px 16px rgba(0, 20, 60, 0.15);"
};

export function chartTooltipHtml(title: string, rows: TooltipRow[]): string {
    const body = rows
        .map(({ label, value, color }) => {
            const caption = label.charAt(0).toUpperCase() + label.slice(1);

            return `<tr><td class="chartTooltipLabel"><span class="chartTooltipDot" style="background:${color}"></span>${caption}</td><td class="chartTooltipValue">${value}</td></tr>`;
        })
        .join("");

    return `<div class="chartTooltipTitle">${title}</div><table><tbody>${body}</tbody></table>`;
}
