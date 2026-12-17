import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./style.css";
import { live } from "./api";
async function boot() {
  document.body.classList.toggle(
    "dense",
    localStorage.getItem("density") === "dense",
  );
  if (!live) await (await import("./mock")).start();
  document.documentElement.dataset.ready = "yes";
  createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={new QueryClient()}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>,
  );
}
boot().catch((e) => {
  document.body.textContent = String(e);
});
