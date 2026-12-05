import GaugeComponent from "react-gauge-component";
import { MoistureStat } from "./interfaces";

export default function Gauge({ threshold, value }: MoistureStat) {
  const denominator = 100;
  const adjustedValue = value / denominator;
  const adjustedThreshold = threshold / denominator;
  const maxValue = adjustedThreshold * 1.2;
  const minValue = adjustedThreshold - (maxValue - adjustedThreshold);
  // Fixed proportions of adjustedThreshold (not rounded to an integer -
  // Math.floor() here used to make warning/error collapse to the same
  // value, or to 0, once the threshold was small enough, which produced
  // duplicate subArc boundaries react-gauge-component rejects).
  const warning = adjustedThreshold / 30;
  const error = adjustedThreshold / 12;
  const gradiants = [
    adjustedThreshold - error,
    adjustedThreshold - warning,
    adjustedThreshold,
    adjustedThreshold + warning,
    adjustedThreshold + error,
    maxValue,
  ];
  return (
    <GaugeComponent
      value={adjustedValue}
      maxValue={maxValue}
      minValue={minValue}
      type="radial"
      labels={{
        valueLabel: {
          matchColorWithArc: true,
          style: {
            fontSize: "35px",
            fill: "#fff",
            textShadow: "none",
          },
        },
        tickLabels: {
          type: "outer",
          defaultTickValueConfig: {
            style: { fontSize: 14, fill: "#FFFFFF", textShadow: "none" },
          },
          defaultTickLineConfig: {
            color: "#FFFFFF",
          },
          ticks: [
            { value: gradiants[0] },
            { value: gradiants[1] },
            { value: gradiants[2] },
            { value: gradiants[3] },
            { value: gradiants[4] },
            { value: gradiants[5] },
          ],
        },
      }}
      arc={{
        cornerRadius: 6,
        subArcs: [
          { color: "#1e19f5", limit: gradiants[0] },
          { color: "#19aef5", limit: gradiants[1] },
          { color: "#5BE12C", limit: gradiants[3] },
          { color: "#f57a19", limit: gradiants[4] },
          { color: "#EA4228", limit: gradiants[5] },
        ],
        padding: 0.02,
        width: 0.2,
      }}
      pointer={{
        elastic: true,
        animationDelay: 0,
      }}
    />
  );
}
