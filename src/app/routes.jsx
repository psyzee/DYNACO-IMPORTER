import React from "react";
import { Route, Routes } from "react-router-dom";
import Dashboard from "../pages/Dashboard";
import JournalEntries from "../pages/JournalEntries";
import Items from "../pages/Items";
import Vendors from "../pages/Vendors";
import Customers from "../pages/Customers";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/journal-entries" element={<JournalEntries />} />
      <Route path="/items" element={<Items />} />
      <Route path="/vendors" element={<Vendors />} />
      <Route path="/customers" element={<Customers />} />
    </Routes>
  );
}
