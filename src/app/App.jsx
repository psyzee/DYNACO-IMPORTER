import React from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import AppRoutes from "./routes";

export default function App() {
  return (
    <div className="h-screen w-screen flex bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-auto">
          <AppRoutes />
        </main>
      </div>
    </div>
  );
}
