import { ApiResult, SettingsGroup } from "../interfaces";

export default async function postSettings(
  settings: SettingsGroup
): Promise<ApiResult> {
  const response: Response = await fetch("/api/settings", {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(settings),
  });
  return response.json();
}
