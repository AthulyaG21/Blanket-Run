
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import CollectionPoints from "./pages/CollectionPoints";
import ShelterRequirements from "./pages/ShelterRequirements";
import MyPickups from "./pages/MyPickups";
import "./App.css";

import { useEffect, useState, useCallback } from "react";
import { getState } from "./services/api";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [backendData, setBackendData] = useState(null);
  const [error, setError] = useState("");

  // Fetch the latest data from AWS
  const refreshState = useCallback(async () => {
    try {
      const data = await getState();
      setBackendData(data);
      setError("");
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  }, []);

  // Automatically refresh every 5 seconds
  useEffect(() => {
    refreshState();

    const interval = setInterval(refreshState, 5000);

    return () => clearInterval(interval);
  }, [refreshState]);

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">
        <Header activePage={activePage} />

        {activePage === "Dashboard" ? (
          <Dashboard
  collectionPoints={backendData?.collectionPoints}
  shelters={backendData?.shelters}
  claims={backendData?.claims}
/>
        ) : activePage === "Collection Points" ? (
          <CollectionPoints
            points={backendData?.collectionPoints}
          />
        ) : activePage === "Shelter Requirements" ? (
          <ShelterRequirements
            shelters={backendData?.shelters}
          />
        ) : activePage === "My Pickups" ? (
          <MyPickups
            points={backendData?.collectionPoints}
            shelters={backendData?.shelters}
            claims={backendData?.claims}
            onRefresh={refreshState}
          />
        ) : (
          <div className="page-placeholder">
            <h2>{activePage}</h2>
            <p>This section will be built next.</p>
          </div>
        )}

        {error && (
          <p style={{ color: "red" }}>
            Backend connection error: {error}
          </p>
        )}
      </main>
    </div>
  );
}

export default App;
