import { PumpRunProperties } from "../interfaces";

export default async function postRunPump(
  runProps: PumpRunProperties
): Promise<{}> {
  const formData = new FormData();
  formData.append("pumpid", String(runProps.pumpid));
  formData.append("time", String(runProps.time));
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
