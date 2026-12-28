// React 기능 불러오기: useEffect(최신 커서 기억), useLayoutEffect(그리기 직전 위치 계산), useState(선택된 메뉴 항목 기억), useRef(DOM·값 참조)
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
// GSAP 애니메이션 라이브러리 (선택 박스가 부드럽게 달라붙는 움직임)
import { gsap } from 'gsap';
// 공통 움직임 도구 (애니메이션 줄이기 확인, 곡선)
import { EASE, reduceMotion } from '../../lib/motion.js';
// 히어로 스타일 불러오기
import '../../../styles/hero.scss';
// 괄호와 안쪽 글자를 따로 감싸는 컴포넌트 ("(" / "0, 1" / ")")
import Paren from '../Paren.jsx';

// 디자이너 히어로 컴포넌트 (피그마 프레임: Hero_designer 108:6503)
// cursor: 커서 좌표 { x, y } (pages/Hero.jsx에서 넘겨줌)
// navSel: 화면 오른쪽 위 메뉴(components/Nav.jsx)에서 마우스를 올린 항목 { coord, rect } (없으면 null)
export default function HeroDesigner({ cursor = { x: 0, y: 0 }, navSel = null }) {
  // 마우스를 올린 메뉴 항목의 좌표·위치·크기 (히어로 기준, 없으면 null)
  const [sel, setSel] = useState(null);
  // 히어로 화면 DOM (메뉴 항목 위치 계산 + GSAP이 위치 변수를 바꿀 대상)
  const heroRef = useRef(null);
  // 가장 최근 커서 좌표 (선택 박스가 커서 자리에서 펼쳐지게 할 때 사용)
  const cursorRef = useRef(cursor);
  // 바로 전에 이미 항목을 선택하고 있었는지 (처음 선택이면 커서에서 펼쳐짐, 아니면 항목 사이를 이동)
  const wasSel = useRef(false);

  // 렌더가 끝날 때마다 최신 커서 좌표 기억
  useEffect(() => { cursorRef.current = cursor; });

  // 메뉴에서 올린 항목이 바뀔 때마다: 항목 위치를 히어로 기준으로 바꾸고, 선택 박스를 GSAP으로 부드럽게 이동
  useLayoutEffect(() => {
    // 항목에서 벗어났으면 선택 해제
    if (!navSel) {
      // 선택 없음
      setSel(null);
      // 다음 선택은 다시 커서에서 시작
      wasSel.current = false;
      // 끝
      return;
    // 분기 끝
    }
    // 히어로의 화면상 위치
    const hb = heroRef.current.getBoundingClientRect();
    // 히어로 왼쪽 위 기준 항목 좌표·크기 (좌표 글자도 같이)
    const next = { coord: navSel.coord, x: navSel.rect.left - hb.left, y: navSel.rect.top - hb.top, w: navSel.rect.width, h: navSel.rect.height };
    // 선택 저장 (is-snapped 클래스·태그 글자용)
    setSel(next);
    // 십자선·선택 박스·태그가 쓰는 CSS 변수의 목표값 (px)
    const to = { '--sx': `${next.x}px`, '--sy': `${next.y}px`, '--sw': `${next.w}px`, '--sh': `${next.h}px` };
    // 애니메이션 줄이기면 바로 그 자리로
    if (reduceMotion()) gsap.set(heroRef.current, to);
    // 처음 선택: 커서 자리의 점에서 항목 크기로 고무줄처럼 늘어나며 달라붙음
    else if (!wasSel.current) gsap.fromTo(heroRef.current, { '--sx': `${cursorRef.current.x}px`, '--sy': `${cursorRef.current.y}px`, '--sw': '0px', '--sh': '0px' }, { ...to, duration: 0.5, ease: EASE.snap, overwrite: 'auto' });
    // 항목 사이 이동: 지금 자리에서 다음 항목으로 부드럽게 이동
    else gsap.to(heroRef.current, { ...to, duration: 0.4, ease: EASE.snap, overwrite: 'auto' });
    // 이제 선택 중
    wasSel.current = true;
  // navSel이 바뀔 때만 실행
  }, [navSel]);

  // 좌표 태그 글자: 항목 선택 중이면 "(0, 1)  258 × 75" (괄호와 좌표는 따로), 아니면 커서 좌표
  const tagText = sel
    // 선택한 항목의 좌표와 크기 (정수로 반올림)
    ? <><Paren cls="hero-tag">{sel.coord}</Paren>{`  ${Math.round(sel.w)} × ${Math.round(sel.h)}`}</>
    // 커서 좌표
    : `X ${cursor.x}  Y ${cursor.y}`;

  // 화면에 그릴 내용 반환
  return (
    // 히어로 전체 영역 (항목 선택 중이면 is-snapped 클래스, 위치 변수는 GSAP이 넣음)
    <section ref={heroRef} className={`hero hero--designer${sel ? ' is-snapped' : ''}`}>
      {/* 배경 모눈 그리드 (칸 수는 _tokens.scss) */}
      <div className="hero__grid" aria-hidden="true" />
      {/* 위쪽 눈금자 (장식용이라 스크린리더에서 숨김) */}
      <div className="hero__ruler-top" aria-hidden="true" />
      {/* 왼쪽 눈금자 */}
      <div className="hero__ruler-left" aria-hidden="true" />
      {/* 가로 기준선 (x축) */}
      <div className="hero__axis-x" aria-hidden="true" />
      {/* 세로 기준선 (y축) */}
      <div className="hero__axis-y" aria-hidden="true" />
      {/* 두 기준선이 만나는 원점의 점 (Ellipse 53) */}
      <div className="hero__origin-dot" aria-hidden="true" />

      {/* 커서(또는 선택한 메뉴 항목) 위치의 세로선 */}
      <div className="hero__cross-x" aria-hidden="true" />
      {/* 커서(또는 선택한 메뉴 항목) 위치의 가로선 */}
      <div className="hero__cross-y" aria-hidden="true" />

      {/* 왼쪽 위 좌표 라벨 (히어로 안에 들어 있어서 모드 전환 원에 같이 덮임 / 다른 섹션에서는 Nav.jsx의 고정 라벨이 보여줌) */}
      <span className="nav-coord nav-coord--designer hero__coord" aria-hidden="true">
        {/* 디자이너 표기: 괄호와 숫자 분리 */}
        <Paren cls="nav-coord">0, 0</Paren>
      {/* 좌표 라벨 끝 */}
      </span>

      {/* 왼쪽 위 (@ZERO) 로고 */}
      <p className="hero__logo">
        {/* 여는 괄호 (72px) */}
        <span className="hero__logo-paren">(</span>
        {/* @ZERO 글자 (64px) */}
        <span className="hero__logo-text">@ZERO</span>
        {/* 닫는 괄호 (72px) */}
        <span className="hero__logo-paren">)</span>
      {/* 로고 끝 */}
      </p>

      {/* 메뉴 항목에 올렸을 때 그 항목을 감싸는 선택 박스 (피그마 선택 표시처럼) */}
      {sel && (
        // 선택 박스
        <div className="hero__select" aria-hidden="true">
          {/* 왼쪽 위 모서리 핸들 */}
          <span className="hero__handle hero__handle--tl" />
          {/* 오른쪽 위 모서리 핸들 */}
          <span className="hero__handle hero__handle--tr" />
          {/* 왼쪽 아래 모서리 핸들 */}
          <span className="hero__handle hero__handle--bl" />
          {/* 오른쪽 아래 모서리 핸들 */}
          <span className="hero__handle hero__handle--br" />
        {/* 선택 박스 끝 */}
        </div>
      // 조건 끝
      )}

      {/* 커서 오른쪽 아래(또는 선택 박스 아래)를 따라다니는 좌표 태그 */}
      <p className="hero__coord-tag" aria-hidden="true">{tagText}</p>

      {/* 왼쪽 아래 메인 타이틀 */}
      <h1 className="hero__title">
        {/* 윗줄: 직업 */}
        <span className="hero__role">DESIGNER</span>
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

      {/* 오른쪽 아래 안내 문구 */}
      <p className="hero__hint">커서를 움직여 보고, 클릭해 보세요</p>
    {/* 히어로 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
