import * as d3 from "d3";
import { BarChartApi } from "../charts/barChart";
import { Thermometer } from "../charts/thermometer";
import { createPeriodDataCardTitle } from "../createPeriodDataCardTitle";
import { PriceCalculator } from "../lib/PriceCalculator";
import { GasGraphDescription, TemperatuurGraphDescription } from "../models/GraphDescription";
import { PeriodDescription } from "../models/periodDescriptions/PeriodDescription";
import { ValueWithTimestamp } from "../models/ValueWithTimestamp";
import { setCardTitle } from "../vizCard";
import { fetchChartData } from "./fetchChartData";

export function fetchAndDrawGasChart(periodDescription: PeriodDescription, temperatureRequest: Promise<Map<string, ValueWithTimestamp[]>>, gasChartApi: BarChartApi, thermometer: Thermometer, shouldClearCanvas: boolean, priceCalculator: PriceCalculator, isStillShown: () => boolean) {
    const periodGasContainer = d3.select("#gas_period_data");

    Promise.allSettled([fetchChartData("gas", periodDescription, periodGasContainer), temperatureRequest]).then((result) => {
        const [gasValueResult, temperatureValueResult] = result;

        if (gasValueResult.status !== "fulfilled") return;

        const gasValues = gasValueResult.value;

        if (!isStillShown()) {
            return;
        }

        const graphDescription = new GasGraphDescription(periodDescription);

        gasChartApi.clearCanvas(shouldClearCanvas).data(periodDescription, graphDescription, gasValues);
        const outsideTemperatures =
            temperatureValueResult.status === "fulfilled" ? temperatureValueResult.value.get("buiten") : [];

        let thermometerContainer = periodGasContainer.select(".thermometer");

        if (periodDescription.period === "day") {
            if (!thermometerContainer.node()) {
                thermometerContainer = periodGasContainer.append("svg") as any;
                thermometerContainer.attr("class", "thermometer");
                thermometer.prepare(thermometerContainer);
                thermometer.hide(thermometerContainer);
            }
        } else {
            thermometer.hide(thermometerContainer);
        }

        gasChartApi.removeLineData();

        // If there aren't enough temperature measurements (which happens when
        // KNMI didn't validate the measurements yet), the thermometer will show
        // incomplete data, so don't show it then. The line in month and year
        // views just stops where the data does.
        const minimumCount = periodDescription.period === "day" ? 13 : 1;

        if (outsideTemperatures && outsideTemperatures.length >= minimumCount) {
            if (periodDescription.period === "day") {
                const minimum = d3.min(outsideTemperatures, (el) => el.value) ?? 0;
                const maximum = d3.max(outsideTemperatures, (el) => el.value) ?? 0;

                thermometer.show(thermometerContainer);
                thermometer.draw({ minimum, maximum }, thermometerContainer);
            } else {
                thermometer.hide(thermometerContainer);
                gasChartApi.addLineData(
                    outsideTemperatures,
                    new TemperatuurGraphDescription(periodDescription),
                    "Buiten (gem.)"
                );
            }
        } else {
            thermometer.hide(thermometerContainer);
        }

        const cardTitle = createPeriodDataCardTitle(gasValues, "gas", graphDescription, priceCalculator);
        setCardTitle(periodGasContainer, cardTitle);

        gasChartApi.call(periodGasContainer.select(".chart"));
    });
}


