import { useEffect, useRef } from "react";
import "./CoilLayer.css";

// 메인 오브젝트와 같은 방식: 막대(<i>) 여러 개 대신 한 줄의 선이 끊김 없이 감기며 파형을 그립니다.
// 막대 요소는 값(--s 또는 --h)과 강조 상태만 담고(화면에는 보이지 않음), 이 캔버스가 그 값을 읽어 선 하나로 그립니다.
// 강조 색은 이웃 막대로 번지며 먹색(연한 색)에서 남보라로 서서히 바뀝니다.
const BASE_DEFAULT = [201, 199, 246];
const HI = [61, 56, 245];

export default function CoilLayer({
  v = "--s", // 막대 높이를 담은 CSS 변수
  mode = "between", // between: 양 끝까지 / flex: 칸 가운데
  pad = 0,
  base = BASE_DEFAULT,
  baseA = 1,
  hiA = 1,
  flag = "is-hi", // 강조를 뜻하는 막대의 클래스
  blueClass = "", // 컨테이너 전체가 파랗게 바뀌는 경우의 클래스
  reach = 5, // 강조가 번지는 이웃 막대 수
  line = 1.2,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const host = cv.parentElement;
    const ctx = cv.getContext("2d");
    let W = 0;
    let H = 0;
    let raf = 0;
    let visible = true;
    let wC = 0;
    const fit = () => {
      const r = host.getBoundingClientRect();
      W = r.width;
      H = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(W * dpr));
      cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    fit();
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
    });
    io.observe(host);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || !W || !H) return;
      const bars = host.querySelectorAll(":scope > i");
      const N = bars.length;
      if (N < 2) return;
      const hs = new Array(N);
      const fl = new Array(N);
      for (let i = 0; i < N; i += 1) {
        hs[i] = parseFloat(bars[i].style.getPropertyValue(v)) || 0;
        fl[i] = flag && bars[i].classList.contains(flag) ? 1 : 0;
      }
      let blue = 0;
      if (blueClass) {
        blue = host.classList.contains(blueClass) ? 1 : 0;
        wC += (blue - wC) * 0.15;
      }
      const f = parseFloat(host.style.getPropertyValue("--f")) || 0;
      // 이웃 막대로 번지는 강조 정도(삼각 가중 평균)
      const wi = new Array(N);
      for (let i = 0; i < N; i += 1) {
        let a = 0;
        let b = 0;
        for (let d = -reach; d <= reach; d += 1) {
          const j = i + d;
          const wt = 1 - Math.abs(d) / (reach + 1);
          b += wt;
          if (j >= 0 && j < N) a += wt * fl[j];
        }
        wi[i] = Math.min(1, (a / b) * 2.2);
      }
      const X = (t) => (mode === "between" ? (t / (N - 1)) * W : pad + ((t + 0.5) / N) * (W - 2 * pad));
      const dx = mode === "between" ? W / (N - 1) : (W - 2 * pad) / N;
      const cy = H / 2;
      const M = 12;
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = line;
      let prev = null;
      for (let i = 0; i < N - 1; i += 1) {
        for (let m = 0; m < M; m += 1) {
          const q = m / M;
          const t = i + q;
          const hA = hs[i] + (hs[i + 1] - hs[i]) * q;
          const w0 = wi[i] + (wi[i + 1] - wi[i]) * q;
          const w = blueClass ? wC : w0;
          const ph = t * 6.2832;
          const amp = (hA * H) / 2;
          const rx = 0.24 * dx * (1 - f);
          const x = X(t) + rx * Math.cos(ph);
          const y = cy + amp * Math.sin(ph);
          if (prev) {
            const r = Math.round(base[0] + (HI[0] - base[0]) * w);
            const g = Math.round(base[1] + (HI[1] - base[1]) * w);
            const b = Math.round(base[2] + (HI[2] - base[2]) * w);
            ctx.strokeStyle = `rgba(${r},${g},${b},${baseA + (hiA - baseA) * w})`;
            ctx.beginPath();
            ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(x, y);
            ctx.stroke();
          }
          prev = [x, y];
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [v, mode, pad, base, baseA, hiA, flag, blueClass, reach, line]);

  return <canvas ref={ref} className="coil" aria-hidden="true" />;
}
