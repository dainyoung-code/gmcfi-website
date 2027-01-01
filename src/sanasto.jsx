import React from "react";
import ReactDOM from "react-dom/client";
import Glossary from "./Glossary";

ReactDOM.createRoot(document.getElementById("root")).render(<Glossary />);

// Sovellus toimii asennuksen jälkeen myös ilman nettiä (katso vite.config.js).
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sanasto-sw.js", { scope: "/sanasto" }).catch(() => {});
}
