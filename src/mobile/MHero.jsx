// React 기능 불러오기: useEffect(움직임 반복·기울기 감시), useRef(값 기억), useState(화면에 그릴 원 위치 기억)
import { useEffect, useRef, useState } from 'react';
// 디자이너 좌표 괄호 (PC 좌표 라벨과 같은 모양)
import Paren from '../components/Paren.jsx';

// PC(pages/Hero.jsx)와 같은 방식: 반대 모드 히어로가 원 안에 비쳐 보이고, 탭하면 원이 화면을 다 덮을 때까지 커진 뒤 모드가 바뀜
// 커서 대신 폰 기울기(없으면 손가락) 위치를 따라감

// 원 반지름 (와이어프레임 렌즈 72px의 절반, 390 기준 → 화면 너비 비율)
const peekRadius = () => (window.innerWidth * 36) / 390;
// 원이 살짝 숨쉬듯 흔들리는 크기 (PC 60px 원에 3px 비율과 같게)
const wobbleSize = () => peekRadius() * 0.05;
// 이 각도(도)만큼 기울이면 화면 끝까지 감
const TILT_MAX = 30;
// 값을 범위 안으로 자르는 함수
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// 개발자 점 격자 일렁임 값 (PC Hero_developer.jsx와 같은 계산, 모바일 격자 30 기준)
const CELL = 30; // 점 간격 (390 기준)
const OFFSET = 5; // 점 격자 시작 위치 (배경 위치 5)
const BAND = 45; // 원 바깥 일렁이는 띠 두께 (PC 120/80칸 = 1.5칸)
const DOT_R = 1.3; // 점 반지름
const DOT_RGB = '217, 217, 217'; // 점 색
const DOT_A = 0.16; // 평소 점 투명도
const SC = 30 / 80; // PC 80칸 → 모바일 30칸 비율 (밀어내는 거리·물결 간격 맞춤)

// 디자이너 히어로 한 장 (바닥 또는 원 안)
function DesignerLayer({ cursor, intro }) {
  // 원 반지름 (태그를 원 바깥에 두기 위한 기준)
  const r = peekRadius();
  // 오른쪽에 둘 자리가 없으면 원 왼쪽으로 (태그 너비 약 84px)
  const flipX = cursor.x + r * 1.2 + (window.innerWidth * 84) / 390 > window.innerWidth;
  // 아래에 둘 자리가 없으면 원 위쪽으로
  const flipY = cursor.y + r * 0.74 + (window.innerWidth * 24) / 390 > window.innerHeight;
  // 좌표 태그 가로 위치 (PC처럼 원 반지름의 1.2배 바깥 = PC 72 / 60)
  const tagX = flipX ? cursor.x - r * 1.2 : cursor.x + r * 1.2;
  // 좌표 태그 세로 위치 (PC 44 / 60 비율)
  const tagY = flipY ? cursor.y - r * 0.74 : cursor.y + r * 0.74;
  // 화면에 그릴 내용
  return (
    // 디자이너 화면
    <div className="m-hl m-hl--designer">
      {/* 격자 배경 */}
      <div className="m-grid" aria-hidden="true" />
      {/* 위쪽 줄자 */}
      <div className="m-ruler m-ruler--t" aria-hidden="true" />
      {/* 왼쪽 줄자 */}
      <div className="m-ruler m-ruler--l" aria-hidden="true" />
      {/* 0, 0 원점 점 */}
      <span className="m-hero__dot" aria-hidden="true" />
      {/* 히어로 안 좌표 로고 (PC처럼 화면마다 따로 있어서 원 안에는 반대 모드 좌표가 보임) */}
      <span className={`m-head__coord m-hero__coord${intro ? ' is-hidden' : ''}`} aria-hidden="true"><Paren cls="m-head">0, 0</Paren></span>
      {/* 로고 */}
      <p className="m-hero__logo">(@ZERO)</p>
      {/* 세로 가이드선 (커서 x) */}
      <span className="m-hero__vline" style={{ left: cursor.x }} aria-hidden="true" />
      {/* 가로 가이드선 (커서 y) */}
      <span className="m-hero__hline" style={{ top: cursor.y }} aria-hidden="true" />
      {/* 좌표 태그 */}
      <span className="m-hero__tag" style={{ left: tagX, top: tagY, transform: `translate(${flipX ? '-100%' : '0'}, ${flipY ? '-100%' : '0'})` }}>X {cursor.x}  Y {cursor.y}</span>
      {/* 이름 */}
      <h1 className="m-hero__name">
        {/* 윗줄: DESIGNER */}
        <span className="m-hero__role">DESIGNER</span>
        {/* 아랫줄: GAYOUNG + 작은 원 */}
        <span className="m-hero__big">GAYOUNG<span className="m-hero__ring" aria-hidden="true" /></span>
      {/* 이름 끝 */}
      </h1>
      {/* 안내 */}
      <p className="m-hero__hint">폰을 기울여 보고, 탭해 보세요</p>
    {/* 디자이너 화면 끝 */}
    </div>
  );
// 디자이너 끝
}

// 개발자 히어로 한 장 (바닥이면 원 바깥 점 격자가 일렁임)
function DeveloperLayer({ cursor, ripple, intro }) {
  // 화면 요소
  const ref = useRef(null);
  // 일렁임 캔버스
  const canvasRef = useRef(null);

  // 일렁임 (PC와 같은 계산: 원 바깥 띠 안의 점이 밀려나며 물결치고, 빨리 움직일수록 세게)
  useEffect(() => {
    // 바닥 화면이 아니거나 애니메이션 줄이기면 안 씀
    if (!ripple || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    // 화면 요소
    const layer = ref.current;
    // 캔버스
    const canvas = canvasRef.current;
    // 그리기 도구
    const ctx = canvas.getContext('2d');
    // 원 위치를 넣어주는 바깥 영역
    const host = layer.closest('.m-hs');
    // 프레임 번호
    let raf = 0;
    // 화면에 보이는지
    let visible = true;
    // 지난 프레임 시간·원 위치 (속도 계산용)
    let prevT = performance.now(), prevX = -1, prevY = -1;
    // 움직임 세기 (0 ~ 1)
    let energy = 0;
    // 지난 프레임에 그린 영역 (그 부분만 지움)
    let dirty = null;
    // 화면 픽셀 배율 (최대 2)
    let dpr = 1;
    // 캔버스 크기 맞추기
    const resize = () => {
      // 픽셀 배율
      dpr = Math.min(2, window.devicePixelRatio || 1);
      // 실제 픽셀 크기
      canvas.width = Math.round(layer.clientWidth * dpr); canvas.height = Math.round(layer.clientHeight * dpr);
      // 지울 영역 초기화
      dirty = null;
    // 크기 맞추기 끝
    };
    // 처음 한 번
    resize();
    // 창 크기가 바뀌면 다시
    window.addEventListener('resize', resize);
    // 화면에 보이는지 감시
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    // 감시 시작
    io.observe(layer);
    // 지난 그림 지우기
    const clear = () => { if (dirty) { ctx.clearRect(dirty[0], dirty[1], dirty[2], dirty[3]); dirty = null; } };
    // 한 프레임
    const tick = (now) => {
      // 다음 프레임 예약
      raf = requestAnimationFrame(tick);
      // 안 보이면 쉼
      if (!visible) return;
      // 원 위치·반지름 읽기
      const st = host.style, cx = parseFloat(st.getPropertyValue('--cx')), cy = parseFloat(st.getPropertyValue('--cy')), r = parseFloat(st.getPropertyValue('--r'));
      // 390 기준 배율
      const k = layer.clientWidth / 390;
      // 지난 프레임과의 시간 (초)
      const dt = Math.min(0.05, (now - prevT) / 1000);
      // 시간 기억
      prevT = now;
      // 원이 없으면 지우고 쉼
      if (!(r > 1) || Number.isNaN(cx)) { layer.style.setProperty('--ro', '0px'); clear(); prevX = -1; return; }
      // 원이 움직이는 속도
      const speed = prevX < 0 || dt <= 0 ? 0 : Math.hypot(cx - prevX, cy - prevY) / dt;
      // 위치 기억
      prevX = cx; prevY = cy;
      // 움직임 세기 (빨라지면 빨리 오르고 천천히 가라앉음)
      const norm = speed / (1600 * SC * k);
      // 세기 갱신
      energy += (Math.min(1, norm) - energy) * (norm > energy ? 0.25 : 0.04);
      // 띠 두께
      const band = BAND * k;
      // 띠 바깥 반지름
      const ro = r + band;
      // 바닥 CSS 점을 띠 안에서 가림
      layer.style.setProperty('--ro', `${ro}px`);
      // 지난 그림 지움
      clear();
      // 점 크기·간격
      const dotR = DOT_R * k, cw = CELL * k;
      // 밀려나는 거리
      const push = (6 + energy * 20) * SC * k;
      // 그릴 영역
      const pad = ro + push + dotR * 3;
      // 영역 좌표
      const x0 = Math.max(0, cx - pad), y0 = Math.max(0, cy - pad), x1 = Math.min(layer.clientWidth, cx + pad), y1 = Math.min(layer.clientHeight, cy + pad);
      // 다음에 지울 영역
      dirty = [Math.floor(x0 * dpr) - 2, Math.floor(y0 * dpr) - 2, Math.ceil((x1 - x0) * dpr) + 4, Math.ceil((y1 - y0) * dpr) + 4];
      // 그리기 시작
      ctx.save();
      // 픽셀 배율
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // 띠 안만 그림
      ctx.beginPath(); ctx.arc(cx, cy, ro, 0, Math.PI * 2); ctx.clip();
      // 초
      const time = now / 1000;
      // 점 번호 범위
      const i0 = Math.floor((x0 - OFFSET * k) / cw) - 1, i1 = Math.ceil((x1 - OFFSET * k) / cw) + 1, j0 = Math.floor((y0 - OFFSET * k) / cw) - 1, j1 = Math.ceil((y1 - OFFSET * k) / cw) + 1;
      // 가로 점마다
      for (let i = i0; i <= i1; i++) {
        // 세로 점마다
        for (let j = j0; j <= j1; j++) {
          // 점 원래 위치 (칸 가운데)
          const px = OFFSET * k + (i + 0.5) * cw, py = OFFSET * k + (j + 0.5) * cw;
          // 원 중심과의 거리
          const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy);
          // 띠 밖이면 건너뜀
          if (d > ro + dotR * 2) continue;
          // 띠 안 깊이 (0 ~ 1)
          const t = clamp((ro - d) / band, 0, 1);
          // 부드러운 곡선
          const w = t * t * (3 - 2 * t);
          // 물결
          const wave = Math.sin((d * 0.045) / (SC * k) - time * 4.2);
          // 밀려나는 거리
          const off = w * push * (0.65 + 0.35 * wave);
          // 밀려난 위치
          const nx = d > 0 ? px + (dx / d) * off : px, ny = d > 0 ? py + (dy / d) * off : py;
          // 커지는 정도
          const s = 1 + w * (0.2 + 0.15 * wave + energy * 0.3);
          // 밝기
          const a = DOT_A + w * (0.03 + energy * 0.05);
          // 색
          ctx.fillStyle = `rgba(${DOT_RGB}, ${a.toFixed(3)})`;
          // 점 그리기
          ctx.beginPath(); ctx.arc(nx, ny, dotR * s, 0, Math.PI * 2); ctx.fill();
        // 세로 끝
        }
      // 가로 끝
      }
      // 그리기 끝
      ctx.restore();
    // 한 프레임 끝
    };
    // 시작
    raf = requestAnimationFrame(tick);
    // 정리
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); io.disconnect(); layer.style.removeProperty('--ro'); };
  // 바닥 여부가 바뀔 때만
  }, [ripple]);

  // 화면에 그릴 내용
  return (
    // 개발자 화면
    <div ref={ref} className={`m-hl m-hl--developer${ripple ? ' is-ripple' : ''}`}>
      {/* 점 격자 배경 */}
      <div className="m-dots" aria-hidden="true" />
      {/* 일렁이는 점 캔버스 */}
      {ripple && <canvas ref={canvasRef} className="m-hero__ripple" aria-hidden="true" />}
      {/* 히어로 안 좌표 로고 */}
      <span className={`m-head__coord m-hero__coord${intro ? ' is-hidden' : ''}`} aria-hidden="true">(0, 0)</span>
      {/* 로고 */}
      <p className="m-hero__logo">//ZERO</p>
      {/* 커서 좌표 */}
      <p className="m-hero__cursor">{`cursor = { x: ${cursor.x}, y: ${cursor.y} }`}</p>
      {/* 이름 */}
      <h1 className="m-hero__name">
        {/* 윗줄: DEVELOPER */}
        <span className="m-hero__role">DEVELOPER</span>
        {/* 아랫줄: GAYOUNG + 작은 원 */}
        <span className="m-hero__big">GAYOUNG<span className="m-hero__ring" aria-hidden="true" /></span>
      {/* 이름 끝 */}
      </h1>
      {/* 안내 */}
      <p className="m-hero__hint">onTap() → switch()</p>
    {/* 개발자 화면 끝 */}
    </div>
  );
// 개발자 끝
}

// 모바일 히어로
export default function MHero({ mode, intro, onToggle }) {
  // 모드 바꾸는 함수 (최신 것 기억)
  const toggleRef = useRef(onToggle);
  // 매번 최신으로
  useEffect(() => { toggleRef.current = onToggle; });
  // 화면에 그릴 원 (x, y, 반지름)
  const [view, setView] = useState({ x: 0, y: 0, r: 0 });
  // 바깥 영역
  const areaRef = useRef(null);
  // 움직임 값 (PC와 같음: 지금 값 x·y·r, 목표 tx·ty·tr, 커지는 중인지, 덮는 반지름)
  const anim = useRef({ x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0, expanding: false, max: 0, cover: 0, t: 0, reduce: false, tilt: false, down: false });
  // 인트로 중인지 (최신 값)
  const introRef = useRef(intro);
  // 매번 최신으로
  useEffect(() => { introRef.current = intro; });

  // 움직임 반복 (PC와 같은 속도·흔들림)
  useEffect(() => {
    // 움직임 값
    const a = anim.current;
    // 영역 크기
    const box = areaRef.current.getBoundingClientRect();
    // 처음 위치: 가운데
    a.x = a.tx = box.width / 2;
    // 처음 위치: 가운데
    a.y = a.ty = box.height / 2;
    // 애니메이션 줄이기 설정
    a.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 지난번 그린 값
    let last = { x: -1, y: -1, r: -1 };
    // 프레임 번호
    let raf;
    // 지난 프레임 시간
    let prev = performance.now();
    // 프레임 수에 맞춘 따라가기 비율
    const ease = (kk, steps) => 1 - Math.pow(1 - kk, steps);
    // 한 프레임
    const tick = (now) => {
      // 60fps 기준 몇 프레임 지났는지 (최대 4)
      const steps = Math.min((now - prev) / (1000 / 60), 4);
      // 시간 기억
      prev = now;
      // 줄이기면 바로 목표로
      if (a.reduce) { a.x = a.tx; a.y = a.ty; a.r = a.tr; } else {
        // 흔들림 시간
        a.t += 0.05 * steps;
        // 위치 따라가기
        a.x += (a.tx - a.x) * ease(0.18, steps);
        // 위치 따라가기
        a.y += (a.ty - a.y) * ease(0.18, steps);
        // 반지름 따라가기 (커질 때는 조금 천천히)
        a.r += (a.tr - a.r) * ease(a.expanding ? 0.09 : 0.14, steps);
      // 줄이기 분기 끝
      }
      // 원이 화면을 다 덮으면 모드 전환
      if (a.expanding && a.r >= a.cover) {
        // 커지기 끝
        a.expanding = false;
        // 좌표 태그 다시 보임
        areaRef.current?.classList.remove('is-expanding');
        // 새 모드의 원은 0에서 다시
        a.r = 0;
        // 기울기가 있으면 원 다시 보임, 없으면 숨김
        a.tr = a.tilt ? peekRadius() : 0;
        // 모드 바꾸기
        toggleRef.current();
      // 전환 끝
      }
      // 숨쉬듯 흔들림
      const wobble = !a.expanding && !a.reduce && a.r > 1 ? Math.sin(a.t) * wobbleSize() : 0;
      // 그릴 값
      const next = { x: a.x, y: a.y, r: Math.max(0, a.r + wobble) };
      // 바뀌었을 때만 다시 그림
      if (Math.abs(next.x - last.x) > 0.2 || Math.abs(next.y - last.y) > 0.2 || Math.abs(next.r - last.r) > 0.2) { last = next; setView(next); }
      // 다음 프레임
      raf = requestAnimationFrame(tick);
    // 한 프레임 끝
    };
    // 시작
    raf = requestAnimationFrame(tick);
    // 정리
    return () => cancelAnimationFrame(raf);
  // 처음 한 번만
  }, []);

  // 폰 기울기 → 원 목표 위치 (PC의 마우스 이동 대신)
  useEffect(() => {
    // 움직임 값
    const a = anim.current;
    // 기준 앞뒤 각도 (히어로에 들어올 때 들고 있던 각도가 가운데)
    let base = null;
    // 히어로가 보이는지
    let visible = true;
    // 기울기 값이 들어올 때
    const onOrient = (e) => {
      // 값이 없거나 안 보이면 무시
      if (e.gamma == null || e.beta == null || !visible) return;
      // 처음 각도를 기준으로
      if (base == null) base = e.beta;
      // 기울기 들어오는 중
      a.tilt = true;
      // 손가락으로 누르는 중이면 손가락이 먼저
      if (a.down) return;
      // 영역 크기
      const w = areaRef.current.clientWidth, h = areaRef.current.clientHeight;
      // 좌우 기울기 → x
      a.tx = (w / 2) * (1 + (clamp(e.gamma, -TILT_MAX, TILT_MAX) / TILT_MAX) * 0.9);
      // 앞뒤 기울기 → y
      a.ty = (h / 2) * (1 + (clamp(e.beta - base, -TILT_MAX, TILT_MAX) / TILT_MAX) * 0.9);
      // 원 보이기 (커지는 중·인트로 중이 아니면)
      if (!a.expanding && !introRef.current) a.tr = peekRadius();
    // 기울기 끝
    };
    // 보이는지 감시 (다시 보이면 그때 각도를 새 기준으로)
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) base = null; });
    // 감시 시작
    io.observe(areaRef.current);
    // 바로 듣기 (안드로이드 크롬 등은 https면 권한 없이 값이 들어옴)
    window.addEventListener('deviceorientation', onOrient);
    // 센서 종류
    const D = window.DeviceOrientationEvent;
    // iOS: 첫 터치 때 권한 묻기 (허락하면 위에서 듣고 있던 곳으로 값이 들어옴)
    const ask = () => { if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(() => {}); };
    // 첫 터치 한 번만
    window.addEventListener('touchend', ask, { once: true });
    // 정리
    return () => { window.removeEventListener('deviceorientation', onOrient); window.removeEventListener('touchend', ask); io.disconnect(); };
  // 처음 한 번만
  }, []);

  // 손가락·마우스 위치를 목표로
  const updateTarget = (e) => {
    // 영역 위치
    const box = areaRef.current.getBoundingClientRect();
    // 목표 x
    anim.current.tx = e.clientX - box.left;
    // 목표 y
    anim.current.ty = e.clientY - box.top;
    // 영역 반환
    return box;
  // 함수 끝
  };

  // 누를 때: 원이 손가락 자리에
  const handleDown = (e) => {
    // 누르는 중
    anim.current.down = true;
    // 목표 위치
    updateTarget(e);
    // 원 보이기
    if (!anim.current.expanding) anim.current.tr = peekRadius();
  // 함수 끝
  };

  // 움직일 때: 마우스거나 누르는 중이면 따라감 (PC의 마우스 이동)
  const handleMove = (e) => {
    // 손가락인데 안 누르고 있으면 무시
    if (e.pointerType !== 'mouse' && !anim.current.down) return;
    // 목표 위치
    updateTarget(e);
    // 원 보이기
    if (!anim.current.expanding) anim.current.tr = peekRadius();
  // 함수 끝
  };

  // 뗄 때·벗어날 때: 기울기가 없으면 원 숨김 (PC의 마우스 나감)
  const handleUp = () => {
    // 누르기 끝
    anim.current.down = false;
    // 기울기가 없고 커지는 중이 아니면 숨김
    if (!anim.current.tilt && !anim.current.expanding) anim.current.tr = 0;
  // 함수 끝
  };

  // 탭: 그 자리에서 원이 화면을 다 덮을 때까지 커지고 모드 전환 (PC 클릭과 같음)
  const handleClick = (e) => {
    // 움직임 값
    const a = anim.current;
    // 인트로 중이면 무시
    if (introRef.current) return;
    // 목표 위치 + 영역
    const box = updateTarget(e);
    // 이미 커지는 중이면 무시
    if (a.expanding) return;
    // 줄이기면 바로 전환
    if (a.reduce) { toggleRef.current(); return; }
    // 원이 탭한 자리에서 시작
    a.x = a.tx; a.y = a.ty;
    // 최대 반지름
    a.max = Math.hypot(box.width, box.height) * 1.1;
    // 화면 네 모서리 중 가장 먼 거리 (여기까지 크면 다 덮음)
    a.cover = Math.max(Math.hypot(a.x, a.y), Math.hypot(box.width - a.x, a.y), Math.hypot(a.x, box.height - a.y), Math.hypot(box.width - a.x, box.height - a.y)) + 2;
    // 커지기 시작
    a.expanding = true;
    // 좌표 태그 숨김
    areaRef.current.classList.add('is-expanding');
    // 목표 반지름
    a.tr = a.max;
  // 함수 끝
  };

  // 원 안에 보일 반대 모드
  const dev = mode === 'developer';
  // 화면 좌표 (정수)
  const cursor = { x: Math.round(view.x), y: Math.round(view.y) };

  // 화면에 그릴 내용
  return (
    // 히어로 섹션
    <section id="m-top" data-sec="0" aria-label="히어로" className="m-sec m-hero">
      {/* 두 모드를 겹쳐 담는 영역 (원 위치를 CSS 변수로) */}
      <div ref={areaRef} className="m-hs" style={{ '--cx': `${view.x}px`, '--cy': `${view.y}px`, '--r': `${view.r}px` }} onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={handleUp} onPointerLeave={handleUp} onPointerCancel={handleUp} onClick={handleClick}>
        {/* 바닥: 지금 모드 */}
        <div className="m-hs__layer">{dev ? <DeveloperLayer cursor={cursor} ripple intro={intro} /> : <DesignerLayer cursor={cursor} intro={intro} />}</div>
        {/* 원 안: 반대 모드 */}
        <div className="m-hs__layer m-hs__layer--peek" aria-hidden="true" inert="">{dev ? <DesignerLayer cursor={cursor} intro={intro} /> : <DeveloperLayer cursor={cursor} intro={intro} />}</div>
      {/* 영역 끝 */}
      </div>
    {/* 섹션 끝 */}
    </section>
  );
// 컴포넌트 끝
}
