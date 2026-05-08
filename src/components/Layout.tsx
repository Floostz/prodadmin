// src/components/Layout.tsx
import { JSX } from "solid-js";
import type { Page } from "../App";
import { signOut, user } from "../lib/authStore";
import styles from "./Layout.module.css";

interface Props {
  page: Page;
  setPage: (p: Page) => void;
  children: JSX.Element;
}

const NAV: { id: Page; icon: string; label: string; badge?: string }[] = [
  { id: "dashboard", icon: "◈", label: "Dashboard" },
  { id: "input",     icon: "⊕", label: "Quick Input", badge: "FAST" },
  { id: "upload",    icon: "⊞", label: "Excel Upload" },
  
];

export default function Layout(props: Props) {
  const initials = () => {
    const e = user()?.email ?? "A";
    return e.slice(0, 2).toUpperCase();
  };

  return (
    <div class={styles.root}>
      <aside class={styles.sidebar}>
        <div class={styles.brandSection}>
          <div class={styles.brand}>
            PROD<span class={styles.brandAccent}>ADMIN</span>
          </div>
          <div class={styles.brandSub}>Production System</div>
        </div>

        <nav class={styles.nav}>
          <div class={styles.navSection}>Main Menu</div>
          {NAV.map((n) => (
            <button
              class={`${styles.navItem} ${props.page === n.id ? styles.active : ""}`}
              onClick={() => props.setPage(n.id)}
            >
              <span class={styles.navIconWrap}>{n.icon}</span>
              <span class={styles.navLabel}>{n.label}</span>
              {n.badge && <span class={styles.navBadge}>{n.badge}</span>}
            </button>
          ))}
        </nav>

        <div class={styles.sidebarBottom}>
          <div class={styles.userCard}>
            <div class={styles.avatar}>{initials()}</div>
            <div class={styles.userInfo}>
              <span class={styles.userEmail}>{user()?.email ?? "admin"}</span>
              <span class={styles.userRole}>Admin</span>
            </div>
            <div class={styles.onlineDot} />
          </div>
          <button class={styles.signOutBtn} onClick={() => signOut()}>
            <span>⎋</span> Sign Out
          </button>
        </div>
      </aside>

      <main class={styles.main}>
        {props.children}
      </main>
    </div>
  );
}
