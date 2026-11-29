/* Returns the base range, widened in whole steps where needed to fit all values.
 * NaN values mark gaps in a series and are skipped.
 */
export function stretchDomain(base: [number, number], values: number[], step: number): [number, number] {
    const [baseMin, baseMax] = base;
    const present = values.filter(Number.isFinite);
    const lowest = present.reduce((a, b) => Math.min(a, b), baseMin);
    const highest = present.reduce((a, b) => Math.max(a, b), baseMax);

    return [
        baseMin - Math.ceil((baseMin - lowest) / step) * step,
        baseMax + Math.ceil((highest - baseMax) / step) * step
    ];
}
