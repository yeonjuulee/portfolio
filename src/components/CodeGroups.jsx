import { useRef, useState } from "react";
import { asset } from "../utils/asset";
import "./CodeGroups.css";

// 코드를 "한 덩어리"가 아니라 기능 단위 묶음으로 보여주고, 묶음마다 출처(직접 작성 / AI 보완)를 표기합니다.
// 출처 표기(AI 보완 강조 버튼 · 직접 작성/AI 보완 칩 · 개수 문구 · 코드 설명 문구)는 지금 숨겨 둡니다.
// 다시 보이게 하려면 아래 값을 true 로 바꾸면 됩니다. (데이터의 ai 값과 codeCaption 은 그대로 남아 있습니다.)
export const SHOW_AI_MARKS = false;

export default function CodeGroups({ groups }) {
  const [showAi, setShowAi] = useState(false);
  const aiCount = groups.filter((g) => g.ai).length;

  return (
    <div className="cgs">
      {SHOW_AI_MARKS && (
      <div className="cgs__bar">
        <button
          type="button"
          className="cgs__toggle"
          aria-pressed={showAi}
          onClick={() => setShowAi((v) => !v)}
        >
          <span aria-hidden="true" />
          AI 보완 부분 강조
        </button>
        <p>
          코드 묶음 {groups.length}개 중 직접 작성 {groups.length - aiCount} · AI 보완 {aiCount}
        </p>
      </div>
      )}

      {groups.map((g, i) => (
        <CodeGroup key={g.title} g={g} index={i} showAi={showAi} />
      ))}
    </div>
  );
}

// 코드 패널(왼쪽)과 결과 영상(오른쪽 10%). 영상에 마우스를 올리거나 포커스하면 코드가 왼쪽으로 밀리고 영상이 넓어집니다.
// g.video 가 비어 있으면 회색 자리표시만 보이고, 파일 경로를 넣으면 영상이 재생됩니다. (예: video: "/video/code/nop-slider.mp4")
function CodeGroup({ g, index, showAi }) {
  const ref = useRef(null);
  const timer = useRef(null);

  // 마우스를 올리거나 포커스할 때만 재생합니다. 올릴 때마다 처음부터 보여 줍니다(어느 장면부터 시작하는지 헷갈리지 않도록).
  // 칸이 넓어지는 모션(약 0.5초)이 끝난 뒤 재생을 시작해, 앞부분을 놓치지 않게 합니다.
  const start = () => {
    const v = ref.current;
    if (!v) return;
    clearTimeout(timer.current);
    v.pause();
    v.currentTime = 0;
    timer.current = setTimeout(() => v.play().catch(() => {}), 500);
  };
  const stop = () => {
    clearTimeout(timer.current);
    const v = ref.current;
    if (!v) return;
    v.pause();
    // 칸이 닫힌 뒤에는 첫 장면으로 되돌려, 평소에 보이는 일부가 늘 같은 장면이 되게 합니다.
    timer.current = setTimeout(() => { if (v.paused) v.currentTime = 0.1; }, 700);
  };
  // 마우스가 없는 기기(터치)에서는 눌러서 재생/정지합니다.
  const tapToggle = () => {
    const v = ref.current;
    if (!v || !window.matchMedia || !window.matchMedia("(hover: none)").matches) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <article className={`cg${SHOW_AI_MARKS && g.ai && showAi ? " is-ai" : ""}${g.video ? "" : " cg--novideo"}`}>
      <header className="cg__head">
        <h3>
          <span>{index + 1}</span>
          {g.title}
        </h3>
        {SHOW_AI_MARKS && <span className={`chip ${g.ai ? "chip--ai" : "chip--ink"}`}>{g.ai ? "AI 보완" : "직접 작성"}</span>}
      </header>
      <div className="cg__row">
        <div className="cg__panel">
          <pre className="cg__code" tabIndex={0} role="region" aria-label={`${g.title} 코드`}>
            <code>{g.lines.join("\n")}</code>
          </pre>
        </div>

        {/* 영상이 없으면 영상 칸 없이 코드만 보여 줍니다. */}
        {g.video && (
          <div
            className="cg__vid"
            tabIndex={0}
            role="button"
            aria-label={`${g.title} 결과 영상 보기`}
            onMouseEnter={start}
            onMouseLeave={stop}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && start()}
            onBlur={stop}
            onClick={tapToggle}
          >
            <div className="cg__frame">
              <video ref={ref} src={asset(g.video) + "#t=0.1"} style={g.peek ? { objectPosition: g.peek } : undefined} muted loop playsInline preload="metadata" />
            </div>
          </div>
        )}
      </div>
      {g.problem && g.fix && (
        <div className="cg__pf">
          <section>
            <h4>문제</h4>
            <p>{g.problem}</p>
          </section>
          <span className="cg__pf-arrow" aria-hidden="true">→</span>
          <section>
            <h4>해결</h4>
            <p>{g.fix}</p>
          </section>
        </div>
      )}
      {!g.problem && (g.why || g.limit) && (
        <dl className="cg__notes">
          {g.why && (
            <div>
              <dt>핵심 판단</dt>
              <dd>{g.why}</dd>
            </div>
          )}
          {g.limit && (
            <div>
              <dt>한계와 개선</dt>
              <dd>{g.limit}</dd>
            </div>
          )}
        </dl>
      )}
    </article>
  );
}
