import { stretchDomain } from "../lib/stretchDomain";

const base: [number, number] = [12, 30];

describe("stretchDomain", () => {
    it("keeps the base range when all values fit, including its edges", () => {
        expect(stretchDomain(base, [12, 21.5, 30], 5)).toEqual([12, 30]);
    });

    it("keeps the base range when there are no values", () => {
        expect(stretchDomain(base, [], 5)).toEqual([12, 30]);
    });

    it("raises the top in whole steps above the base", () => {
        expect(stretchDomain(base, [20, 31.5], 5)).toEqual([12, 35]);
        expect(stretchDomain(base, [20, 41.3], 5)).toEqual([12, 45]);
        expect(stretchDomain(base, [35], 5)).toEqual([12, 35]);
    });

    it("lowers the bottom in whole steps below the base", () => {
        expect(stretchDomain(base, [11.9, 20], 5)).toEqual([7, 30]);
        expect(stretchDomain(base, [-0.5], 5)).toEqual([-3, 30]);
    });

    it("ignores the NaN points that mark gaps in a series", () => {
        expect(stretchDomain(base, [20, NaN, 41.3], 5)).toEqual([12, 45]);
        expect(stretchDomain(base, [NaN], 5)).toEqual([12, 30]);
    });

    it("stretches both ends at once", () => {
        expect(stretchDomain(base, [10, 40], 5)).toEqual([7, 40]);
    });
});
