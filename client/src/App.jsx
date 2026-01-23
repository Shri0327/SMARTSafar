import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import Users from "./pages/Users";
import ProtectedRoute from "./components/ProtectedRoute";
import SearchTrains from "./pages/trains/SearchTrains";
import SearchPage from "./pages/trains/SearchPage";
import PNRStatus from "./pages/trains/PNRStatus";
import LiveTrain from "./pages/trains/LiveTrain";
import SeatAvailability from "./pages/trains/SeatAvailability";
import TrainStatus from "./components/TrainStatus";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/" element={<Home />} />

        {/* Train Features */}
        <Route path="/trains/search" element={<SearchTrains />} />
        <Route path="/search-page" element={<SearchPage />} />
        <Route path="/trains/pnr" element={<PNRStatus />} />
        <Route path="/trains/live" element={<LiveTrain />} />
        <Route path="/trains/seats" element={<SeatAvailability />} />
        <Route path="/trains/status" element={<TrainStatus />} />

        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <Users />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
