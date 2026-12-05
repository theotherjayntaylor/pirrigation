import { useMutation, useQuery } from "@tanstack/react-query";
import getSettings from "./api/getSettings";
import postSettings from "./api/postSettings";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { ReactElement } from "react";
import {
  ApiResult,
  SettingsInputObject,
  Setting,
  SettingsGroup,
  ToastResponse,
  SettingsBaseObject,
} from "./interfaces";

function SettingsInput({
  section,
  setting,
}: SettingsInputObject): ReactElement {
  const prefix: string =
    section === "sensorthresholds" || section === "sensoralias"
      ? "Sensor"
      : "";
  const elementId: string = `${section}-${setting.property}`;
  return (
    <div className="settings-row">
      <div className="settings-cell settings-label">
        <label htmlFor={elementId}>{prefix + " " + setting.property}</label>
      </div>
      <div className="settings-cell settings-value">
        <input
          id={elementId}
          type="text"
          name={setting.property}
          defaultValue={setting.value}
        />
      </div>
    </div>
  );
}

export default function SettingsForm(
  settingsSection: SettingsBaseObject
): ReactElement {
  const section: string = settingsSection.section
    ? settingsSection.section
    : "settings";

  const { isFetching, data } = useQuery({
    queryKey: [section + "_settings"],
    queryFn: () => getSettings(section),
  });

  const toastResponse: ToastResponse = {
    pending: "Saving Settings",
    success: "Settings Saved Successfully",
    error: "Error: Settings Not Saved",
  };

  const { mutate, isPending } = useMutation({
    mutationFn: function (formElement: HTMLFormElement): Promise<ApiResult> {
      const formData = new FormData(formElement);
      const settings: Setting[] =
        data?.settings.map((setting) => ({
          property: setting.property,
          value: formData.get(setting.property)?.toString() ?? setting.value,
        })) ?? [];
      const settingsPost: SettingsGroup = { section, settings };
      return toast.promise(postSettings(settingsPost), toastResponse);
    },
  });

  if (isFetching) {
    return (
      <div className="loading">
        <h2>LOADING …</h2>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        mutate(event.currentTarget);
      }}
    >
      <div className="settings-table">
        {data?.settings.map((setting, index) => {
          return (
            <SettingsInput key={index} section={section} setting={setting} />
          );
        })}
      </div>
      <div className="settings-save">
        <button disabled={isPending ? true : false}>
          {isPending ? `Saving` : `Submit`}
        </button>
      </div>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={true}
        newestOnTop={false}
        closeOnClick={false}
        pauseOnFocusLoss
        pauseOnHover
        theme="colored"
        transition={Bounce}
      />
    </form>
  );
}
