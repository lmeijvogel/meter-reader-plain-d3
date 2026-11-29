import * as d3 from "d3";
import { LineChartApi } from "../charts/lineChart";
import {
    temperatuurHuiskamerColor,
    temperatuurSlaapkamerColor,
    temperatuurTuinkamerColor,
    temperatuurZolderColor
} from "../colors";
import { breakAtGaps } from "../lib/temperatureSeries";
import { TemperatuurGraphDescription } from "../models/GraphDescription";
import { PeriodDescription } from "../models/periodDescriptions/PeriodDescription";
import { ValueWithTimestamp } from "../models/ValueWithTimestamp";
import { setCardTitle } from "../vizCard";

function aggregateDailyMax(values: ValueWithTimestamp[]): ValueWithTimestamp[] {
    const byDay = new Map<string, ValueWithTimestamp>();

    for (const v of values) {
        const key = `${v.timestamp.getFullYear()}-${v.timestamp.getMonth()}-${v.timestamp.getDate()}`;
        const existing = byDay.get(key);
        if (!existing || v.value > existing.value) {
            byDay.set(key, { timestamp: new Date(v.timestamp.getFullYear(), v.timestamp.getMonth(), v.timestamp.getDate(), 12), value: v.value });
        }
    }

    return Array.from(byDay.values()).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
}

const HOUR = 3600 * 1000;

/* Somewhat more than the distance between two points in each view: an hour, a day
 * (month view shows daily maxima), and ten days.
 */
const MAX_GAP = { day: 2.5 * HOUR, month: 36 * HOUR, year: 15 * 24 * HOUR };

export function fetchAndDrawTemperatureChart(periodDescription: PeriodDescription, temperatureRequest: Promise<Map<string, ValueWithTimestamp[]>>, api: LineChartApi, temperatureCard: d3.Selection<d3.BaseType, unknown, HTMLElement, any>, isStillShown: () => boolean) {
    if (!temperatureCard.select(".thermometer").node()) {
        const thermometerCard = temperatureCard.select(".chart").append("g");
        thermometerCard.attr("class", "thermometer");
    }

    const chartContainer = temperatureCard.select(".chart");
    setCardTitle(temperatureCard, "Binnentemperatuur");

    temperatureRequest.then((result) => {
        if (!isStillShown()) {
            return;
        }

        const graphDescription = new TemperatuurGraphDescription(periodDescription);

        const series = [
            ["huiskamer", temperatuurHuiskamerColor],
            ["tuinkamer", temperatuurTuinkamerColor],
            ["zolder", temperatuurZolderColor],
            ["slaapkamer", temperatuurSlaapkamerColor]
        ].map(([name, color]) => {
            let values = result.get(name) ?? [];

            if (periodDescription.period === "month") {
                values = aggregateDailyMax(values);
            }

            return {
                name,
                values: breakAtGaps(values, MAX_GAP[periodDescription.period]),
                lineColor: color
            };
        });

        api.setData(periodDescription, graphDescription, series);
        chartContainer.call(api.call);
    });
}
