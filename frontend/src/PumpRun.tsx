import { useState } from "react";
import postRunPump from "./api/postRunPump";
import { toast } from "react-toastify";
import { PumpRunProperties, ToastResponse } from "./interfaces";

export default function RunPump(runProps: PumpRunProperties) {
  const [loading, setLoading] = useState(false);

  const toastResponse: ToastResponse = {
    pending: `Pump ${runProps.pumpid} running`,
    success: `Pump ${runProps.pumpid} run complete`,
    error: `Error: Pump ${runProps.pumpid} not run`,
  };

  async function runPump() {
    setLoading(true);
    await toast.promise(postRunPump(runProps), toastResponse);
    setLoading(false);
  }
  return (
    <div>
      <button disabled={loading} onClick={runPump}>
        Run Pump {runProps.pumpid} for {runProps.time} seconds
      </button>
    </div>
  );
}
