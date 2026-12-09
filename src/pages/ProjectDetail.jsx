import { Fragment, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { TransitionLink as Link } from "../components/RouteWave";
import { getProject, getNeighbors } from "../data/projects";
import { useToast } from "../context/ToastContext";
import ImagePlaceholder from "../components/ImagePlaceholder";
import CodeGroups, { SHOW_AI_MARKS } from "../components/CodeGroups";
import { asset } from "../utils/asset";
import "./ProjectDetail.css";


// 기획 · 디자인 · 개발 태그. 섹션을 나누지 않고 과정 안에서 어떤 판단이었는지만 표시합니다.
const TAG_CLASS = { 기획: "p", 디자인: "d", 개발: "v" };
const Tag = ({ name }) => <span className={`tg tg--${TAG_CLASS[name] || "v"}`}>{name}</span>;

// 메인 프로젝트: 제작 과정은 "기획 · 디자인 · 개발 · 개선" 순서로 한 화면에 보여 줍니다. (projects.js 의 planning, trouble)
// 개선 = trouble 항목(문제 → 해결). 기획 내용(planning)이 없는 프로젝트만 트러블 슈팅 탭으로 따로 보여 줍니다.
function ProcessTabs({ project }) {
  const hasPlan = project.planning && project.planning.length > 0;
  const hasTrouble = project.trouble && project.trouble.length > 0;
  const [tab, setTab] = useState(hasPlan ? "plan" : "trouble");
  if (!hasPlan && !hasTrouble) return null;

  const tabs = [
    hasPlan && ["plan", [...new Set(project.planning.map((g) => g.tag)), ...(hasTrouble ? ["개선"] : [])].join(" · ")], // 카드 분류(기획 · 디자인 · 개발 · 개선)를 그대로 탭 이름으로 씁니다
    hasTrouble && !hasPlan && ["trouble", "트러블 슈팅"],
  ].filter(Boolean);

  return (
    <div className="ptabs">
      {tabs.length > 1 && (
      <div className="ptabs__bar" role="tablist" aria-label="제작 과정 보기 방식">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} className={tab === id ? "is-on" : ""} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      )}

      {tab === "plan" && hasPlan && (
        <div className="ptabs__list ptabs__plan" role="tabpanel" id="panel-plan" aria-labelledby="tab-plan">
          {project.planning.map((it, i) => (
            <div className="prow" key={`${it.tag}-${i}`}>
              <div className="prow__cat">
                <span className="prow__no">{String(i + 1).padStart(2, "0")}</span>
                <span className="prow__k">{it.tag}</span>
              </div>
              <div>
                {/* 한 분류에 내용이 여러 개면 items: [{ title, body }, ...] 로 넣습니다. (title/body 하나만 넣어도 됩니다) */}
                {(it.items || [{ title: it.title, body: it.body }]).map((sub) => (
                  <div className="prow__item" key={sub.title}>
                    <h3>{sub.title}</h3>
                    {/* 순서는 제목 > 이미지 > 설명입니다. 이미지는 items 안에 images: [{ src, alt, caption }] 로 넣습니다. 누르면 원본이 새 탭에서 열립니다. */}
                    {/* 이미지와 설명을 번갈아 넣고 싶으면 parts: [{ images, body }, ...] 를 씁니다. 이미지를 넓게 두려면 wideImages: true */}
                    {(sub.parts || [{ images: sub.images, body: sub.body }]).map((blk, bi) => (
                      <Fragment key={bi}>
                        {blk.images && blk.images.length > 0 && (
                          <ul className={`prow__imgs prow__imgs--${Math.min(blk.images.length, 2)}${sub.wideImages ? " prow__imgs--wide" : ""}`}>
                            {blk.images.map((im) => (
                              <li key={im.src}>
                                <figure>
                                  <a href={asset(im.src)} target="_blank" rel="noreferrer" aria-label={`${im.alt} 크게 보기`}>
                                    <img src={asset(im.src)} alt={im.alt} loading="lazy" />
                                  </a>
                                  {im.caption && <figcaption>{im.caption}</figcaption>}
                                </figure>
                              </li>
                            ))}
                          </ul>
                        )}
                        {blk.body && <p>{blk.body}</p>}
                      </Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {hasTrouble && (
            <div className="prow">
              <div className="prow__cat">
                <span className="prow__no">{String(project.planning.length + 1).padStart(2, "0")}</span>
                <span className="prow__k">개선</span>
              </div>
              <div>
                {project.trouble.map((it) => (
                  <div className="prow__item" key={it.title}>
                    <h3>
                      {it.title}
                      {(it.tags || []).map((t) => (
                        <Tag key={t} name={t} />
                      ))}
                    </h3>
                    <div className="pcard--trouble prow__fix">
                      <dl>
                        {[
                          ["문제", it.problem],
                          ["원인", it.cause],
                          ["해결", it.fix, true],
                          ["결과", it.result],
                        ]
                          .filter(([, v]) => v)
                          .map(([k, v, em]) => (
                            <div key={k} className={em ? "is-fix" : ""}>
                              <dt>{k}</dt>
                              <dd>{v}</dd>
                            </div>
                          ))}
                      </dl>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "trouble" && hasTrouble && !hasPlan && (
        <ol className="ptabs__list" role="tabpanel" id="panel-trouble" aria-labelledby="tab-trouble">
          {project.trouble.map((it, i) => (
            <li className="pcard pcard--trouble" key={it.title}>
              <h3>
                <span className="pcard__no">{String(i + 1).padStart(2, "0")}</span>
                {it.title}
                {(it.tags || []).map((t) => (
                  <Tag key={t} name={t} />
                ))}
              </h3>
              <dl>
                {[
                  ["문제", it.problem],
                  ["원인", it.cause],
                  ["해결", it.fix, true],
                  ["결과", it.result],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v, em]) => (
                    <div key={k} className={em ? "is-fix" : ""}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
              </dl>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { notify } = useToast();
  const project = getProject(slug);

  if (!project) return <Navigate to="/" replace />;

  const { prev, next } = getNeighbors(slug);
  const soft = (url, label) => (e) => {
    if (url === "#") {
      e.preventDefault();
      notify(`${label} 링크를 준비 중입니다.`);
    }
  };

  const specs = [
    ["역할", project.role],
    ["인원", project.team],
    ["기간", project.period],
    [
      "사용 기술",
      [
        ...(project.ai || []).map((a) => <span key={a} className="detail__ai">{a}</span>),
        ...project.stack,
      ].reduce((acc, x, i) => (i ? [...acc, " · ", x] : [x]), []).map((x, i) => <Fragment key={i}>{x}</Fragment>),
    ],
  ];

  // 탭이 있는 메인 프로젝트는 개요 → 탭(기획 · 설계 / 트러블 슈팅) → 결과, 그 밖에는 문제 → 해결 → 구현 과정 → 결과 한 흐름입니다.
  const tabbed = !!((project.planning && project.planning.length) || (project.trouble && project.trouble.length));
  const rows = tabbed
    ? []
    : [
        ["개요", project.overview],
        ["문제", project.problem],
        ["해결", project.solution],
        ["구현 과정", project.process],
      ];
  const summary = rows.filter(([, v]) => v);
  const tags = project.summaryTags || {}; // 예: { 문제: ["기획"], 해결: ["기획", "디자인"] }

  return (
    <main id="main" className="detail">
      <div className="container">
        <Link to="/" state={{ scrollTo: "work" }} className="detail__back">
          ← 작업물 목록
        </Link>

        <header className="detail__head">
          <div className="detail__chips">
            <span className="chip chip--ink">{project.categories.join(" · ")}</span>
            <span className="status">
              <span className={`status-dot ${project.status === "완료" ? "" : "wip"}`} aria-hidden="true" />
              {project.status}
            </span>
          </div>
          <h1 className="detail__title" translate="no">
            {project.name}
          </h1>
          <p className="detail__tagline">{project.tagline}</p>

          <div className="detail__links">
            {project.links.demo && (
              <a
                className="btn btn-primary"
                href={project.links.demo}
                target="_blank"
                rel="noreferrer"
                onClick={soft(project.links.demo, "웹사이트")}
              >
                {project.kind === "design" ? "시안 보기" : "웹사이트 보기"} ↗
              </a>
            )}
            {project.links.github && (
              <a
                className="btn btn-ghost"
                href={project.links.github}
                target="_blank"
                rel="noreferrer"
                onClick={soft(project.links.github, "GitHub")}
              >
                GitHub ↗
              </a>
            )}
          </div>
        </header>

        <dl className="detail__specs">
          {specs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <ImagePlaceholder
          className="detail__media"
          ratio="16 / 9"
          src={project.cover || project.thumb}
          alt={`${project.name} 대표 이미지`}
          label="대표 이미지 16:9"
        />

        <section className="detail__block" aria-labelledby="summary-title">
          <h2 id="summary-title" className="detail__h2">
            제작 과정
          </h2>
          {summary.length > 0 && (
          <dl className="detail__summary">
            {summary.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  {(tags[k] || []).map((t) => (
                    <Tag key={t} name={t} />
                  ))}
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          )}
          {tabbed && <ProcessTabs key={project.slug} project={project} />}
        </section>

        {project.code && project.code.length > 0 && (
          <section className="detail__block" aria-labelledby="code-title">
            <h2 id="code-title" className="detail__h2">
              핵심 코드
            </h2>
            {SHOW_AI_MARKS && (
              <p className="detail__hint">
                {project.codeCaption || "기능 단위로 묶고, 묶음마다 직접 작성했는지 AI와 함께 작성했는지 표기했습니다."}
              </p>
            )}
            <CodeGroups groups={project.code} />
          </section>
        )}

        {(project.result || (project.resultImages && project.resultImages.length > 0)) && (
          <section className="detail__block" aria-labelledby="result-title">
            <h2 id="result-title" className="detail__h2">
              결과
            </h2>
            {project.result && <p className={`detail__result${project.result.includes("\n") ? " detail__result--lines" : ""}`}>{project.result}</p>}
            {project.resultImages && project.resultImages.length > 0 && (
              <ul className="detail__gallery">
                {project.resultImages.map((im) => (
                  <li key={im.src}>
                    <figure>
                      <img src={asset(im.src)} alt={im.alt} loading="lazy" decoding="async" />
                      {im.caption && <figcaption>{im.caption}</figcaption>}
                    </figure>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <nav className="detail__nav" aria-label="다른 프로젝트">
          <Link to={`/project/${prev.slug}`}>
            <small>← 이전</small>
            <strong>{prev.name}</strong>
          </Link>
          <Link to={`/project/${next.slug}`}>
            <small>다음 →</small>
            <strong>{next.name}</strong>
          </Link>
        </nav>
      </div>
    </main>
  );
}
