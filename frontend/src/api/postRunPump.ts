import { ApiResult, PumpRunProperties } from "../interfaces";

export default async function postRunPump(
  runProps: PumpRunProperties
): Promise<ApiResult> {
  const response: Response = await fetch("/api/run", {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(runProps),
  });
  if (!response.ok) {
    throw new Error("Network is a Not Work");
  }
  return response.json();
}
