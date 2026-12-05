import { SettingsInputObject } from "../interfaces";

export default async function postSettings(
  settings: SettingsInputObject
): Promise<{}> {
  const response: Response = await fetch("/api/settings", {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(settings),
  });
  return response.json();
}
