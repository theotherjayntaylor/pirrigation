import { MoistureStats, MoistureStat } from "../interfaces";

export default async function getMoistureStats(): Promise<[MoistureStat]> {
  const response = await fetch(`/api/sensors`);
  const { sensors }: MoistureStats = await response.json();
  return sensors;
}
