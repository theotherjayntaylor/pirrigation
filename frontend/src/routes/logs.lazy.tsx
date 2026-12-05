import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import getDailyLogs from "../api/getDailyLogs";

export const Route = createLazyFileRoute("/logs")({
  component: Logs,
});

function Logs() {
  const { isFetching, data } = useQuery({
    queryKey: ["logs-query"],
    queryFn: () => getDailyLogs(),
  });
  if (isFetching || !data) {
    return (
      <div className="loading">
        <h2>LOADING …</h2>
      </div>
    );
  }
  let iterator: number = 0;
  return (
    <div className="logs-container">
      <div className="subcontainer">
        <h2>Daily Run Logs</h2>
        <div className="logs-list-container">
          {data.logs.length === 0 ? (
            <p className="log-line-even log-line">No Log Data</p>
          ) : (
            data.logs.map((logLine) => {
              return (
                <p
                  key={iterator}
                  className={
                    iterator++ % 2 === 0
                      ? "log-line-even log-line"
                      : "log-line-odd log-line"
                  }
                >
                  {logLine}
                </p>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
