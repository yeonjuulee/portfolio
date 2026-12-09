import { useState } from "react";
import { profile } from "../data/profile";
import { projects } from "../data/projects";
import { useToast } from "../context/ToastContext";
import QuickSummary from "./QuickSummary";
import HeroForm from "./HeroForm";
import "./Hero.css";

// 메인 첫 화면: 좌측 정렬 타이틀 + 오른쪽 선 오브젝트. 프로젝트 부분에 올리면 선이 벌어지며 썸네일이 열립니다.
export default function Hero() {
  const { notify } = useToast();
  const [quick, setQuick] = useState(false);
  const featured = projects.filter((p) => p.featured).sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99)); // 대표 순서는 projects.js 의 featuredOrder

  // "#" 로 둔 링크는 준비 중 토스트만 띄웁니다.
  const soft = (url, label) => (e) => {
    if (url === "#") {
      e.preventDefault();
      notify(`${label} 링크를 준비 중입니다.`);
    }
  };

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <h1 id="hero-title" className="hero__title" translate="no">
          {profile.heroTitle.map((line) => (
            <span key={line} className="hero__line">
              {line}
            </span>
          ))}
        </h1>

        <p className="hero__lead">
          {profile.heroSub.map((line) => (
            <span key={line} className="hero__lead-line">
              {line}
            </span>
          ))}
        </p>

        <div className="hero__actions">
          <button type="button" className="hero__primary" onClick={() => setQuick(true)}>
            빠르게 보기
          </button>
          <div className="hero__docs" role="group" aria-label="서류와 링크">
            <a href={profile.links.resume} target="_blank" rel="noreferrer" onClick={soft(profile.links.resume, "이력서 PDF")}>
              이력서 PDF
            </a>
            <a href={profile.links.cover} target="_blank" rel="noreferrer" onClick={soft(profile.links.cover, "자기소개서 PDF")}>
              자기소개서 PDF
            </a>
            <a href={profile.links.github} target="_blank" rel="noreferrer" onClick={soft(profile.links.github, "GitHub")}>
              GitHub ↗
            </a>
          </div>
        </div>

        <div className="hero__slot" aria-hidden="true" />
        <HeroForm projects={featured} />
      </div>

      {quick && <QuickSummary onClose={() => setQuick(false)} />}
    </section>
  );
}
