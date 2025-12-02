import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

const Logout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParam = new URLSearchParams(location.search);
  const accUpd = queryParam.get("accupd");

  useEffect(() => {
    if (accUpd) {
      localStorage.removeItem("token");
      navigate("/login");
    } else {
      localStorage.removeItem("token");
      navigate("/");
    }
  }, [navigate]);
};

export default Logout;
