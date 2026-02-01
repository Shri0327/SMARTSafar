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
import TcTrains from "./pages/tc/TcTrains";
import TcTrainSeats from "./pages/tc/TcTrainSeats";
import TcVerifySeats from "./pages/tc/TcVerifySeats";
import TcLogin from "./pages/tc/TcLogin";
import TcDashboard from "./pages/tc/TcDashboard";
import TcCoachSelect from "./pages/tc/TcCoachSelect";
import TcVerifyCoach from "./pages/tc/TcVerifyCoach";
import TcChart from "./pages/tc/TcChart";
import BookSeats from "./pages/booking/BookSeats";
import ProtectedTcRoute from "./components/ProtectedTcRoute";
import UserDashboard from "./pages/UserDashboard";
import ChatbotWidget from "./components/chatbot/ChatbotWidget";
import PageLayout from "./components/layout/PageLayout";
import TcLayout from "./components/layout/TcLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/" element={<Home />} />

        {/* Train Features */}
        <Route path="/trains/search" element={<SearchTrains />} />
        <Route path="/search-page" element={<SearchPage />} />
        <Route
          path="/trains/pnr"
          element={
            <PageLayout title="PNR Status">
              <PNRStatus />
            </PageLayout>
          }
        />
        <Route path="/trains/live" element={<LiveTrain />} />
        <Route path="/trains/seats" element={<SeatAvailability />} />
        <Route path="/trains/status" element={<TrainStatus />} />

        {/* TC PANEL */}
        <Route path="/tc/login" element={<TcLogin />} />

        <Route
          path="/tc"
          element={
            <ProtectedTcRoute>
              <TcTrains />
            </ProtectedTcRoute>
          }
        />

        <Route
          path="/tc/pnr"
          element={
            <ProtectedTcRoute>
              <TcLayout title="PNR Status">
                <PNRStatus />
              </TcLayout>
            </ProtectedTcRoute>
          }
        />

        <Route
          path="/tc/dashboard"
          element={
            <ProtectedTcRoute>
              <TcDashboard />
            </ProtectedTcRoute>
          }
        />

        <Route
          path="/tc/coaches"
          element={
            <ProtectedTcRoute>
              <TcCoachSelect />
            </ProtectedTcRoute>
          }
        />

        <Route
          path="/tc/verify-coach"
          element={
            <ProtectedTcRoute>
              <TcVerifyCoach />
            </ProtectedTcRoute>
          }
        />

        <Route
          path="/tc/train-seats"
          element={
            <ProtectedTcRoute>
              <TcTrainSeats />
            </ProtectedTcRoute>
          }
        />

        <Route
          path="/tc/chart"
          element={
            <ProtectedTcRoute>
              <TcChart />
            </ProtectedTcRoute>
          }
        />

        <Route
          path="/tc/verify-seats"
          element={
            <ProtectedTcRoute>
              <TcVerifySeats />
            </ProtectedTcRoute>
          }
        />

        <Route path="/booking/seats" element={<BookSeats />} />

        {/* User Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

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
      <ChatbotWidget />
    </BrowserRouter>
  );
}

export default App;
