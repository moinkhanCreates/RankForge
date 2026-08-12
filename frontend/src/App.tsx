import { BrowserRouter, Routes, Route } from "react-router-dom";
import ContestsPage from "./pages/ContestsPage";
import ContestDashboard from "./pages/ContestDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ContestsPage />} />
        <Route path="/contests/:id" element={<ContestDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;