import { useEffect, useRef } from "react";
import { TransitionLink as Link } from "./RouteWave";
import "./Approach.css";

// Skill 섹션을 합친 "일하는 방식". 기획 · 설계 · 구현 · 개선 네 단계 카드에
// 단계별 역량(방향 · 실행)과 근거 프로젝트를 담았습니다. slug 는 projects.js 와 같아야 합니다.
// caps[].parts : [라벨, 문장] 쌍. 한 줄씩 나뉘어 보입니다.
const STEPS = [
  {
    mark: "기획",
    title: "사용자와 목적을 먼저 정의한다",
    tagline: "화려한 연출보다 서비스의 핵심 가치를 먼저 잡습니다",
    caps: [
      {
        name: "스토리텔링과 정보 구조 설계",
        parts: [
          ["방향", "기능만 나열하기보다, 사용자가 겪는 불편함부터 공감할 수 있게 흐름을 잡습니다."],
          ["실행", "문제 공감에서 해결 과정으로 자연스럽게 이어지도록 이야기 흐름과 화면 배치를 직접 설계합니다."],
        ],
      },
      {
        name: "마이크로 인터랙션과 사용성",
        parts: [
          ["방향", "정적인 이미지나 글만으로 이해하기 어려운 기능은 사용자가 직접 눌러보게 만듭니다."],
          ["실행", "버튼 클릭이나 단계별 화면 전환을 직접 체험하게 만들어, 작동 방식을 한눈에 이해할 수 있게 구성합니다."],
        ],
      },
    ],
    evidence: [
      { slug: "oreum", label: "Oreum" },
      { slug: "nop", label: "NOP!" },
    ],
  },
  {
    mark: "설계",
    title: "정보 구조와 화면 흐름을 시각 체계로 옮긴다",
    tagline: "개발에 들어가기 전에 전체 뼈대와 디자인 톤을 먼저 정합니다",
    caps: [
      {
        name: "일관된 톤과 시각 규칙",
        parts: [
          ["방향", "화면이 바뀌어도 통일된 디자인 규칙과 브랜드 느낌이 이어지도록 맞춥니다."],
          ["실행", "색상, 폰트, 메뉴 이동 규칙을 먼저 정해두고 모든 페이지에 일관되게 적용합니다."],
        ],
      },
      {
        name: "웹 접근성",
        parts: [
          ["방향", "시력이 약하거나 마우스 사용이 어려운 사용자도 불편함 없이 볼 수 있는 화면을 만듭니다."],
          ["실행", "글자와 배경의 색상 대비를 뚜렷하게 맞추고, 키보드만으로도 메뉴 이동이 가능하도록 구조화합니다."],
        ],
      },
    ],
    evidence: [
      { slug: "oreum", label: "Oreum" },
      { slug: "lookback", label: "LOOK BACK" },
    ],
  },
  {
    mark: "구현",
    title: "AI와의 역할 분담으로 개발 효율을 높인다",
    tagline: "메인 AI는 코딩 구현, 보조 AI는 기획 정리와 검토",
    caps: [
      {
        name: "AI 역할 분담",
        parts: [
          ["방향", "수정을 한꺼번에 요청해 내용이 누락되는 일을 막기 위해 작업 단위를 작게 나눕니다."],
          ["실행", "기능 단위로 범위를 쪼개고, 보조 AI로 요구사항을 명확히 정리한 뒤 메인 AI로 코드를 구현합니다."],
        ],
      },
      {
        name: "시안 중심의 제작 과정",
        parts: [
          ["방향", "바로 코딩하기 전에 시안을 먼저 눈으로 보고 고치면, 결과물과의 차이를 줄일 수 있습니다."],
          ["실행", "'요구사항 정리 → 시안 제작 → 수정 → 코딩' 순서로, Claude에서 먼저 시안을 확인하고 다듬은 뒤 실제 웹으로 옮깁니다."],
        ],
      },
    ],
    evidence: [
      { slug: "nop", label: "NOP!" },
      { slug: "oreum", label: "Oreum" },
    ],
  },
  {
    mark: "개선",
    title: "사용자 입장에서 직접 써보고 고친다",
    tagline: "1차 완성에 그치지 않고 실제 쓰는 사람 기준으로 다듬습니다",
    caps: [
      {
        name: "사용자 시점 점검",
        parts: [
          ["방향", "만든 사람의 익숙한 시선에서 벗어나, 처음 보는 사람도 쉽게 이해할 수 있는지 점검합니다."],
          ["실행", "실제 타깃 사용자 입장에서 처음부터 끝까지 써보며, 헷갈리는 부분에 안내 문구와 설명을 보완합니다."],
        ],
      },
      {
        name: "입력 처리와 해상도 대응",
        parts: [
          ["방향", "기기나 화면 크기가 달라져도 디자인이 깨지거나 버튼이 오작동하지 않게 막습니다."],
          ["실행", "빠른 스크롤이나 연속 클릭으로 생기는 오류를 막고, 화면 크기에 맞춰 비율이 유동적으로 변하도록 작업합니다."],
        ],
      },
    ],
    evidence: [
      { slug: "oreum", label: "Oreum · 휠 관성" },
      { slug: "bingsu", label: "氷水 · 해상도 대응" },
    ],
  },
];

const TOOLS = ["HTML / CSS", "JavaScript", "React", "p5.js", "Figma", "Git / GitHub", "AI 도구 (메인 · 보조)"];

export default function Approach() {
  const rootRef = useRef(null);
  const headRef = useRef(null);

  // 제목 영역 높이를 CSS 변수로 알려 카드가 그 아래에 쌓이게 합니다.
  useEffect(() => {
    const head = headRef.current;
    const root = rootRef.current;
    if (!head || !root) return undefined;
    const set = () => root.style.setProperty("--ap-hh", `${head.offsetHeight}px`);
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);

  // 쌓이는 구간에서는 휠을 한 번 굴리면 다음(이전) 카드가 자리를 잡는 위치까지 부드럽게 붙습니다.
  // 카드가 쌓이지 않는 화면(작은 화면)이나 동작 줄이기 설정에서는 쓰지 않습니다.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return undefined;
    const list = root.querySelector(".approach__list");
    const steps = Array.from(root.querySelectorAll(".step"));
    let busy = false;
    let lastWheel = 0;
    let to = 0;

    // 각 카드가 쌓이는 자리를 잡는 스크롤 위치
    const stops = () => {
      const gap = parseFloat(window.getComputedStyle(list).rowGap) || 0;
      const base = list.getBoundingClientRect().top + window.scrollY;
      let acc = 0;
      return steps.map((el) => {
        const p = base + acc - parseFloat(window.getComputedStyle(el).top);
        acc += el.offsetHeight + gap;
        return Math.round(p);
      });
    };
    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 2) return;
      if (window.getComputedStyle(steps[0]).position !== "sticky") return;
      const now = performance.now();
      const y = window.scrollY;
      const p = stops();
      const first = p[0];
      const last = p[p.length - 1];
      const down = e.deltaY > 0;
      const inside = down ? y >= first - 40 && y < last - 4 : y > first + 4 && y <= last + 40;
      if (!inside) {
        lastWheel = now;
        return;
      }
      e.preventDefault();
      if (busy || now - lastWheel < 120) {
        lastWheel = now;
        return;
      }
      lastWheel = now;
      const target = down ? p.find((v) => v > y + 4) : [...p].reverse().find((v) => v < y - 4);
      if (target === undefined) return;
      busy = true;
      window.scrollTo({ top: target, behavior: "smooth" });
      window.clearTimeout(to);
      to = window.setTimeout(() => {
        busy = false;
      }, 650);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.clearTimeout(to);
    };
  }, []);

  return (
    <section id="approach" className="section" aria-labelledby="approach-title" ref={rootRef}>
      <div className="container">
        <div className="approach__head" ref={headRef}>
          <div className="approach__side">
            <h2 id="approach-title" className="sec-title">
              Approach <span>02</span>
            </h2>
            <p className="section-lead">
              기획에서 개선까지,
              <br />
              한 흐름으로 일합니다
            </p>
          </div>
        </div>

        <div className="approach__body">
          <ol className="approach__list">
            {STEPS.map((s, i) => (
              <li className="step card" key={s.mark} style={{ "--i": i }}>
                <span className="step__no" aria-hidden="true">
                  {s.mark}
                </span>
                <div>
                  <h3 className="step__title">
                    <span className="sr-only">{s.mark}. </span>
                    {s.title}
                  </h3>
                  <p className="step__tag">{s.tagline}</p>

                  <div className="step__caps">
                    {s.caps.map((c) => (
                      <div className="cap" key={c.name}>
                        <h4>{c.name}</h4>
                        {c.parts.map(([label, text]) => (
                          <p key={label}>
                            <b>{label}</b> {text}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>

                  <div className="step__ev">
                    <span>근거 프로젝트</span>
                    {s.evidence.map((e) => (
                      <Link key={e.slug + e.label} to={`/project/${e.slug}`} className="step__chip">
                        {e.label} <i aria-hidden="true">↗</i>
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            ))}
            {/* 마지막 카드도 고정되도록 남겨 두는 스크롤 여유. 끝나면 제목과 카드가 함께 올라갑니다. */}
            <li className="approach__room" aria-hidden="true" />
          </ol>
        </div>

        <div className="approach__tools">
          <span>사용 도구</span>
          <ul>
            {TOOLS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
