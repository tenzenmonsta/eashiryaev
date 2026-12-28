import Head from "next/head";
import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import styles from "../../styles/SecretSanta.module.css";

function Snowfall() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const context = ctx;
    const surface = el;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0;
    // Independent Gaussian increments form a Brownian path, reflected into six arms.
    const gaussian = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    const crystal = () => {
      let x = 0, y = 0, radius = 0;
      const points: [number, number][] = [[x, y]];
      for (let i = 0; i < 180; i++) {
        x += gaussian(); y += gaussian();
        const r = Math.hypot(x, y), sector = Math.PI / 3;
        let angle = ((Math.atan2(y, x) % sector) + sector) % sector;
        angle = Math.min(angle, sector - angle);
        points.push([r * Math.cos(angle), r * Math.sin(angle)]);
        radius = Math.max(radius, r);
      }
      return points.map(([px, py]) => [px / radius, py / radius] as [number, number]);
    };
    const flakes = Array.from({ length: 28 }, () => ({
      x: Math.random(), y: Math.random(), size: 13 + Math.random() * 20,
      speed: 0.18 + Math.random() * 0.35, drift: Math.random() * 6.28,
      angle: Math.random() * 6.28, points: crystal(), phase: Math.random(),
    }));
    const resize = () => {
      width = window.innerWidth; height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = width * ratio; surface.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = () => {
      context.clearRect(0, 0, width, height);
      flakes.forEach((f) => {
        context.save(); context.translate(f.x * width, f.y * height);
        context.rotate(f.angle); context.scale(f.size, f.size);
        context.strokeStyle = "rgba(215, 225, 238, .38)"; context.lineWidth = 0.025;
        const visible = reduced.matches ? f.points.length : Math.max(2, Math.floor(f.points.length * Math.min(1, f.phase * 2)));
        for (let arm = 0; arm < 6; arm++) {
          context.rotate(Math.PI / 3);
          for (const sign of [-1, 1]) {
            context.beginPath();
            f.points.slice(0, visible).forEach(([x, y], i) => i ? context.lineTo(x, y * sign) : context.moveTo(x, y * sign));
            context.stroke();
          }
        }
        context.restore();
        if (!reduced.matches) {
          f.y += f.speed / height; f.x += Math.sin(f.drift + f.y * 8) * 0.00015;
          f.angle += 0.001; f.phase = Math.min(1, f.phase + 0.002);
          if (f.y > 1.06) { f.y = -0.06; f.x = Math.random(); f.phase = 0; f.points = crystal(); }
        }
      });
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvas} className={styles.snow} aria-hidden="true" />;
}

export default function SecretSanta() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const [person, setPerson] = useState<"Алина" | "Егор" | null>(null);
  const [egorLogin, setEgorLogin] = useState(false);
  const [egorPassword, setEgorPassword] = useState("");
  const [egorError, setEgorError] = useState(false);
  function enterEgor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (egorPassword.trim().toLowerCase() === "moroz") {
      setPerson("Егор"); setEgorLogin(false); setEgorError(false); setEgorPassword("");
    } else setEgorError(true);
  }
  function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.trim().toLowerCase() === "santa") { setUnlocked(true); setError(false); }
    else setError(true);
  }
  return <>
    <Head><title>Тайный Санта</title><meta name="description" content="Маленький зимний сюрприз" /></Head>
    <main className={styles.page}>
      <Snowfall />
      <div className={styles.content}>
        <Link className={styles.back} href="/library">← В библиотеку</Link>
        <section className={styles.card}>
          <h1>Тайный Санта</h1>
          {!unlocked ? <>
            <p className={styles.intro}>Здесь спрятано кое-что особенное.<br />Введите пароль, чтобы войти.</p>
            <form onSubmit={enter} className={styles.form}>
              <label htmlFor="santa-password">Пароль</label>
              <input id="santa-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" placeholder="•••••" />
              {error && <p className={styles.error} role="alert">Не совсем так. Попробуйте ещё раз.</p>}
              <button type="submit">Войти <span>→</span></button>
            </form>
          </> : <>
            {!person && egorLogin ? <>
              <p className={styles.intro}>Введите пароль участника Егора.</p>
              <form onSubmit={enterEgor} className={styles.form}>
                <label htmlFor="egor-password">Пароль Егора</label>
                <input id="egor-password" type="password" value={egorPassword} onChange={(e) => setEgorPassword(e.target.value)} autoComplete="off" placeholder="•••••" />
                {egorError && <p className={styles.error} role="alert">Не совсем так. Попробуйте ещё раз.</p>}
                <button type="submit">Войти <span>→</span></button>
              </form>
              <button className={styles.reset} onClick={() => { setEgorLogin(false); setEgorPassword(""); setEgorError(false); }}>← Выбрать другого участника</button>
            </> : !person ? <>
              <p className={styles.intro}>У каждого сюрприза есть своя история.<br />Выберите, кто вы:</p>
              <div className={styles.choices}>
                <button onClick={() => setPerson("Алина")}>Алина <span>↗</span></button>
                <button onClick={() => setEgorLogin(true)}>Егор <span>↗</span></button>
              </div>
            </> : <>
              <p className={styles.intro}>Привет, {person}!</p>
              <div className={styles.message}>
                {person === "Алина" && <p>Вы дарите подарок <strong>Егору</strong>. Бюджет: <strong>0–100 ₽</strong>.</p>}
                <p>Итоги игры подводятся <strong>6 декабря в среду в ресторане</strong>.</p>
              </div>
              <button className={styles.reset} onClick={() => setPerson(null)}>← Выбрать другого участника</button>
            </>}
          </>}
        </section>
      </div>
    </main>
  </>;
}
