import { Setting, SettingsGroup } from "../interfaces";

export default async function getSettings(
  sectionTitle: string
): Promise<SettingsGroup> {
  const url = `/api/settings?section=${sectionTitle}`;
  const response: Response = await fetch(url);
  const settings: SettingsGroup = await response.json();
  return settings;
}
