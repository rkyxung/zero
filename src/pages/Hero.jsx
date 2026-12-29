// React 기능 불러오기: useEffect(애니메이션 시작/정리), useRef(화면에 안 그리는 값 기억), useState(화면에 그리는 값 기억)
import { useEffect, useRef, useState } from 'react';
// 디자이너 히어로 컴포넌트 불러오기
import HeroDesigner from '../components/Hero/Hero_designer.jsx';
// 개발자 히어로 컴포넌트 불러오기
import HeroDeveloper from '../components/Hero/Hero_developer.jsx';

// 엿보기 원 반지름: 피그마 1920 프레임에서 60px (화면 너비에 비례하도록 계산)
const peekRadius = () => (window.innerWidth * 60) / 1920;
// 원이 출렁이는 크기: 1920 프레임에서 ±3px
const wobbleSize = () => (window.innerWidth * 3) / 1920;
// 히어로 페이지: 커서를 따라다니는 원 안에 반대 모드가 보이고, 클릭하면 원이 커지며 모드가 바뀜
// mode: 지금 바닥에 깔린 모드 ('designer' 또는 'developer', App.jsx가 페이지 전체 모드로 관리)
// onToggle: 원이 화면을 다 덮었을 때 페이지 전체 모드를 뒤집는 함수 (App.jsx)
// navSel: 디자이너 메뉴에서 마우스를 올린 항목 (선택 박스용, 없으면 null)
export default function Hero({ mode = 'designer', onToggle = () => {}, navSel = null }) {
  // 애니메이션 루프 안에서 항상 최신 onToggle을 부르기 위한 참조
  const toggleRef = useRef(onToggle);
  // 렌더가 끝날 때마다 최신 함수로 바꿔 둠
  useEffect(() => { toggleRef.current = onToggle; });
  // 화면에 그릴 원 위치(x, y)와 반지름(r) (px, 히어로 왼쪽 위 기준)
  const [view, setView] = useState({ x: 0, y: 0, r: 0 });
  // 히어로 영역 DOM (크기·위치 측정용)
  const areaRef = useRef(null);
  // 애니메이션 계산용 값들 (매 프레임 바뀌지만 그 자체로는 화면을 다시 그리지 않음)
  const anim = useRef({
    // 지금 원 위치·반지름
    x: 0, y: 0, r: 0,
    // 따라가야 할 목표 위치·반지름
    tx: 0, ty: 0, tr: 0,
    // 클릭해서 원이 화면 전체로 커지는 중인지
    expanding: false,
    // 클릭 전환 때 원이 커지는 목표 반지름
    max: 0,
    // 화면을 다 덮는 반지름 (여기 닿으면 바로 모드 전환)
    cover: 0,
    // 출렁임 계산용 시간
    t: 0,
    // 애니메이션 줄이기 설정 여부
    reduce: false,
  // anim 끝
  });

  // 처음 화면에 나타날 때 애니메이션 루프 시작
  useEffect(() => {
    // anim 값 꺼내기
    const a = anim.current;
    // 히어로 영역 크기 측정
    const box = areaRef.current.getBoundingClientRect();
    // 원의 시작 위치를 화면 가운데로 (와이어프레임과 같음)
    a.x = a.tx = box.width / 2;
    // 세로 가운데
    a.y = a.ty = box.height / 2;
    // 애니메이션 줄이기 설정 확인
    a.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 마지막으로 화면에 그린 값 (같으면 다시 그리지 않기 위해)
    let last = { x: -1, y: -1, r: -1 };
    // requestAnimationFrame 번호 (정리할 때 필요)
    let raf;
    // 직전 프레임 시각 (ms)
    let prev = performance.now();

    // 60fps 기준 비율 k를 실제 프레임 간격에 맞게 바꾸는 함수
    // (120Hz·240Hz 모니터에서도 60Hz와 같은 속도로 움직이게)
    const ease = (k, steps) => 1 - Math.pow(1 - k, steps);

    // 매 프레임 실행되는 함수 (now: 지금 시각 ms)
    const tick = (now) => {
      // 지난 프레임부터 흐른 시간을 60fps 프레임 수로 환산 (탭 전환 등으로 너무 길면 최대 4프레임)
      const steps = Math.min((now - prev) / (1000 / 60), 4);
      // 지금 시각 기억
      prev = now;
      // 애니메이션 줄이기면 목표값으로 바로 이동
      if (a.reduce) {
        // 위치·반지름을 목표와 같게
        a.x = a.tx; a.y = a.ty; a.r = a.tr;
      // 아니면 부드럽게 따라가기
      } else {
        // 출렁임 시간 증가 (60fps 기준 프레임당 0.05)
        a.t += 0.05 * steps;
        // 위치는 60fps 기준 남은 거리의 18%씩 따라감 (살짝 늦게 따라오는 느낌)
        a.x += (a.tx - a.x) * ease(0.18, steps);
        // 세로 위치도 같은 방식
        a.y += (a.ty - a.y) * ease(0.18, steps);
        // 반지름은 커질 때 9%, 평소 14%씩 따라감
        a.r += (a.tr - a.r) * ease(a.expanding ? 0.09 : 0.14, steps);
      // 분기 끝
      }

      // 원이 화면을 다 덮은 순간 바로 모드 전환 (커서에서 가장 먼 모서리까지 닿으면 → 다음 원이 더 빨리 나타남)
      if (a.expanding && a.r >= a.cover) {
        // 커지는 중 끝
        a.expanding = false;
        // 전환 중 표시 끔 (좌표 태그 다시 보임)
        areaRef.current?.classList.remove('is-expanding');
        // 원을 0부터 다시 시작
        a.r = 0;
        // 다시 엿보기 크기로 커지게
        a.tr = peekRadius();
        // 페이지 전체 모드 뒤집기 (바닥 화면 = 방금 원이 덮은 화면)
        toggleRef.current();
      // 전환 끝
      }

      // 출렁임: 커지는 중이 아니고 원이 보일 때만 ±3px
      const wobble = !a.expanding && !a.reduce && a.r > 1 ? Math.sin(a.t) * wobbleSize() : 0;
      // 이번 프레임에 그릴 값
      const next = { x: a.x, y: a.y, r: Math.max(0, a.r + wobble) };
      // 이전 프레임과 0.2px 이상 달라졌을 때만 화면 갱신 (가만히 있을 때 불필요한 렌더 방지)
      if (Math.abs(next.x - last.x) > 0.2 || Math.abs(next.y - last.y) > 0.2 || Math.abs(next.r - last.r) > 0.2) {
        // 마지막 값 기억
        last = next;
        // 화면 다시 그리기
        setView(next);
      // 갱신 끝
      }

      // 다음 프레임 예약
      raf = requestAnimationFrame(tick);
    // tick 끝
    };

    // 첫 프레임 시작
    raf = requestAnimationFrame(tick);
    // 컴포넌트가 사라질 때 루프 정지
    return () => cancelAnimationFrame(raf);
  // 처음 한 번만 실행
  }, []);

  // 마우스 위치를 히어로 기준 좌표로 바꿔서 목표 위치에 저장하는 함수
  const updateTarget = (e) => {
    // 히어로 영역의 화면상 위치·크기
    const box = areaRef.current.getBoundingClientRect();
    // 목표 x = 마우스 x - 히어로 왼쪽
    anim.current.tx = e.clientX - box.left;
    // 목표 y = 마우스 y - 히어로 위쪽
    anim.current.ty = e.clientY - box.top;
    // 크기는 클릭 처리에서 사용
    return box;
  // 함수 끝
  };

  // 마우스를 움직일 때: 원이 커서를 따라오고 엿보기 크기로 열림
  const handleMove = (e) => {
    // 목표 위치 갱신
    updateTarget(e);
    // 클릭 전환 중이 아니면 엿보기 크기로
    if (!anim.current.expanding) anim.current.tr = peekRadius();
  // 함수 끝
  };

  // 마우스가 히어로 밖으로 나갈 때 (화면에 고정된 메뉴 위로 올라갈 때 포함): 원을 닫음
  const handleLeave = () => {
    // 클릭 전환 중이 아니면 반지름 0으로
    if (!anim.current.expanding) anim.current.tr = 0;
  // 함수 끝
  };

  // 클릭할 때: 원이 화면 전체로 커지며 모드 전환
  const handleClick = (e) => {
    // anim 값 꺼내기
    const a = anim.current;
    // 목표 위치 갱신 + 히어로 크기 받기
    const box = updateTarget(e);
    // 이미 전환 중이면 무시
    if (a.expanding) return;
    // 애니메이션 줄이기면 원 없이 바로 전환
    if (a.reduce) {
      // 페이지 전체 모드 뒤집기
      onToggle();
      // 끝
      return;
    // 분기 끝
    }
    // 화면 대각선의 1.1배를 목표로 커짐 (커지는 속도는 그대로)
    a.max = Math.hypot(box.width, box.height) * 1.1;
    // 원 가운데(지금 원 위치)에서 가장 먼 모서리까지 거리 + 2px = 화면을 다 덮는 반지름
    a.cover = Math.max(Math.hypot(a.x, a.y), Math.hypot(box.width - a.x, a.y), Math.hypot(a.x, box.height - a.y), Math.hypot(box.width - a.x, box.height - a.y)) + 2;
    // 커지는 중 표시
    a.expanding = true;
    // 전환 중 표시 (디자이너 좌표 태그를 누르는 순간 바로 숨김, hero.scss)
    areaRef.current.classList.add('is-expanding');
    // 목표 반지름을 최대로
    a.tr = a.max;
  // 함수 끝
  };

  // 바닥에 깔 화면 (지금 모드)
  const Base = mode === 'designer' ? HeroDesigner : HeroDeveloper;
  // 원 안에 보일 화면 (반대 모드)
  const Peek = mode === 'designer' ? HeroDeveloper : HeroDesigner;
  // 화면에 보여줄 커서 좌표 (정수로 반올림)
  const cursor = { x: Math.round(view.x), y: Math.round(view.y) };

  // 화면에 그릴 내용 반환
  return (
    // 히어로 전체 영역: 원 위치·반지름을 CSS 변수로 넘김 (hero.scss에서 사용)
    <div
      // 크기 측정용 참조
      ref={areaRef}
      // 스타일 클래스
      className="hero-switch"
      // 원 중심 x (px)
      style={{ '--cx': `${view.x}px`, '--cy': `${view.y}px`, '--r': `${view.r}px` }}
      // 마우스 이동
      onPointerMove={handleMove}
      // 마우스가 나감
      onPointerLeave={handleLeave}
      // 클릭
      onClick={handleClick}
    // 여는 태그 끝
    >
      {/* 바닥 화면 (지금 모드) */}
      <div className="hero-switch__layer">
        {/* 지금 모드의 히어로 (개발자면 커서 원 바깥 점 일렁임 켬) */}
        <Base cursor={cursor} navSel={navSel} ripple={mode === 'developer'} />
      {/* 바닥 화면 끝 */}
      </div>
      {/* 원 안에만 보이는 반대 모드 화면 (스크린리더·키보드에서 제외) */}
      <div className="hero-switch__layer hero-switch__layer--peek" aria-hidden="true" inert>
        {/* 반대 모드의 히어로 */}
        <Peek cursor={cursor} />
      {/* 엿보기 화면 끝 */}
      </div>
    {/* 히어로 전체 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}
