import { useRef, useState } from "react";
import { asset } from "../utils/asset";
import ImagePlaceholder from "./ImagePlaceholder";
import "./ScreenViewer.css";

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

// 화면 시안. 영상(screenVideo)이 있으면 영상 하나 + 장면 버튼, 없으면 화면 한 장만 보여 줍니다.
//  screenVideo: { src, poster?, chapters: [{ label, time(초) }] }
export default function ScreenViewer({ project }) {
  const video = project.screenVideo;
  return video && video.src ? <VideoView video={video} name={project.name} /> : <GalleryView project={project} />;
}

function VideoView({ video, name }) {
  const ref = useRef(null);
  const [now, setNow] = useState(0);
  const chapters = video.chapters || [];
  // 평소에는 재생바 없이 소리 없이 자동 반복 재생합니다. "동작 줄이기" 설정이면 자동 재생 대신 재생바를 보여 줍니다.
  const [reduce] = useState(() => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // 지금 재생 위치가 속한 장면 번호
  let active = 0;
  chapters.forEach((c, i) => {
    if (now >= c.time) active = i;
  });

  const jump = (t) => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = t;
    v.play().catch(() => {});
  };

  return (
    <div className="sv">
      <div className="gray-box sv__stage" style={{ aspectRatio: video.ratio || "16 / 9" }}>
        <video
          ref={ref}
          src={asset(video.src)}
          poster={video.poster ? asset(video.poster) : undefined}
          autoPlay={!reduce}
          loop
          controls={reduce}
          muted
          playsInline
          preload="metadata"
          aria-label={`${name} 화면 시안 영상`}
          onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
        />
      </div>
      {chapters.length > 0 && (
        <div className="sv__chapters" role="group" aria-label="장면 이동">
          {chapters.map((c, i) => (
            <button key={c.label} type="button" className={i === active ? "is-on" : ""} aria-pressed={i === active} onClick={() => jump(c.time)}>
              {c.label}
              <small>{fmt(c.time)}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function GalleryView({ project }) {
  // 영상이 준비되기 전에는 화면 한 장(없으면 회색 칸)만 보여 줍니다.
  const first = project.screens && project.screens.length > 0 ? project.screens[0] : undefined;
  return (
    <div className="sv">
      <ImagePlaceholder className="sv__stage" ratio={project.screenRatio || "16 / 9"} src={first} alt={`${project.name} 화면 시안`} label="SCREEN" />
    </div>
  );
}
