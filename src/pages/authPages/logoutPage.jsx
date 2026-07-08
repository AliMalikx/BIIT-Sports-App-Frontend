import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { clearSession } from "@/services/sessionService";

export default function LogoutPage() {
  useEffect(() => {
    clearSession();
  }, []);

  return <Navigate to="/login" replace />;
}
