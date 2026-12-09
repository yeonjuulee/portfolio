import { useEffect, useRef } from "react";
import { TransitionLink as Link } from "./RouteWave";
import { asset } from "../utils/asset";

// 메인 오브젝트: 두 큰 원(대표 프로젝트 2개)이 굵은 허리로 이어진 하나의 선 형태.
// 프로젝트 부분에 올리면 그 부분의 선이 위아래로 벌어지며 썸네일이 열리고, 나머지 선은 밀려납니다.
const RW = 0.62;
const NRING = 38;
const LOBE = [0.78, 0.28]; // 0번(위쪽 큰 원), 1번(아래쪽 큰 원)
const SHORT = { oreum: "사회복귀 브릿지 서비스 웹사이트", nop: "실시간 바가지 방지 웹 서비스" };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (q) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
const yF = (i) => -1 + 2 * LOBE[i];
const owner = (s) => (s >= 0.54 ? 0 : 1);

// 윤곽(반지름) 제어점을 부드럽게 잇는 단조 에르미트 보간
const CP = [[0, 0.07], [0.12, 0.56], [0.28, 1], [0.42, 0.74], [0.54, 0.54], [0.66, 0.74], [0.78, 1], [0.88, 0.56], [1, 0.07]];
const SL = (() => {
  const d = [];
  for (let i = 0; i < CP.length - 1; i += 1) d.push((CP[i + 1][1] - CP[i][1]) / (CP[i + 1][0] - CP[i][0]));
  return CP.map((_, i) => (i === 0 ? d[0] : i === CP.length - 1 ? d[d.length - 1] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
})();
function prof(s0) {
  const s = clamp(s0, 0, 1);
  let i = 0;
  while (i < CP.length - 2 && s > CP[i + 1][0]) i += 1;
  const x0 = CP[i][0];
  const h = CP[i + 1][0] - x0;
  const t = (s - x0) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * CP[i][1] + (t3 - 2 * t2 + t) * h * SL[i] + (-2 * t3 + 3 * t2) * CP[i + 1][1] + (t3 - t2) * h * SL[i + 1];
}
// 링은 곡선 길이 기준으로 고르게 배치
const RS = (() => {
  const N = 600;
  const L = [0];
  let acc = 0;
  let prev = prof(0);
  for (let i = 1; i <= N; i += 1) {
    const r = prof(i / N);
    acc += Math.hypot(2 / N, (r - prev) * RW);
    L.push(acc);
    prev = r;
  }
  const out = [];
  for (let k = 0; k < NRING; k += 1) {
    const tg = ((k + 0.5) / NRING) * acc;
    let j = 1;
    while (j < N && L[j] < tg) j += 1;
    out.push(j / N);
  }
  return out;
})();
const ACCK = LOBE.map((ls) => {
  let b = 0;
  let bd = 9;
  RS.forEach((s, k) => {
    if (Math.abs(s - ls) < bd) {
      bd = Math.abs(s - ls);
      b = k;
    }
  });
  return b;
});

export default function HeroForm({ projects }) {
  const wrap = useRef(null);
  const cv = useRef(null);
  const disc = useRef(null);
  const cap = useRef(null);
  const links = useRef([]);
  const items = projects.slice(0, 2);

  useEffect(() => {
    const el = wrap.current;
    const canvas = cv.current;
    const discEl = disc.current;
    const capEl = cap.current;
    const sec = el.closest("section") || el.parentElement;
    const ctx = canvas.getContext("2d");
    const RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let mob = false;
    let G = { cx: 0, cy: 0, S: 0 };
    let hov = -1; // 지금 가리키는 프로젝트
    let hovL = 0; // 열려 있는(또는 열리는) 프로젝트
    let gv = 0; // 열림 정도 0~1
    const hz = [0, 0];
    let raf = 0;
    let visible = true;
    let intent = 0;
    let touch = false;
    const T0 = performance.now();
    let last = T0;
    const pulses = [];
    let nextP = 1.5;

    const lobeY = (i) => G.cy - yF(i) * G.S * Math.cos(0.3);
    const hit = (x, y) => {
      for (let i = 0; i < 2; i += 1) if (Math.abs(x - G.cx) < RW * G.S && Math.abs(y - lobeY(i)) < 0.4 * G.S) return i;
      return -1;
    };

    function placeCap() {
      const w = capEl.offsetWidth || 200;
      const h = capEl.offsetHeight || 90;
      if (mob) {
        capEl.style.left = "0px";
        capEl.style.top = `${Math.min(H - h - 4, G.cy + G.S * 1.28)}px`;
      } else {
        capEl.style.left = `${Math.min(W - w - 8, G.cx + RW * G.S * 1.35)}px`;
        capEl.style.top = `${lobeY(hovL) - h / 2}px`;
      }
    }
    function fit() {
      const r = el.getBoundingClientRect();
      W = r.width;
      H = r.height;
      mob = window.innerWidth <= 900;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      G = mob ? { cx: W / 2, cy: H * 0.4, S: Math.min(H * 0.32, W * 0.36) } : { cx: W * 0.66, cy: H * 0.51, S: H * 0.36 };
      const R = RW * G.S * 1.55;
      discEl.style.width = `${R}px`;
      discEl.style.height = `${R * 0.62}px`;
      discEl.style.left = `${G.cx}px`;
      placeCap();
    }

    function proj(x, y, z) {
      const cp = Math.cos(0.3);
      const sp = Math.sin(0.3);
      const yy = y * cp - z * sp;
      const zz = y * sp + z * cp;
      const p = 4 / (4 - zz * 0.9);
      return [G.cx + x * G.S * p, G.cy - yy * G.S * p];
    }

    // 썸네일과 캡션은 "열려 있는(또는 열리는)" 프로젝트(hovL)에 맞춥니다.
    // 다른 프로젝트로 옮겨 갈 때 새 내용이 이전 자리에 먼저 보이지 않도록, 이전 것이 닫힌 뒤 hovL 이 바뀔 때만 갈아 끼웁니다.
    let painted = -1;
    function paint() {
      if (painted === hovL) return;
      painted = hovL;
      capEl.querySelector("b").textContent = items[hovL].name;
      capEl.querySelector("span").textContent = SHORT[items[hovL].slug] || items[hovL].tagline;
      discEl.querySelectorAll("img").forEach((im, j) => im.classList.toggle("is-on", j === hovL));
    }

    function draw(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = RM ? 3 : (now - T0) / 1000;
      // 프레임 속도와 무관한 시간 기반 보간
      const on = hov >= 0 && hov === hovL;
      const k = RM ? 1 : 1 - Math.exp(-dt * (on ? 10 : 14));
      gv += ((on ? 1 : 0) - gv) * k;
      if (hov >= 0 && hov !== hovL && gv < 0.03) hovL = hov; // 열린 쪽이 먼저 닫힌 뒤 다음 프로젝트가 열림
      paint();
      const show = on && gv > 0.35;
      capEl.classList.toggle("is-on", show);
      discEl.classList.toggle("is-on", show);
      for (let i = 0; i < 2; i += 1) hz[i] += ((hov === i ? 1 : 0) - hz[i]) * (RM ? 1 : 1 - Math.exp(-dt * 6));
      if (!RM && t > nextP) {
        nextP = t + 4.6;
        pulses.push(t);
      }
      while (pulses.length && t - pulses[0] > 4) pulses.shift();

      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      const gap = 0.56 * gv;
      const yc = yF(hovL);
      // 겹친 원이 아니라 아래 끝에서 위 끝까지 이어진 한 줄의 선이 38바퀴 감겨 형태를 만듭니다.
      const PPT = 40;
      const NP = (NRING - 1) * PPT;
      const pts = [];
      for (let i = 0; i <= NP; i += 1) {
        const u = i / PPT;
        const k0 = Math.min(Math.floor(u), NRING - 2);
        const s = RS[k0] + (RS[k0 + 1] - RS[k0]) * (u - k0);
        const own = owner(s);
        const sel = hov === own;
        const pr = prof(s);
        const ru = ease(clamp((t - 0.15 - s * 0.9) / 1.1, 0, 1));
        const yw0 = -1 + 2 * s;
        const dd = yw0 - yc;
        const yw = yw0 + gap * 0.5 * Math.tanh(dd / 0.05);
        let r = RW * pr * ru * (1 + 0.05 * Math.sin(s * 14 - t * 2) + 0.04 * hz[own] * (sel ? 1 : 0));
        for (const p0 of pulses) {
          const age = t - p0;
          const yp = -1.15 + age * 1.5;
          r *= 1 + 0.28 * Math.exp(-Math.pow((yw - yp) / 0.16, 2)) * Math.exp(-age * 0.5);
        }
        const ang = u * 6.2832 + t * 0.18 + 0.3 * Math.sin(u * 0.4 + t * 0.1);
        const w0 = (0.35 + 0.65 * (1 - clamp(pr, 0, 1))) * Math.pow(Math.sin(Math.PI * clamp(s, 0.02, 0.98)), 0.7) * clamp(pr * 2.2, 0.15, 1);
        const tx = 0.2 * w0 * Math.cos(u * 0.43 + t * 0.2);
        const tz = 0.26 * w0 * Math.sin(u * 0.5 + t * 0.25);
        const cx_ = Math.cos(tx);
        const sx_ = Math.sin(tx);
        const cz_ = Math.cos(tz);
        const sz_ = Math.sin(tz);
        const x0 = Math.cos(ang) * r;
        const z0 = Math.sin(ang) * r;
        const y1 = -z0 * sx_;
        const z1 = z0 * cx_;
        const x2 = x0 * cz_ - y1 * sz_;
        const y2 = x0 * sz_ + y1 * cz_;
        const p = proj(x2, yw + y2, z1);
        pts.push([p[0], p[1], 1 - gv * Math.exp(-Math.pow(dd / 0.045, 2)), own, sel, u]);
      }
      const CH = 2;
      for (let c = 0; c * CH < NP; c += 1) {
        const i0 = c * CH;
        const i1 = Math.min(i0 + CH, NP);
        const m = pts[(i0 + i1) >> 1];
        const vis = m[2];
        if (vis < 0.02) continue;
        // 두 큰 원 자리 둘레 2~3바퀴는 먹색에서 남보라로 서서히 번집니다.
        const w = Math.max(Math.exp(-Math.pow((m[5] - ACCK[0]) / 1.5, 2)), Math.exp(-Math.pow((m[5] - ACCK[1]) / 1.5, 2)));
        const base = (0.12 + (0.3 * m[5]) / NRING) * (m[4] ? 1.5 : 1);
        const cr = Math.round(15 + (61 - 15) * w);
        const cg = Math.round(16 + (56 - 16) * w);
        const cb = Math.round(32 + (245 - 32) * w);
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(base + (0.62 + 0.3 * hz[m[3]] - base) * w) * vis})`;
        ctx.lineWidth = 1 + 0.6 * w + 0.5 * w * hz[m[3]];
        ctx.beginPath();
        ctx.moveTo(pts[i0][0], pts[i0][1]);
        for (let i = i0 + 1; i <= i1; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
      discEl.style.opacity = String(clamp((gv - 0.3) / 0.35, 0, 1));
      discEl.style.top = `${lobeY(hovL)}px`;
      if (!mob) capEl.style.top = `${lobeY(hovL) - (capEl.offsetHeight || 90) / 2}px`;
    }

    // ── 상호작용 ──
    const setHov = (i) => {
      clearTimeout(intent);
      if (hov === i) return;
      hov = i;
      el.dataset.hov = i;
      sec.style.cursor = i >= 0 ? "pointer" : "";
      if (RM) {
        if (hov >= 0) hovL = hov;
        draw(performance.now());
      }
    };
    const local = (e) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const onMove = (e) => {
      touch = e.pointerType === "touch";
      if (touch) return;
      const [x, y] = local(e);
      const z = hit(x, y);
      if (z === hov) {
        clearTimeout(intent);
        return;
      }
      clearTimeout(intent);
      if (z < 0) setHov(-1); // 영역을 벗어나면 바로 닫기
      else if (hov >= 0) setHov(z);
      else intent = setTimeout(() => setHov(z), RM ? 0 : 60); // 지나치는 커서에는 반응하지 않도록 짧게 대기
    };
    const onLeave = () => setHov(-1);
    const onClick = (e) => {
      const [x, y] = local(e);
      const z = hit(x, y);
      if (z < 0) return;
      if (touch && hov !== z) {
        setHov(z); // 터치: 첫 탭은 열기, 같은 곳을 다시 탭하면 이동
        return;
      }
      pulses.push((performance.now() - T0) / 1000);
      links.current[z]?.click();
    };
    const onDown = (e) => {
      if (e.pointerType !== "touch") return;
      const [x, y] = local(e);
      if (hit(x, y) < 0) setHov(-1); // 터치: 바깥을 누르면 닫기
    };
    sec.addEventListener("pointermove", onMove);
    sec.addEventListener("pointerleave", onLeave);
    sec.addEventListener("click", onClick);
    sec.addEventListener("pointerdown", onDown);

    // 크기 변화는 다음 프레임에 처리해, 같은 프레임 안에서 다시 크기를 재는 "ResizeObserver loop" 경고를 피합니다.
    let roRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(roRaf);
      roRaf = requestAnimationFrame(() => {
        fit();
        if (RM) draw(performance.now());
      });
    });
    ro.observe(el);
    fit();
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      last = performance.now();
    });
    io.observe(el);
    const loop = (now) => {
      if (visible) draw(now);
      raf = requestAnimationFrame(loop);
    };
    if (RM) draw(performance.now());
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(intent);
      ro.disconnect();
      cancelAnimationFrame(roRaf);
      io.disconnect();
      sec.removeEventListener("pointermove", onMove);
      sec.removeEventListener("pointerleave", onLeave);
      sec.removeEventListener("click", onClick);
      sec.removeEventListener("pointerdown", onDown);
      sec.style.cursor = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="hform" ref={wrap} role="group" aria-label="대표 프로젝트">
      <canvas ref={cv} aria-hidden="true" />
      <div className="hform__disc" ref={disc} aria-hidden="true">
        {items.map((p) => (
          <img key={p.slug} src={asset(p.thumb || p.cover)} alt="" />
        ))}
      </div>
      <div className="hform__cap" ref={cap} aria-hidden="true">
        <i />
        <b translate="no" />
        <span />
      </div>
      {/* 키보드 이동용(화면에는 보이지 않음) */}
      {items.map((p, i) => (
        <Link
          key={p.slug}
          to={`/project/${p.slug}`}
          className="hform__sr"
          ref={(n) => {
            links.current[i] = n;
          }}
          onFocus={() => {
            if (wrap.current) wrap.current.dataset.focus = i;
          }}
        >
          {p.name} 상세 프로젝트 보기
        </Link>
      ))}
    </div>
  );
}
