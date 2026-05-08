// src/pages/LoginPage.tsx
import { createSignal } from "solid-js";
import { signIn } from "../lib/authStore";
import styles from "./LoginPage.module.css";

export default function LoginPage() {
  const [email, setEmail] = createSignal("admin@prodadmin.com");
  const [password, setPassword] = createSignal("");
  const [error, setError] = createSignal("");
  const [loading, setLoading] = createSignal(false);

  async function handleLogin(e: Event) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signIn(email(), password());
    } catch {
      setError("Invalid credentials. Check Firebase Auth.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div class={styles.page}>
      {/* LEFT — Company Visual Panel */}
      <div class={styles.visual}>
        {/* Geometric grid background */}
        <div class={styles.gridOverlay} />
  
        {/* Factory SVG Illustration */}
        <div class={styles.illustration}>
          <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg" class={styles.factorySvg}>
            {/* Sky / gradient bg */}
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0d0f14"/>
                <stop offset="100%" stop-color="#1a1e28"/>
              </linearGradient>
              <linearGradient id="amberGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f5a623" stop-opacity="0.9"/>
                <stop offset="100%" stop-color="#c47d0e" stop-opacity="0.6"/>
              </linearGradient>
              <linearGradient id="buildingGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1e2436"/>
                <stop offset="100%" stop-color="#131720"/>
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <filter id="softGlow">
                <feGaussianBlur stdDeviation="6" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            {/* Ground */}
            <rect x="0" y="290" width="480" height="70" fill="#0a0c10"/>
            <rect x="0" y="288" width="480" height="4" fill="#f5a623" opacity="0.3"/>

            {/* Main factory building */}
            <rect x="60" y="160" width="200" height="132" fill="url(#buildingGrad)" rx="2"/>
            <rect x="60" y="158" width="200" height="4" fill="#f5a623" opacity="0.6"/>

            {/* Windows grid on main building */}
            {[0,1,2,3].map(col => [0,1,2].map(row => (
              <rect
                x={80 + col * 44} y={178 + row * 36}
                width="24" height="18" rx="2"
                fill={Math.random() > 0.4 ? "#f5a623" : "#1e2436"}
                opacity={Math.random() > 0.4 ? "0.7" : "0.4"}
              />
            )))}

            {/* Chimneys */}
            <rect x="100" y="100" width="28" height="62" fill="#1a1f2e" rx="3"/>
            <rect x="148" y="118" width="22" height="44" fill="#1a1f2e" rx="3"/>
            <rect x="196" y="108" width="26" height="54" fill="#1a1f2e" rx="3"/>

            {/* Chimney tops */}
            <rect x="97" y="97" width="34" height="8" rx="4" fill="#2a3045"/>
            <rect x="145" y="115" width="28" height="7" rx="3.5" fill="#2a3045"/>
            <rect x="193" y="105" width="32" height="7" rx="3.5" fill="#2a3045"/>

   {/* Smoke animations in <defs> — add inside your existing <defs> block */}
<style>{`
  @keyframes smokeRise {
    0%   { transform: translateY(0px) scale(1);    opacity: 0.55; }
    60%  { transform: translateY(-30px) scale(1.4); opacity: 0.3;  }
    100% { transform: translateY(-60px) scale(1.9); opacity: 0;    }
  }
  .sm1 { animation: smokeRise 3s ease-out infinite; }
  .sm2 { animation: smokeRise 3s ease-out infinite 1s; }
  .sm3 { animation: smokeRise 3s ease-out infinite 2s; }
`}</style>

{/* Chimney 1 smoke (cx≈114) */}
<ellipse class="sm1" cx="114" cy="92" rx="10" ry="12" fill="#2a3045" style="transform-origin: 114px 92px"/>
<ellipse class="sm2" cx="114" cy="92" rx="8"  ry="10" fill="#2a3045" style="transform-origin: 114px 92px"/>
<ellipse class="sm3" cx="114" cy="92" rx="6"  ry="8"  fill="#2a3045" style="transform-origin: 114px 92px"/>

{/* Chimney 2 smoke (cx≈159) */}
<ellipse class="sm1" cx="159" cy="110" rx="8"  ry="10" fill="#2a3045" style="transform-origin: 159px 110px"/>
<ellipse class="sm2" cx="159" cy="110" rx="6"  ry="8"  fill="#2a3045" style="transform-origin: 159px 110px"/>
<ellipse class="sm3" cx="159" cy="110" rx="5"  ry="7"  fill="#2a3045" style="transform-origin: 159px 110px"/>

{/* Chimney 3 smoke (cx≈209) */}
<ellipse class="sm1" cx="209" cy="100" rx="9"  ry="11" fill="#2a3045" style="transform-origin: 209px 100px"/>
<ellipse class="sm2" cx="209" cy="100" rx="7"  ry="9"  fill="#2a3045" style="transform-origin: 209px 100px"/>
<ellipse class="sm3" cx="209" cy="100" rx="5"  ry="7"  fill="#2a3045" style="transform-origin: 209px 100px"/>
            {/* Side building */}
            <rect x="270" y="190" width="130" height="102" fill="url(#buildingGrad)" rx="2"/>
            <rect x="270" y="188" width="130" height="4" fill="#f5a623" opacity="0.4"/>

            {/* Windows side building */}
            {[0,1,2].map(col => [0,1].map(row => (
              <rect
                x={285 + col * 36} y={205 + row * 36}
                width="20" height="15" rx="2"
                fill={Math.random() > 0.5 ? "#f5a623" : "#1e2436"}
                opacity="0.6"
              />
            )))}

            {/* Tall silo tower */}
            <rect x="410" y="140" width="44" height="152" fill="#1a1f2e" rx="4"/>
            <ellipse cx="432" cy="140" rx="22" ry="10" fill="#222840"/>
            <rect x="408" y="138" width="48" height="4" rx="2" fill="#f5a623" opacity="0.5"/>
            {/* Silo bands */}
            {[0,1,2,3].map(i => (
              <rect x="410" y={160 + i * 32} width="44" height="2" fill="#f5a623" opacity="0.15"/>
            ))}

            {/* Conveyor belt structure */}
            <line x1="260" y1="260" x2="410" y2="220" stroke="#2a3045" stroke-width="8" stroke-linecap="round"/>
            <line x1="260" y1="260" x2="410" y2="220" stroke="#f5a623" stroke-width="1.5" stroke-dasharray="8 6" opacity="0.4"/>

            {/* Foreground ground details */}
            <rect x="0" y="292" width="480" height="2" fill="#f5a623" opacity="0.08"/>
            {/* Road lines */}
            {[0,1,2,3,4,5].map(i => (
              <rect x={20 + i * 80} y="310" width="40" height="3" rx="1.5" fill="#2a3045" opacity="0.5"/>
            ))}

            {/* Glowing amber accent lights */}
            <circle cx="114" cy="162" r="4" fill="#f5a623" filter="url(#glow)" opacity="0.9"/>
            <circle cx="209" cy="162" r="3" fill="#f5a623" filter="url(#glow)" opacity="0.8"/>
            <circle cx="432" cy="142" r="5" fill="#f5a623" filter="url(#softGlow)" opacity="0.95"/>

            {/* Warning lights blinking (CSS animated) */}
            <circle cx="432" cy="142" r="8" fill="#f5a623" opacity="0.15" class="pulse"/>

            {/* Foreground fence */}
            {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => (
              <rect x={10 + i * 40} y="280" width="4" height="16" rx="2" fill="#1e2436"/>
            ))}
            <line x1="0" y1="284" x2="480" y2="284" stroke="#2a3045" stroke-width="2"/>

            {/* Stars / particles */}
            {[
              [30,20],[80,40],[150,15],[220,30],[300,10],[370,25],[440,18],[460,50],
              [10,60],[340,55],[400,8],[50,75],[170,65]
            ].map(([x,y]) => (
              <circle cx={x} cy={y} r="1" fill="#e8eaf0" opacity={String(0.2 + Math.random() * 0.4)}/>
            ))}
          </svg>
        </div>

        {/* Brand overlay */}
        <div class={styles.brandOverlay}>
          <div class={styles.brandBadge}>SISTEM PRODUKSI</div>
          <h1 class={styles.brandTitle}>
            PROD<br/><span class={styles.brandAccent}>ADMIN</span>
          </h1>
          <p class={styles.brandTagline}>
            Kontrol produksi harian<br/>lebih cepat, lebih akurat.
          </p>

          <div class={styles.statsRow}>
            <div class={styles.statItem}>
              <span class={styles.statNum}>30+</span>
              <span class={styles.statLabel}>Hari Rekap</span>
            </div>
            <div class={styles.statDivider}/>
            <div class={styles.statItem}>
              <span class={styles.statNum}>3</span>
              <span class={styles.statLabel}>Shift Pantau</span>
            </div>
            <div class={styles.statDivider}/>
            <div class={styles.statItem}>
              <span class={styles.statNum}>0</span>
              <span class={styles.statLabel}>Error Manual</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT — Login Form */}
      <div class={styles.formPanel}>
        <div class={styles.formInner}>
          <div class={styles.formTop}>
            <div class={styles.formLogo}>PA</div>
            <div>
              <h2 class={styles.formTitle}>Selamat Datang</h2>
              <p class={styles.formSub}>Masuk ke dashboard produksi</p>
            </div>
          </div>

          <form onSubmit={handleLogin} class={styles.form}>
            <div class={styles.field}>
              <label class={styles.label}>Email</label>
              <div class={styles.inputWrap}>
                <span class={styles.inputIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input
                  class={styles.input}
                  type="email"
                  value={email()}
                  onInput={(e) => setEmail(e.currentTarget.value)}
                  required
                  placeholder="admin@prodadmin.com"
                />
              </div>
            </div>

            <div class={styles.field}>
              <label class={styles.label}>Password</label>
              <div class={styles.inputWrap}>
                <span class={styles.inputIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  class={styles.input}
                  type="password"
                  value={password()}
                  onInput={(e) => setPassword(e.currentTarget.value)}
                  required
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error() && (
              <div class={styles.errorBox}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
                {error()}
              </div>
            )}

            <button class={styles.btn} type="submit" disabled={loading()}>
              {loading() ? (
                <span class={styles.btnLoading}>
                  <span class={styles.spinner}/> Memproses…
                </span>
              ) : (
                <span>Masuk ke Dashboard <span class={styles.btnArrow}>→</span></span>
              )}
            </button>
          </form>

        

          <div class={styles.formFooter}>
            <span class={styles.footerDot}/>
            <span>ProdAdmin v1.0 BY Rais Studio</span>
            <span class={styles.footerDot}/>
            <span>Spark Plan</span>
            <span class={styles.footerDot}/>
          </div>
        </div>
      </div>
    </div>
  );
}
