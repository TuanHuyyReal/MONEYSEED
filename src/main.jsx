import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import MoneySeed from "./moneyseed-with-localstorage.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MoneySeed />
  </StrictMode>,
);
