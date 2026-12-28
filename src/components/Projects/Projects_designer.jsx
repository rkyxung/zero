// React 기능 불러오기: useEffect(스크롤 감시·애니메이션), useLayoutEffect(첫 배치), useRef(DOM 기억), useState(지금 단계 기억)
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
// GSAP 애니메이션 라이브러리 (띠 → 큰 창으로 피어나는 움직임)
import { gsap } from 'gsap';
// 애니메이션 줄이기 확인 함수
import { reduceMotion } from '../../lib/motion.js';
// 스냅 이동 중인지 확인 (이동 중에는 목표 위치 기준으로 단계를 정함)
import { isSnapping } from '../../lib/sectionSnap.js';
// 섹션에 다시 들어올 때마다 다시 실행하게 해주는 훅
import { useReplay } from '../../lib/useReplay.js';
// 썸네일 주소 (직접 넣은 이미지가 없으면 구글 드라이브 영상 썸네일)
import { thumbOf } from '../../lib/drive.js';

// 디자이너 프로젝트 목록 (zero_2025 포트폴리오 내용 그대로)
// image: 썸네일 이미지 (나중에 넣을 자리, 지금은 null → 와이어프레임처럼 회색 박스)
// video: 구글 드라이브 영상 (큰 창을 누르면 창 안에서 재생, zero_2025처럼)
export const DESIGN_PROJECTS = [
  // 첫 번째 프로젝트
  {
    // 제목
    title: 'TWELVE OLYMPIANS',
    // 한 줄 소개 (이력서)
    summary: '올림포스 12신들의 이야기를 소개하는 전시관 컨셉의 웹사이트',
    // 사용 툴 (이력서)
    tools: ['Figma', 'Adobe Photoshop', 'Adobe Illustrator'],
    // 기간
    period: '2024.09 - 2024.12',
    // 썸네일 (나중에)
    image: null,
    // 영상 (구글 드라이브 미리보기, zero_2025)
    video: 'https://drive.google.com/file/d/1f1TFzUh8cxaA2Mo2yUhlUrlgQg6vXo2q/preview?usp=sharing&rm=minimal',
  // 첫 번째 끝
  },
  // 두 번째 프로젝트
  {
    // 제목
    title: '이웃집 토토로 3D',
    // 한 줄 소개 (이력서)
    summary: '지브리 ‘이웃집 토토로’를 3D 모델링과 영상으로 구현한 프로젝트',
    // 사용 툴 (정식 이름 3ds Max)
    tools: ['3ds Max', 'Adobe Premiere Pro'],
    // 기간
    period: '2024.09 - 2024.12',
    // 썸네일 (나중에)
    image: null,
    // 영상 (구글 드라이브 미리보기, zero_2025)
    video: 'https://drive.google.com/file/d/1V5GJUN1nrO4R9yfJ2odEqHsGN80r-DyE/preview?usp=sharing&rm=minimal',
  // 두 번째 끝
  },
  // 세 번째 프로젝트
  {
    // 제목
    title: 'WALK & STROLL',
    // 한 줄 소개 (이력서)
    summary: '산책 아이콘을 테마로 한 개인 프로필 프로젝트',
    // 사용 툴 (이력서)
    tools: ['Figma', 'Adobe Photoshop'],
    // 기간
    period: '2024.05 - 2024.06',
    // 썸네일 (나중에)
    image: null,
    // 영상 (구글 드라이브 미리보기, zero_2025)
    video: 'https://drive.google.com/file/d/1ByYSPZC6ey3gvHJsvZnHiSkr6lu6TO7u/preview?usp=sharing&rm=minimal',
  // 세 번째 끝
  },
// 목록 끝
];

// 피그마 1920 × 1080 좌표(px)를 무대 기준 % 위치로 바꾸는 함수 (GSAP이 이 값으로 움직임)
const box = (x, y, w, h) => ({ left: `${(x / 1920) * 100}%`, top: `${(y / 1080) * 100}%`, width: `${(w / 1920) * 100}%`, height: `${(h / 1080) * 100}%` });

// 첫 화면 띠 위치 (와이어프레임: 왼쪽 403, 위 379, 높이 255)
const STRIP = { x: 403, y: 379, h: 255 };
// 띠의 좁은 칸 너비 (와이어프레임 221px)
const NARROW = 221;
// 띠의 넓은 칸 위치·크기 (좁은 칸 3개 뒤, 너비 452px)
const WIDE_A = box(STRIP.x + NARROW * 3, STRIP.y, 452, STRIP.h);
// 두 번째 화면 큰 창 위치 (와이어프레임: 왼쪽 403, 위 160, 1113 × 692)
const WIN = { x: 403, y: 160, w: 1113, h: 692 };
// 큰 창 위쪽 띠 한 줄 높이 (와이어프레임 약 22px)
const BAR = 22;
// 두 번째 화면에서 넓은 칸이 차지하는 자리 (창 안 띠 3줄 아래)
const WIDE_B = box(WIN.x, WIN.y + BAR * 3, WIN.w, WIN.h - BAR * 3);
// 좁은 칸 i의 첫 화면 자리 (띠 안에서 가로로 나란히)
const narrowA = (i) => box(STRIP.x + NARROW * i, STRIP.y, NARROW, STRIP.h);
// 좁은 칸 i의 두 번째 화면 자리 (큰 창 위쪽에 가로 띠로 쌓임 = 레퍼런스의 뒤에 쌓인 카드)
const narrowB = (i) => box(WIN.x, WIN.y + BAR * i, WIN.w, BAR);

// 디자이너 프로젝트 섹션 (레퍼런스: motionin.design Lens Bloom)
// 화면 4장 높이: 1장 = MY [띠] PROJECTS / 2~4장 = 프로젝트 하나씩 큰 창으로
// 무대는 화면에 붙어 있고(sticky), 스크롤 단계가 바뀔 때마다 GSAP으로 띠가 큰 창으로 피어남
export default function ProjectsDesigner() {
  // 지금 단계 (0 = 첫 화면, 1~3 = 프로젝트 번호 + 1)
  const [step, setStep] = useState(0);
  // 섹션 전체 DOM (스크롤 위치 계산용)
  const rootRef = useRef(null);
  // 무대 DOM (안쪽 요소 찾기용)
  const stageRef = useRef(null);
  // 등장 애니메이션을 한 상태인지 (섹션에서 나가면 다시 false)
  const entered = useRef(false);
  // 바로 전 단계 (첫 화면 ↔ 큰 창 전환인지 구분)
  const prevStep = useRef(0);
  // 큰 창에서 재생 중인 프로젝트 번호 (없으면 -1)
  const [playing, setPlaying] = useState(-1);

  // 단계(프로젝트)가 바뀌면 영상을 끔 (다음 프로젝트는 다시 눌러야 재생)
  useEffect(() => setPlaying(-1), [step]);

  // 지금 단계 계산 (섹션 위에서부터 화면 몇 장째인지)
  // 스냅으로 넘어갈 때는 스크롤이 끝나길 기다리지 않고, 이동을 시작하는 순간 목표 위치로 바로 단계를 바꿈 (스냅과 애니메이션이 같이 시작)
  useEffect(() => {
    // 다음 화면 그리기 예약 번호
    let raf = 0;
    // 페이지 위치 y(px)일 때의 단계를 저장
    const setFromY = (y) => {
      // 섹션 DOM
      const el = rootRef.current;
      // 없으면 중단
      if (!el) return;
      // 섹션 맨 위의 페이지 기준 위치
      const top = el.getBoundingClientRect().top + window.scrollY;
      // (y - 섹션 맨 위) ÷ 화면 높이 = 화면 몇 장째
      const n = Math.round((y - top) / window.innerHeight);
      // 0~3 사이로 맞춰 저장
      setStep(Math.min(DESIGN_PROJECTS.length, Math.max(0, n)));
    // 함수 끝
    };
    // 지금 스크롤 위치로 단계 계산
    const update = () => {
      // 예약 해제
      raf = 0;
      // 스냅 이동 중이면 무시 (목표 위치로 이미 정했음)
      if (isSnapping()) return;
      // 지금 위치로 계산
      setFromY(window.scrollY);
    // 함수 끝
    };
    // 스냅 이동이 시작되면 목표 위치로 바로 단계 변경
    const onSnapStart = (e) => setFromY(e.detail.y);
    // 스냅 이동이 끝나면 한 번 더 확인
    const onSnapEnd = () => setFromY(window.scrollY);
    // 스크롤할 때마다 한 프레임에 한 번만 계산
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    // 스냅 시작 연결
    window.addEventListener('snap:start', onSnapStart);
    // 스냅 끝 연결
    window.addEventListener('snap:end', onSnapEnd);
    // 처음 한 번 계산
    update();
    // 스크롤 연결
    window.addEventListener('scroll', onScroll, { passive: true });
    // 창 크기 변경 연결
    window.addEventListener('resize', onScroll);
    // 사라질 때 정리
    return () => {
      // 스냅 시작 해제
      window.removeEventListener('snap:start', onSnapStart);
      // 스냅 끝 해제
      window.removeEventListener('snap:end', onSnapEnd);
      // 스크롤 해제
      window.removeEventListener('scroll', onScroll);
      // 창 크기 변경 해제
      window.removeEventListener('resize', onScroll);
      // 남은 예약 취소
      cancelAnimationFrame(raf);
    // 정리 끝
    };
  // 처음 한 번만
  }, []);

  // 등장 전 모습으로 되돌리는 함수: 띠 칸들은 첫 칸 자리(띠 왼쪽 끝)에 겹쳐서 투명, 글자도 투명하게 가운데 쪽으로 40px
  const hideIntro = () => {
    // 애니메이션 줄이기면 등장 효과 없음
    if (reduceMotion()) return;
    // 무대 DOM
    const stage = stageRef.current;
    // 띠 칸들 (좁은 칸 3개 + 넓은 칸)
    const cards = stage.querySelectorAll('.pj__card');
    // 양옆 큰 글자
    const words = stage.querySelectorAll('.pj__word');
    // 첫 칸의 왼쪽 위치 (px)
    const firstLeft = cards[0].offsetLeft;
    // 칸들을 첫 칸 자리에 겹쳐서 투명하게
    gsap.set(cards, { x: (k, el) => firstLeft - el.offsetLeft, opacity: 0 });
    // 글자도 투명하게, 가운데 쪽으로 40px
    gsap.set(words, { opacity: 0, x: (k) => (k === 0 ? 40 : -40) });
  // 함수 끝
  };

  // 처음 그릴 때 등장 전 모습으로
  useEffect(() => {
    // 등장 전 모습
    hideIntro();
  // 처음 한 번만
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 무대가 40% 보일 때마다: 띠 칸들이 왼쪽에서 겹쳐 있다가 펼쳐지고, MY·PROJECTS가 양옆으로 벌어짐 (레퍼런스 첫 등장)
  // 섹션에서 완전히 나가면 등장 전 모습으로 되돌려서, 다시 들어오면 또 실행됨
  useReplay(stageRef, 0.4, () => {
    // 애니메이션 줄이기면 등장 효과 없음
    if (reduceMotion()) return;
    // 무대 DOM
    const stage = stageRef.current;
    // 띠 칸들
    const cards = stage.querySelectorAll('.pj__card');
    // 양옆 큰 글자
    const words = stage.querySelectorAll('.pj__word');
    // 등장했다고 표시
    entered.current = true;
    // 칸들이 차례로 펼쳐짐
    gsap.to(cards, { x: 0, opacity: 1, duration: 0.9, stagger: 0.06, ease: 'power3.out' });
    // 이미 큰 창 단계로 바로 들어왔으면 글자는 숨긴 채로 둠 (첫 화면을 거치지 않은 경우)
    if (prevStep.current > 0) return;
    // 글자들이 양옆으로 벌어지며 나타남
    gsap.to(words, { opacity: 1, x: 0, duration: 0.9, delay: 0.15, ease: 'power3.out' });
  // 완전히 나갔을 때
  }, () => {
    // 다시 등장 전으로 표시
    entered.current = false;
    // 등장 전 모습으로 되돌림
    hideIntro();
  // 훅 끝
  });

  // 단계가 바뀔 때: 첫 화면(띠) ↔ 큰 창으로 피어나거나, 큰 창 안의 프로젝트가 바뀜
  useLayoutEffect(() => {
    // 무대 DOM
    const stage = stageRef.current;
    // 좁은 칸 3개
    const narrows = stage.querySelectorAll('.pj__card--narrow');
    // 넓은 칸 (큰 창이 되는 칸)
    const wide = stage.querySelector('.pj__card--wide');
    // 양옆 큰 글자
    const words = stage.querySelectorAll('.pj__word');
    // 큰 창 옆 제목·소개·툴
    const info = stage.querySelectorAll('.pj__info, .pj__tools');
    // 큰 창 안 이미지들 (프로젝트마다 하나)
    const shots = stage.querySelectorAll('.pj__shot');
    // 큰 창 상태인지 (1단계 이상)
    const open = step > 0;
    // 보여줄 프로젝트 번호 (첫 화면에서는 첫 프로젝트)
    const idx = Math.max(0, step - 1);
    // 첫 화면 ↔ 큰 창 전환인지 (프로젝트끼리 바뀌는 건 아님)
    const morph = (prevStep.current > 0) !== open;
    // 전 단계 기억
    prevStep.current = step;
    // 움직이는 시간 (애니메이션 줄이기면 0)
    const d = reduceMotion() ? 0 : 1;
    // 공통 곡선 (천천히 출발 → 천천히 멈춤, 스크롤 스냅과 같은 느낌)
    const ease = 'power3.inOut';

    // 좁은 칸들: 첫 화면이면 띠 안 자리, 큰 창이면 창 위쪽 가로 띠로
    narrows.forEach((el, i) => gsap.to(el, { ...(open ? narrowB(i) : narrowA(i)), duration: morph ? d : 0.4, ease, overwrite: 'auto' }));
    // 넓은 칸: 첫 화면이면 띠 오른쪽 넓은 칸, 큰 창이면 창 본문
    gsap.to(wide, { ...(open ? WIDE_B : WIDE_A), duration: d, ease, overwrite: 'auto' });
    // 양옆 큰 글자: 큰 창이면 바깥쪽으로 밀리며 사라지고, 첫 화면이면 돌아옴
    gsap.to(words, { opacity: open ? 0 : 1, x: (i) => (open ? (i === 0 ? -60 : 60) : 0), duration: d * 0.7, ease, overwrite: 'auto' });
    // 큰 창 이미지: 지금 프로젝트만 보이고 나머지는 아래로 살짝 내려가며 사라짐
    shots.forEach((el, i) => gsap.to(el, { opacity: i === idx ? 1 : 0, y: i === idx ? 0 : (i < idx ? -16 : 16), duration: d * 0.6, ease: 'power2.out', overwrite: 'auto' }));
    // 제목·소개·툴: 바뀌는 순간 숨겼다가, 창이 다 펴진 뒤 아래에서 떠오름
    if (open) gsap.fromTo(info, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: d * 0.5, delay: morph ? d * 0.7 : d * 0.2, stagger: 0.05, ease: 'power2.out', overwrite: 'auto' });
    // 첫 화면이면 바로 숨김
    else gsap.to(info, { opacity: 0, duration: d * 0.3, overwrite: 'auto' });
  // 단계가 바뀔 때마다
  }, [step]);

  // 지금 보여줄 프로젝트
  const current = DESIGN_PROJECTS[Math.max(0, step - 1)];

  // 화면에 그릴 내용 반환
  return (
    // 섹션 전체 (화면 4장 높이)
    <section ref={rootRef} className={`pj pj--designer${step > 0 ? ' is-open' : ''}`}>
      {/* 스크롤 스냅이 멈추는 자리 (프로젝트 하나에 화면 한 장, 첫 화면은 섹션 맨 위) */}
      {DESIGN_PROJECTS.map((p, i) => (
        // 멈추는 자리 표시 (화면 i + 1장째 위치)
        <div key={p.title} className="pj__step" style={{ top: `${(i + 1) * 100}vh` }} aria-hidden="true" />
      // 반복 끝
      ))}

      {/* 화면에 붙어 있는 무대 (스크롤해도 화면 4장 동안 그대로) */}
      <div ref={stageRef} className="pj__stage">
        {/* 왼쪽 큰 글자 MY */}
        <h2 className="pj__word pj__word--my" aria-label="MY PROJECTS">MY</h2>
        {/* 오른쪽 큰 글자 PROJECTS (넓은 칸 위에 겹침) */}
        <p className="pj__word pj__word--projects" aria-hidden="true">PROJECTS</p>

        {/* 좁은 칸 3개: 첫 화면에서는 띠, 큰 창에서는 창 위쪽 가로 띠 (지금 프로젝트는 파랗게) */}
        {DESIGN_PROJECTS.map((p, i) => (
          // 좁은 칸 하나 (프로젝트 썸네일, 위치·크기는 GSAP)
          <div key={p.title} className={`pj__card pj__card--narrow${step - 1 === i ? ' is-current' : ''}`} style={narrowA(i)} aria-hidden="true">
            {/* 썸네일 (이미지 → 없으면 영상 썸네일) */}
            {thumbOf(p) && <img src={thumbOf(p)} alt="" />}
          {/* 좁은 칸 끝 */}
          </div>
        // 반복 끝
        ))}

        {/* 넓은 칸: 첫 화면에서는 띠 오른쪽, 큰 창에서는 창 본문 (누르면 창 안에서 영상 재생) */}
        <div className="pj__card pj__card--wide" style={WIDE_A}>
          {/* 프로젝트마다 이미지 한 장 (지금 프로젝트만 보임) */}
          {DESIGN_PROJECTS.map((p, i) => (
            // 이미지 자리 (없으면 회색)
            <span key={p.title} className="pj__shot" style={{ opacity: i === 0 ? 1 : 0 }}>
              {/* 썸네일 (이미지 → 없으면 영상 썸네일) */}
              {thumbOf(p) && <img src={thumbOf(p)} alt="" />}
            {/* 이미지 자리 끝 */}
            </span>
          // 반복 끝
          ))}
          {/* 큰 창이고 아직 재생 전이면: 창 전체가 재생 버튼 */}
          {step > 0 && playing !== step - 1 && (
            // 재생 버튼 (창을 꽉 덮음)
            <button type="button" className="pj__play" onClick={() => setPlaying(step - 1)} aria-label={`${current.title} 영상 재생`}>
              {/* 가운데 재생 표시 */}
              <span className="pj__play-icon" aria-hidden="true" />
            {/* 재생 버튼 끝 */}
            </button>
          // 조건 끝
          )}
          {/* 재생 중이면: 구글 드라이브 영상 (창을 꽉 채움, 1920×1080 비율) */}
          {step > 0 && playing === step - 1 && (
            // 영상
            <iframe className="pj__video" src={current.video} title={`${current.title} 영상`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
          // 조건 끝
          )}
        {/* 넓은 칸 끝 */}
        </div>

        {/* 큰 창 왼쪽: 제목 + 한 줄 소개 (창 위에 겹침) */}
        <div className="pj__info" aria-live="polite">
          {/* 프로젝트 제목 */}
          <h3 className="pj__title">{current.title}</h3>
          {/* 한 줄 소개 */}
          <p className="pj__summary">{current.summary}</p>
        {/* 제목 묶음 끝 */}
        </div>

        {/* 큰 창 오른쪽 아래: 사용 툴 목록 */}
        <ul className="pj__tools">
          {/* 툴마다 한 줄 */}
          {current.tools.map((t) => <li key={t}>{t}</li>)}
        {/* 툴 목록 끝 */}
        </ul>
      {/* 무대 끝 */}
      </div>
    {/* 섹션 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
