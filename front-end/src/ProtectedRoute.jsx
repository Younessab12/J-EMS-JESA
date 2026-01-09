import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./contexts/authContext";
import {LoadingScreen} from "@/components/loading-screen";

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <LoadingScreen text="Loading user data..." fullScreen/>;  
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
};

export default ProtectedRoute;
  