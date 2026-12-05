import { ReactElement, useState } from "react";
import getRunDaily from "./api/getRunDaily";
import { toast } from "react-toastify";
import { ToastResponse } from "./interfaces";

const toastResponse: ToastResponse = {
  pending: "Running Daily Watering",
  success: "Daily Watering completed",
  error: "Error: Daily Watering not completed",
};

export default function RunDaily(): ReactElement {
  const [loading, setLoading] = useState(false);
  async function runDaily() {
    setLoading(true);
    await toast.promise(getRunDaily, toastResponse);
    setLoading(false);
  }
  return (
    <div>
      <button disabled={loading ? true : false} onClick={runDaily}>
        Run Daily Routine
      </button>
    </div>
  );
}
