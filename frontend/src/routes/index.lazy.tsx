import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import getMoistureStats from "../api/getGaugeStats";
import Gauge from "../Gauge";
import RunPump from "../PumpRun";
import RunDaily from "../RunDaily";
import { ToastContainer, Bounce } from "react-toastify";
import { MoistureStat } from "../interfaces";
import getSettings from "../api/getSettings";

export const Route = createLazyFileRoute("/")({
  component: Index,
});

function Index() {
  const moistureQuery = useQuery({
    queryKey: ["moisture-stats"],
    queryFn: () => getMoistureStats(),
    staleTime: 10,
    refetchInterval: 3000, // poll every 3 seconds
  });
  const headerQuery = useQuery({
    queryKey: ["sensor-headers"],
    queryFn: () => getSettings("sensoralias"),
  });
  const isLoading = moistureQuery.isLoading || headerQuery.isLoading;
  const data = moistureQuery.data;
  const headerData = headerQuery.data;
  if (isLoading || !data) {
    return (
      <div className="loading">
        <h2>LOADING …</h2>
      </div>
    );
  }
  const pumpTime = 5;

  return (
    <div className="index-container">
      <div className="subcontainer">
        <h2>Current Stats</h2>
        <div className="gauge-container">
          {Object.values(data).map((sensor: MoistureStat) => {
            const sensorId = sensor.sensorId.toString();
            const headerTextObj = headerData?.settings.find((obj) => {
              return obj.property == sensorId;
            });

            const headerText = headerTextObj
              ? headerTextObj.value
              : `Sensor ${sensor.sensorId}`;
            return (
              <div key={sensor.sensorId} className="sensor-gauge">
                <h3>{headerText}</h3>
                <Gauge {...sensor} />
                <RunPump pumpid={sensor.sensorId} time={pumpTime} />
              </div>
            );
          })}
        </div>
        <div className="footer">
          <ul>
            <li>
              <RunDaily />
            </li>
          </ul>
        </div>
      </div>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={true}
        newestOnTop={true}
        closeOnClick={false}
        pauseOnFocusLoss
        pauseOnHover
        theme="colored"
        transition={Bounce}
      />
    </div>
  );
}
