import { DailyRunLog } from "../interfaces";

export default async function getDailyLogs(): Promise<DailyRunLog> {
  const response = await fetch(`/api/dailylogs`);
  const runlog: DailyRunLog = await response.json();
  const reversedLog: Array<string> = runlog.logs.reverse();
  runlog.logs = reversedLog;
  return runlog;
}
