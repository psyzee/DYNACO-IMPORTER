import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./app/App";
import "./index.css";
import { QBConnectionProvider } from "./context/QBConnectionContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <QBConnectionProvider>
        <App />
      </QBConnectionProvider>
    </BrowserRouter>
  </React.StrictMode>
);
