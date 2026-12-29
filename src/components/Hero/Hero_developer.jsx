// React 기능 불러오기: useEffect(일렁임 루프 시작/정리), useRef(DOM 기억)
import { useEffect, useRef } from 'react';
// 히어로 스타일 불러오기
import '../../../styles/hero.scss';

// 커서 원 바깥에서 점이 일렁이는 띠 두께 (1920 기준 px)
const BAND = 120;
// 점 간격 (1920 × 1080 기준 px, _tokens.scss의 80px 칸)
const CELL = 80;
// 점이 칸 가운데에서 밀린 거리 (_tokens.scss dot-grid의 background-position 1px)
const OFFSET = 1;
// 점 반지름 (1920 기준 px, dot-grid의 2 ~ 2.5px 그라디언트 가운데 값)
const DOT_R = 2.25;
// 점 색 RGB (_tokens.scss $dot-color #D9D9D9)
const DOT_RGB = '217, 217, 217';
// 점 기본 투명도 (_tokens.scss $dot-color 10%)
const DOT_A = 0.1;

// 개발자 히어로 컴포넌트 (피그마 프레임: Hero_developer 108:6647)
// cursor: 커서 좌표 { x, y } (pages/Hero.jsx에서 넘겨줌)
// ripple: true면 커서 원 바깥 띠의 점들이 일렁임 (바닥 화면일 때만, 원 안에 비치는 화면에는 끔)
export default function HeroDeveloper({ cursor = { x: 0, y: 0 }, ripple = false }) {
  // 섹션 DOM (일렁임 띠 크기를 CSS 변수로 넣는 곳)
  const sectionRef = useRef(null);
  // 일렁이는 점을 그리는 캔버스 DOM
  const canvasRef = useRef(null);

  // 커서 원 바깥 띠의 점 일렁임 (CSS 점은 띠 안에서 가리고, 같은 점을 캔버스에 움직이며 그림)
  useEffect(() => {
    // 끈 화면이거나 애니메이션 줄이기 설정이면 안 함
    if (!ripple || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // 섹션
    const section = sectionRef.current;
    // 캔버스
    const canvas = canvasRef.current;
    // 그리기 도구
    const ctx = canvas.getContext('2d');
    // 원 위치·반지름이 들어 있는 히어로 묶음 (pages/Hero.jsx가 --cx, --cy, --r를 넣음)
    const host = section.closest('.hero-switch');
    // 다음 프레임 예약 번호
    let raf = 0;
    // 히어로가 화면에 보이는지
    let visible = true;
    // 지난 프레임 시각·원 위치 (움직인 속도 계산용)
    let prevT = performance.now(), prevX = -1, prevY = -1;
    // 커서 움직임 세기 (0 ~ 1, 빨리 움직이면 커지고 멈추면 천천히 줄어듦)
    let energy = 0;
    // 지난 프레임에 그린 사각형 (그 부분만 지움)
    let dirty = null;
    // 화면 픽셀 배율 (레티나는 최대 2배까지만)
    let dpr = 1;
    // 캔버스 크기를 섹션에 맞춤
    const resize = () => {
      // 배율
      dpr = Math.min(2, window.devicePixelRatio || 1);
      // 실제 픽셀 크기
      canvas.width = Math.round(section.clientWidth * dpr); canvas.height = Math.round(section.clientHeight * dpr);
      // 지울 영역 초기화
      dirty = null;
    // 함수 끝
    };
    // 처음 한 번 맞춤
    resize();
    // 창 크기가 바뀌면 다시 맞춤
    window.addEventListener('resize', resize);
    // 히어로가 화면 밖으로 나가면 그리기 멈춤
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    // 섹션 감시
    io.observe(section);
    // 지난 프레임에 그린 부분 지우기
    const clear = () => {
      // 그린 게 없으면 끝
      if (!dirty) return;
      // 그 사각형만 지움
      ctx.clearRect(dirty[0], dirty[1], dirty[2], dirty[3]);
      // 지움 표시
      dirty = null;
    // 함수 끝
    };
    // 한 프레임
    const tick = (now) => {
      // 다음 프레임 예약
      raf = requestAnimationFrame(tick);
      // 화면 밖이면 아무것도 안 함
      if (!visible) return;
      // 원 가운데 x·y, 반지름 (px)
      const st = host ? host.style : null;
      // 값 읽기
      const cx = st ? parseFloat(st.getPropertyValue('--cx')) : NaN, cy = st ? parseFloat(st.getPropertyValue('--cy')) : NaN, r = st ? parseFloat(st.getPropertyValue('--r')) : 0;
      // 1920 기준 px → 지금 화면 px 배율 (가로·세로)
      const kx = section.clientWidth / 1920, ky = section.clientHeight / 1080;
      // 흐른 초 (최대 0.05초)
      const dt = Math.min(0.05, (now - prevT) / 1000);
      // 지금 시각 기억
      prevT = now;
      // 원이 없으면 (커서가 히어로 밖) 띠 없앰
      if (!(r > 1) || Number.isNaN(cx)) {
        // CSS 점 가림 없앰
        section.style.setProperty('--ro', '0px');
        // 캔버스 지움
        clear();
        // 위치 기록 초기화
        prevX = -1;
        // 이번 프레임 끝
        return;
      // 조건 끝
      }
      // 이번 프레임 원이 움직인 속도 (px/초)
      const speed = prevX < 0 || dt <= 0 ? 0 : Math.hypot(cx - prevX, cy - prevY) / dt;
      // 위치 기억
      prevX = cx; prevY = cy;
      // 움직임 세기: 빠르면 올라가고(최대 1), 멈추면 천천히 내려감
      energy += (Math.min(1, speed / 1600) - energy) * (speed / 1600 > energy ? 0.25 : 0.04);
      // 띠 두께 (px)
      const band = BAND * kx;
      // 띠 바깥 반지름
      const ro = r + band;
      // CSS 점을 이 반지름 안에서 가림 (hero.scss .is-ripple::before 마스크)
      section.style.setProperty('--ro', `${ro}px`);
      // 지난 프레임 그림 지우기
      clear();
      // 점 크기·간격 (px)
      const dotR = DOT_R * kx, cw = CELL * kx, ch = CELL * ky;
      // 점이 밀리는 최대 거리 (조용할 때 6px, 빠르게 움직일 때 최대 20px 더)
      const push = (6 + energy * 20) * kx;
      // 그릴 사각형 (띠 바깥 반지름 + 밀림 + 점 크기만큼 여유)
      const pad = ro + push + dotR * 3;
      // 사각형 왼쪽 위·크기 (캔버스 픽셀)
      const x0 = Math.max(0, cx - pad), y0 = Math.max(0, cy - pad), x1 = Math.min(section.clientWidth, cx + pad), y1 = Math.min(section.clientHeight, cy + pad);
      // 다음 프레임에 지울 영역 기억
      dirty = [Math.floor(x0 * dpr) - 2, Math.floor(y0 * dpr) - 2, Math.ceil((x1 - x0) * dpr) + 4, Math.ceil((y1 - y0) * dpr) + 4];
      // 그리기 설정 저장
      ctx.save();
      // 픽셀 배율 적용
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // 띠 바깥 원 안에만 그림 (CSS 점을 가린 자리와 정확히 맞물리게)
      ctx.beginPath(); ctx.arc(cx, cy, ro, 0, Math.PI * 2); ctx.clip();
      // 시간 (초, 물결이 퍼지는 데 씀)
      const time = now / 1000;
      // 사각형 안의 칸 번호 범위
      const i0 = Math.floor((x0 - OFFSET * kx) / cw) - 1, i1 = Math.ceil((x1 - OFFSET * kx) / cw) + 1;
      // 세로 칸 번호 범위
      const j0 = Math.floor((y0 - OFFSET * ky) / ch) - 1, j1 = Math.ceil((y1 - OFFSET * ky) / ch) + 1;
      // 칸마다 (가로)
      for (let i = i0; i <= i1; i++) {
        // 칸마다 (세로)
        for (let j = j0; j <= j1; j++) {
          // 원래 점 자리 (칸 가운데)
          const px = OFFSET * kx + (i + 0.5) * cw, py = OFFSET * ky + (j + 0.5) * ch;
          // 원 가운데에서 점까지
          const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy);
          // 띠 바깥이면 건너뜀
          if (d > ro + dotR * 2) continue;
          // 띠 안 위치 (원 가장자리 1 → 띠 바깥 끝 0)
          const t = Math.max(0, Math.min(1, (ro - d) / band));
          // 부드러운 세기 (바깥 끝에서 0으로 자연스럽게)
          const w = t * t * (3 - 2 * t);
          // 물결 (원에서 바깥으로 퍼짐)
          const wave = Math.sin(d * 0.045 / kx - time * 4.2);
          // 바깥으로 밀리는 거리
          const off = w * push * (0.65 + 0.35 * wave);
          // 밀린 자리
          const nx = d > 0 ? px + (dx / d) * off : px, ny = d > 0 ? py + (dy / d) * off : py;
          // 점 크기 배율 (원 가까이에서 커졌다 작아졌다)
          const s = 1 + w * (0.2 + 0.15 * wave + energy * 0.3);
          // 점 투명도 (원 가까이에서 조금 밝게)
          const a = DOT_A + w * (0.03 + energy * 0.05);
          // 점 색
          ctx.fillStyle = `rgba(${DOT_RGB}, ${a.toFixed(3)})`;
          // 점 그리기
          ctx.beginPath(); ctx.arc(nx, ny, dotR * s, 0, Math.PI * 2); ctx.fill();
        // 세로 끝
        }
      // 가로 끝
      }
      // 그리기 설정 되돌림
      ctx.restore();
    // 한 프레임 끝
    };
    // 루프 시작
    raf = requestAnimationFrame(tick);
    // 정리
    return () => {
      // 루프 정지
      cancelAnimationFrame(raf);
      // 창 크기 감시 해제
      window.removeEventListener('resize', resize);
      // 화면 감시 해제
      io.disconnect();
      // CSS 점 가림 없앰
      section.style.removeProperty('--ro');
    // 정리 끝
    };
  // 켜고 끌 때만
  }, [ripple]);

  // 화면에 그릴 내용 반환
  return (
    // 히어로 전체 영역 (배경 점 그리드는 hero.scss의 ::before가 그림 / 일렁임이 켜지면 is-ripple)
    <section ref={sectionRef} className={`hero hero--developer${ripple ? ' is-ripple' : ''}`}>
      {/* 커서 원 바깥 띠에서 일렁이는 점 (일렁임이 켜졌을 때만, 점 그리드 바로 위 · 글자 아래) */}
      {ripple && <canvas ref={canvasRef} className="hero__ripple" aria-hidden="true" />}
      {/* 왼쪽 위 좌표 라벨 (히어로 안에 들어 있어서 모드 전환 원에 같이 덮임 / 다른 섹션에서는 Nav.jsx의 고정 라벨이 보여줌) */}
      <span className="nav-coord nav-coord--developer hero__coord" aria-hidden="true">{'(0, 0)'}</span>

      {/* 왼쪽 위 커서 좌표 텍스트 (마우스를 움직이면 숫자가 실시간으로 바뀜) */}
      <p className="hero__cursor">{`cursor = { x: ${cursor.x}, y: ${cursor.y} }`}</p>

      {/* 왼쪽 위 //ZERO 로고 (디자이너의 (@ZERO)와 같은 자리) */}
      <p className="hero__code-logo">{'//ZERO'}</p>

      {/* 왼쪽 아래 메인 타이틀 */}
      <h1 className="hero__title">
        {/* 윗줄: 직업 */}
        <span className="hero__role">DEVELOPER</span>
        {/* 아랫줄: 이름 */}
        <span className="hero__name">
          {/* 이름 글자 */}
          GAYOUNG
          {/* 이름 뒤 동그라미 마침표 */}
          <span className="hero__dot" aria-hidden="true" />
        {/* 이름 끝 */}
        </span>
      {/* 타이틀 끝 */}
      </h1>

      {/* 오른쪽 아래 클릭 안내 문구 (피그마의 swith 오타는 와이어프레임대로 switch로 고침) */}
      <p className="hero__code-hint">onClick() → switch()</p>
    {/* 히어로 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
