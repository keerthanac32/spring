import { BrowserRouter } from "react-router-dom";
import MainRoutes from "./routes/MainRoutes";
import AuthRoutes from "./routes/AuthRoutes";
import AdminRoutes from "./routes/AdminRoutes";

function App() {
  return (
    <BrowserRouter>
      <MainRoutes />
      <AuthRoutes />
      <AdminRoutes />
    </BrowserRouter>
  );
}

export default App;
