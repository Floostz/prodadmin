// src/App.tsx
import { createSignal, Show, Switch, Match } from "solid-js";
import { user, authLoading } from "./lib/authStore";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import InputPage from "./pages/InputPage";
import UploadPage from "./pages/UploadPage";
import Layout from "./components/Layout";

export type Page = "dashboard" | "input" | "upload";

export default function App() {
  const [page, setPage] = createSignal<Page>("dashboard");

  return (
    <Show when={!authLoading()} fallback={<SplashScreen />}>
      <Show when={user()} fallback={<LoginPage />}>
        <Layout page={page()} setPage={setPage}>
          <Switch>
            <Match when={page() === "dashboard"}><DashboardPage /></Match>
            <Match when={page() === "input"}><InputPage /></Match>
            <Match when={page() === "upload"}><UploadPage /></Match>
          </Switch>
        </Layout>
      </Show>
    </Show>
  );
}

function SplashScreen() {
  return (
    <div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#0d0f14;flex-direction:column;gap:12px;">
      <div style="font-family:'Bebas Neue',sans-serif;font-size:3rem;letter-spacing:3px;color:#e8eaf0;line-height:1">
        PROD<span style="color:#f5a623">ADMIN</span>
      </div>
      <div style="display:flex;gap:6px;align-items:center">
        <div style="width:6px;height:6px;border-radius:50%;background:#f5a623;animation:sp 1s ease infinite 0s"></div>
        <div style="width:6px;height:6px;border-radius:50%;background:#f5a623;animation:sp 1s ease infinite 0.2s"></div>
        <div style="width:6px;height:6px;border-radius:50%;background:#f5a623;animation:sp 1s ease infinite 0.4s"></div>
      </div>
      <style>{`@keyframes sp{0%,100%{opacity:.2;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}`}</style>
    </div>
  );
}
