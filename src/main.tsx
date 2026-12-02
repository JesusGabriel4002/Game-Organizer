import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { isAndroid } from "@/lib/utils";
import { App } from "./App";
import { queryClient } from "./lib/queries";
import "./index.css";

document.documentElement.classList.toggle("android", isAndroid());

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);
