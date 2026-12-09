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
    tagline: "화려한 연출보다 서비스의 본질을 먼저 잡습니다",
    caps: [
      {
        name: "스토리텔링과 정보 구조 설계",
        parts: [
          ["방향", "기능을 나열하기보다 사용자가 겪는 문제부터 먼저 체감하도록 흐름을 잡습니다."],
          ["실행", "문제 공감에서 해결 과정으로 이어지는 스토리와 화면 구조를 직접 설계합니다."],
        ],
      },
      {
        name: "마이크로 인터랙션과 사용성",
        parts: [
          ["방향", "정적인 이미지나 글만으로 작동 흐름이 전달되지 않는 기능은 직접 조작하게 만듭니다."],
          ["실행", "버튼 입력이나 단계 전환 시뮬레이션으로 사용자가 흐름을 바로 이해하게 구성합니다."],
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
    tagline: "개발 전에 구조와 시각 톤을 먼저 정합니다",
    caps: [
      {
        name: "일관된 톤과 시각 규칙",
        parts: [
          ["방향", "화면과 섹션이 전환되어도 동일한 시각 규칙과 브랜드 인상이 이어지게 맞춥니다."],
          ["실행", "컬러 시스템, 타이포그래피, 내비게이션 규칙을 먼저 정의해 전체 화면에 일관되게 적용합니다."],
        ],
      },
      {
        name: "웹 접근성",
        parts: [
          ["방향", "다양한 입력 환경과 시력을 가진 사용자도 막힘 없이 탐색할 수 있는 화면을 지향합니다."],
          ["실행", "텍스트와 배경의 명도 대비 기준을 확인하고, 키보드 조작과 명확한 시맨틱 구조를 반영합니다."],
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
    tagline: "메인 AI는 기능 구현, 보조 AI는 검토와 정리",
    caps: [
      {
        name: "AI 역할 분담",
        parts: [
          ["방향", "수정을 한꺼번에 요청해 변경 사항이 누락되는 일을 막기 위해 작업 단위를 분리합니다."],
          ["실행", "컴포넌트 단위로 범위를 나누고 보조 AI로 요구사항을 정리한 뒤 메인 AI로 구현합니다."],
        ],
      },
      {
        name: "시안 중심의 제작 과정",
        parts: [
          ["방향", "구현 전에 시안을 먼저 받아 직접 보고 고치면, 완성 화면과의 차이를 줄일 수 있습니다."],
          ["실행", "요구 → 시안 제작 → 수정 → 구현 순서로, Claude 캔버스에서 시안을 받고 수정까지 마친 뒤 웹으로 옮깁니다."],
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
    tagline: "1차 구현에 안주하지 않고 실제 사용 기준으로 다듬습니다",
    caps: [
      {
        name: "사용자 시점 점검",
        parts: [
          ["방향", "제작자의 익숙한 시선에서 벗어나 서비스를 처음 접하는 사용자의 이해도를 점검합니다."],
          ["실행", "타깃 페르소나 시점으로 전체 흐름을 검증하고, 헷갈리는 지점에 안내와 설명을 보완합니다."],
        ],
      },
      {
        name: "입력 처리와 해상도 대응",
        parts: [
          ["방향", "기기별 입력 방식이나 화면 크기 차이로 동작이 어긋나지 않게 예외 상황을 제어합니다."],
          ["실행", "스크롤 관성과 중복 입력을 이벤트 간격으로 걸러내고, 상대 단위로 다양한 해상도에 대응합니다."],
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
