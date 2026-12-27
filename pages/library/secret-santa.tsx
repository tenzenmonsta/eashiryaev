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
    // Each crystal is made from a random walk, reflected into six symmetric arms.
    const crystal = () => {
      let x = 0, y = 0;
      const points: [number, number][] = [[x, y]];
      for (let i = 0; i < 13; i++) {
        x += 0.6 + Math.random() * 1.1;
        y = Math.max(0, Math.min(x * 0.48, y + (Math.random() - 0.48) * 1.8));
        points.push([x, y]);
      }
      return points;
    };
    const flakes = Array.from({ length: 42 }, () => ({
      x: Math.random(), y: Math.random(), size: 0.35 + Math.random() * 0.65,
      speed: 0.2 + Math.random() * 0.45, drift: Math.random() * 6.28,
      angle: Math.random() * 6.28, points: crystal(),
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
        context.strokeStyle = "rgba(218, 237, 255, .48)"; context.lineWidth = 0.8;
        for (let arm = 0; arm < 6; arm++) {
          context.rotate(Math.PI / 3);
          for (const sign of [-1, 1]) {
            context.beginPath();
            f.points.forEach(([x, y], i) => i ? context.lineTo(x, y * sign) : context.moveTo(x, y * sign));
            context.stroke();
          }
        }
        context.restore();
        if (!reduced.matches) {
          f.y += f.speed / height; f.x += Math.sin(f.drift + f.y * 8) * 0.00015;
          f.angle += 0.001; if (f.y > 1.04) { f.y = -0.04; f.x = Math.random(); }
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
          <div className={styles.star} aria-hidden="true">✳</div>
          <p className={styles.eyebrow}>МАЛЕНЬКАЯ ЗИМНЯЯ ИСТОРИЯ</p>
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
            {!person ? <>
              <p className={styles.intro}>У каждого сюрприза есть своя история.<br />Выберите, кто вы:</p>
              <div className={styles.choices}>
                <button onClick={() => setPerson("Алина")}>Алина <span>↗</span></button>
                <button onClick={() => setPerson("Егор")}>Егор <span>↗</span></button>
              </div>
            </> : <>
              <p className={styles.intro}>Привет, {person}!</p>
              <div className={styles.message}>
                <p>Итоги игры подводятся <strong>6 декабря в среду</strong>.</p>
                {person === "Алина" && <p className={styles.invitation}>А пока у меня есть идея: Алина, пойдёшь со мной на свидание? ♡<br /><small>Егор</small></p>}
              </div>
              <button className={styles.reset} onClick={() => setPerson(null)}>← Выбрать другого участника</button>
            </>}
          </>}
        </section>
        <p className={styles.footer}>С теплом и немного волшебства ✦</p>
      </div>
    </main>
  </>;
}
