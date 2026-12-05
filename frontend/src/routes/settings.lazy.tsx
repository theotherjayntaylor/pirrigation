import { createLazyFileRoute } from "@tanstack/react-router";
import SettingsForm from "../SettingsForm";
import { SettingsBaseObject } from "../interfaces";

export const Route = createLazyFileRoute("/settings")({
  component: Settings,
});

function Settings() {
  const th: SettingsBaseObject = { section: "sensorthresholds" };
  const st: SettingsBaseObject = { section: "settings" };
  const al: SettingsBaseObject = { section: "sensoralias" };
  return (
    <div className="settings-container">
      <div className="subcontainer">
        <h2>Settings</h2>
        <div className="settings-thresholds settings-list-container">
          <h3>Sensor Thresholds</h3>
          <SettingsForm {...th} />
        </div>
        <div className="settings-aliases settings-list-container">
          <h3>Aliases</h3>
          <SettingsForm {...al} />
        </div>
        <div className="settings-settings settings-list-container">
          <h3>Settings</h3>
          <SettingsForm {...st} />
        </div>
      </div>
    </div>
  );
}
