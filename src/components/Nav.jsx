// React 기능 불러오기: useEffect(열릴 때 애니메이션), useLayoutEffect(선택 박스 위치를 그리기 전에), useRef(DOM 참조), useState(메뉴 열림·마우스 올린 항목 기억)
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
// GSAP 애니메이션 라이브러리
import { gsap } from 'gsap';
// 공통 움직임 도구 (애니메이션 줄이기 확인, 곡선, 눌림 효과)
import { EASE, reduceMotion, squish } from '../lib/motion.js';
// 스크롤 스냅과 같은 속도로 섹션 이동
import { scrollToEl } from '../lib/sectionSnap.js';
// 메뉴 스타일 불러오기
import '../../styles/nav.scss';
// 괄호와 안쪽 글자를 따로 감싸는 컴포넌트 ("(" / "0, 1" / ")")
import Paren from './Paren.jsx';

// 섹션 메뉴 항목 목록 (디자이너 좌표, 디자이너 이름, 개발자 함수 이름, 개발자 좌표, 이동할 섹션 id)
export const NAV_ITEMS = [
  // 첫 번째: 히어로
  { coord: '0, 0', label: 'ZERO', fn: 'zero()', devCoord: '0, 0', id: 'top' },
  // 두 번째: 프로필
  { coord: '0, 1', label: 'PROFILE', fn: 'profile()', devCoord: '1, 0', id: 'profile' },
  // 세 번째: 프로젝트
  { coord: '0, 2', label: 'PROJECT', fn: 'project()', devCoord: '2, 0', id: 'projects' },
  // 네 번째: 연락처
  { coord: '0, 3', label: 'CONTACT', fn: 'contact()', devCoord: '3, 0', id: 'contact' },
// 목록 끝
];

// 화면에 고정된 내비게이션 두 개
// 1) 왼쪽 위 좌표 라벨: 지금 보고 있는 섹션 좌표 (0, 0) → (0, 1) → … 를 보여주고, 누르면 (0, 0)으로 이동
// 2) 오른쪽 위 섹션 메뉴 (파란 버튼 + 펼쳐지는 목록)
// mode: 'designer'(파란 테두리 목록) 또는 'developer'(어두운 goTo 패널)
// current: 지금 보고 있는 섹션 번호 (파란 배경으로 표시)
// onItemHover: 항목에 올리면 { coord, label, rect }, 벗어나면 null을 알려주는 함수 (디자이너 히어로 선택 박스용)
// onToggleMode: 메뉴 맨 위 토글을 누르면 디자이너 ↔ 개발자 모드를 바꾸는 함수 (App.jsx)
export default function Nav({ mode = 'designer', current = 0, onItemHover = () => {}, onToggleMode = () => {} }) {
  // 메뉴가 펼쳐져 있는지
  const [open, setOpen] = useState(false);
  // 마우스를 올린 항목 번호 (없으면 -1)
  const [hover, setHover] = useState(-1);
  // 개발자 모드인지
  const dev = mode === 'developer';
  // 토글 손잡이가 반대쪽으로 넘어가는 중인지 (넘어간 뒤 모드가 바뀜)
  const [flip, setFlip] = useState(false);
  // 모드 바꾸기 예약 타이머
  const flipTimer = useRef(0);
  // 모드가 바뀌면 손잡이 상태 초기화 (새 모드의 자리에서 시작)
  useEffect(() => setFlip(false), [mode]);
  // 사라질 때 예약 취소
  useEffect(() => () => clearTimeout(flipTimer.current), []);
  // 토글을 눌렀을 때: 손잡이가 미끄러지며 색이 바뀌고(0.35초) → 드롭다운이 닫히고(0.3초) → 다 닫힌 뒤 모드 전환
  // (레이아웃이 다른 두 메뉴가 열린 채로 바뀌면 어색해서, 닫힌 상태에서 바꿈)
  const toggleMode = () => {
    // 이미 넘어가는 중이면 무시
    if (flip) return;
    // 손잡이 이동 시작
    setFlip(true);
    // 손잡이가 다 넘어가면 드롭다운 닫기
    flipTimer.current = setTimeout(() => {
      // 드롭다운 닫기 (위로 접히는 움직임)
      closeNav();
      // 다 접힌 뒤 모드 바꾸기
      flipTimer.current = setTimeout(onToggleMode, 300);
    // 손잡이 이동 시간 (nav.scss 0.35초와 같음)
    }, 350);
  // 함수 끝
  };
  // 토글 버튼 (디자이너: 파란 알약 + 왼쪽 흰 손잡이 / 개발자: 어두운 알약 + 오른쪽 파란 손잡이)
  const toggle = (
    // 스위치 버튼
    <button
      // 폼 제출 버튼이 아님
      type="button"
      // 스타일 클래스 (넘어가는 중이면 is-flip)
      className={`nav__toggle${flip ? ' is-flip' : ''}`}
      // 켜고 끄는 스위치 역할
      role="switch"
      // 켜짐 = 개발자 모드
      aria-checked={dev}
      // 스크린리더용 이름
      aria-label={dev ? '디자이너 모드로 바꾸기' : '개발자 모드로 바꾸기'}
      // 누르면 모드 전환
      onClick={toggleMode}
    // 여는 태그 끝
    >
      {/* 동그란 손잡이 */}
      <span className="nav__knob" aria-hidden="true" />
    {/* 토글 끝 */}
    </button>
  );
  // 메뉴 전체 DOM (항목 애니메이션용)
  const navRef = useRef(null);
  // 메뉴 버튼 DOM (눌림 효과용)
  const btnRef = useRef(null);
  // 선택 박스에 보여줄 항목 { coord, rect } (디자이너, 히어로 밖 섹션에서만 / 없으면 null)
  const [sel, setSel] = useState(null);
  // 선택 박스 묶음 DOM (GSAP이 위치 변수를 바꿀 대상)
  const selRef = useRef(null);
  // 바로 전에 이미 선택 중이었는지 (처음이면 마우스 자리에서 펼쳐지고, 아니면 항목 사이를 이동)
  const wasSel = useRef(false);
  // 항목에 들어온 순간의 마우스 위치 (선택 박스가 여기서 펼쳐짐)
  const pointer = useRef({ x: 0, y: 0 });

  // 선택한 항목이 바뀔 때: 선택 박스가 항목을 감싸도록 부드럽게 이동 (히어로의 선택 박스와 같은 움직임)
  useLayoutEffect(() => {
    // 선택이 없으면
    if (!sel) {
      // 다음 선택은 다시 마우스 자리에서 시작
      wasSel.current = false;
      // 끝
      return;
    // 분기 끝
    }
    // 항목의 화면 위치·크기 (px)
    const to = { '--sx': `${sel.rect.left}px`, '--sy': `${sel.rect.top}px`, '--sw': `${sel.rect.width}px`, '--sh': `${sel.rect.height}px` };
    // 애니메이션 줄이기면 바로 그 자리로
    if (reduceMotion()) gsap.set(selRef.current, to);
    // 처음 선택: 마우스 자리의 점에서 항목 크기로 고무줄처럼 늘어나며 달라붙음
    else if (!wasSel.current) gsap.fromTo(selRef.current, { '--sx': `${pointer.current.x}px`, '--sy': `${pointer.current.y}px`, '--sw': '0px', '--sh': '0px' }, { ...to, duration: 0.5, ease: EASE.snap, overwrite: 'auto' });
    // 항목 사이 이동: 지금 자리에서 다음 항목으로
    else gsap.to(selRef.current, { ...to, duration: 0.4, ease: EASE.snap, overwrite: 'auto' });
    // 이제 선택 중
    wasSel.current = true;
  // 선택이 바뀔 때마다
  }, [sel]);

  // 메뉴가 열릴 때: 항목들이 위에서 하나씩 살짝 내려옴 (GSAP)
  useEffect(() => {
    // 닫힐 때나 애니메이션 줄이기면 생략
    if (!open || reduceMotion()) return;
    // 패널 제목·항목 링크들
    const items = navRef.current.querySelectorAll('.nav__head, .nav__item, .nav__code');
    // 6px 위에서 내려오며 나타나게, 0.03초 간격으로 차례로
    const tween = gsap.fromTo(items, { y: -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.03, ease: EASE.pop, overwrite: 'auto' });
    // 다시 닫히면 남은 애니메이션 정리하고 원래 상태로
    return () => { tween.kill(); gsap.set(items, { clearProps: 'transform,opacity' }); };
  // 열림 상태·모드가 바뀔 때마다
  }, [open, mode]);

  // 메뉴 열기 (마우스를 올리거나 키보드로 들어왔을 때)
  const openNav = () => setOpen(true);

  // 메뉴 닫기 (마우스가 나가거나 키보드 포커스가 빠져나갔을 때)
  const closeNav = () => {
    // 접힘 상태로
    setOpen(false);
    // 올린 항목 없음
    setHover(-1);
    // 선택 박스 숨김
    setSel(null);
    // 부모에게 "선택 해제" 알림
    onItemHover(null);
  // 함수 끝
  };

  // 키보드 포커스가 메뉴 밖으로 나갔을 때만 닫기 (메뉴 안의 다른 항목으로 옮길 때는 유지)
  const handleBlur = (e) => {
    // 새로 포커스 받은 요소가 메뉴 안이 아니면 닫기
    if (!e.currentTarget.contains(e.relatedTarget)) closeNav();
  // 함수 끝
  };

  // 항목에 올라갔을 때 (마우스 또는 키보드)
  const enterItem = (e, i) => {
    // 올린 항목 번호 기억 (연한 배경)
    setHover(i);
    // 항목의 화면상 위치·크기
    const rect = e.currentTarget.getBoundingClientRect();
    // 부모에게 항목 정보와 화면상 위치·크기 전달 (히어로는 자체 선택 박스를 그림)
    onItemHover({ ...NAV_ITEMS[i], rect });
    // 마우스로 들어왔으면 그 위치, 키보드면 항목 가운데에서 펼쳐짐
    pointer.current = e.clientX ? { x: e.clientX, y: e.clientY } : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    // 디자이너이고 히어로가 아닌 섹션이면 메뉴가 직접 선택 박스를 그림
    setSel(!dev && current !== 0 ? { coord: NAV_ITEMS[i].coord, rect } : null);
  // 함수 끝
  };

  // 항목에서 벗어났을 때
  const leaveItem = () => {
    // 올린 항목 없음
    setHover(-1);
    // 선택 박스 숨김
    setSel(null);
    // 부모에게 "선택 해제" 알림
    onItemHover(null);
  // 함수 끝
  };

  // 항목을 눌렀을 때: 해당 섹션으로 부드럽게 스크롤하고 메뉴 닫기
  const goTo = (e, item) => {
    // 링크 기본 동작(주소창 # 변경) 막기
    e.preventDefault();
    // 이동할 섹션 찾기
    const target = document.getElementById(item.id);
    // 섹션이 있으면 스크롤 스냅과 같은 속도로 이동 (애니메이션 줄이기면 바로)
    scrollToEl(target);
    // 누른 항목이 살짝 눌렸다 돌아오는 효과
    squish(e.currentTarget);
    // 메뉴 닫기 (와이어프레임: 누르면 닫힘)
    closeNav();
  // 함수 끝
  };

  // 항목 링크에 공통으로 붙는 속성들 (디자이너·개발자 둘 다 사용)
  const itemProps = (item, i) => ({
    // 이동할 섹션 주소 (자바스크립트가 꺼져도 동작)
    href: `#${item.id}`,
    // 지금 보고 있는 섹션임을 스크린리더에 알림
    'aria-current': i === current ? 'location' : undefined,
    // 마우스를 올리면 선택
    onPointerEnter: (e) => enterItem(e, i),
    // 마우스가 나가면 선택 해제
    onPointerLeave: leaveItem,
    // 키보드로 와도 선택
    onFocus: (e) => enterItem(e, i),
    // 누르면 섹션으로 이동
    onClick: (e) => goTo(e, item),
  // 속성 끝
  });

  // 지금 섹션 정보 (없으면 첫 번째)
  const here = NAV_ITEMS[current] || NAV_ITEMS[0];

  // 왼쪽 위 좌표 라벨을 눌렀을 때: (0, 0) 히어로로 이동
  const goHome = (e) => goTo(e, NAV_ITEMS[0]);

  // 화면에 그릴 내용 반환
  return (
    // 좌표 라벨 + 메뉴 묶음
    <>
    {/* 왼쪽 위 좌표 라벨: 모드마다 각자의 라벨 (하나를 바꾸지 않고 통째로 갈아 끼워서 늦게 바뀌는 느낌 없음) */}
    {dev ? (
      // 개발자 라벨
      <button
        // 모드가 바뀌면 새 요소로 갈아 끼움 (이전 라벨 재사용 안 함)
        key="coord-developer"
        // 폼 제출 버튼이 아님
        type="button"
        // 스타일 클래스 (개발자 글꼴, 히어로면 is-origin)
        className={`nav-coord nav-coord--developer${current === 0 ? ' is-origin' : ''}`}
        // 스크린리더용 이름 (지금 위치 + 누르면 처음으로)
        aria-label={`지금 위치 (${here.devCoord}) ${here.label}, 누르면 처음으로 이동`}
        // 누르면 (0, 0)으로
        onClick={goHome}
      // 여는 태그 끝
      >
        {/* 개발자: x축 (1, 0)·코드 글씨 그대로 */}
        {`(${here.devCoord})`}
      {/* 개발자 라벨 끝 */}
      </button>
    ) : (
      // 디자이너 라벨
      <button
        // 모드가 바뀌면 새 요소로 갈아 끼움 (이전 라벨 재사용 안 함)
        key="coord-designer"
        // 폼 제출 버튼이 아님
        type="button"
        // 스타일 클래스 (디자이너 글꼴, 히어로면 is-origin)
        className={`nav-coord nav-coord--designer${current === 0 ? ' is-origin' : ''}`}
        // 스크린리더용 이름 (지금 위치 + 누르면 처음으로)
        aria-label={`지금 위치 (${here.coord}) ${here.label}, 누르면 처음으로 이동`}
        // 누르면 (0, 0)으로
        onClick={goHome}
      // 여는 태그 끝
      >
        {/* 디자이너: y축 (0, 1)·괄호 크게 */}
        <Paren cls="nav-coord">{here.coord}</Paren>
      {/* 디자이너 라벨 끝 */}
      </button>
    )}

    {/* 메뉴 전체 (모드 클래스 + 펼침 상태면 is-open) */}
    <nav
      // 항목 애니메이션용 참조
      ref={navRef}
      // 스타일 클래스
      className={`nav nav--${mode}${open ? ' is-open' : ''}`}
      // 스크린리더용 이름
      aria-label="섹션 이동"
      // 마우스가 들어오면 열기
      onPointerEnter={openNav}
      // 마우스가 나가면 닫기
      onPointerLeave={closeNav}
      // 키보드 포커스가 들어오면 열기
      onFocus={openNav}
      // 키보드 포커스가 빠져나가면 닫기
      onBlur={handleBlur}
    // 여는 태그 끝
    >
      {/* 메뉴 버튼 (파란 정사각형, 피그마 H_btn 78 × 78) */}
      <button
        // 폼 제출 버튼이 아님
        type="button"
        // 스타일 클래스
        className="nav__button"
        // 스크린리더용 이름
        aria-label="섹션 메뉴"
        // 펼침 여부를 스크린리더에 알림
        aria-expanded={open}
        // 눌림 효과용 참조
        ref={btnRef}
        // 터치 화면에서 눌렀을 때도 열리고, 꾹 눌렸다 튕기는 효과
        onClick={() => { openNav(); squish(btnRef.current); }}
      // 여는 태그 끝
      >
        {/* 선 3개: 닫히면 햄버거, 열리면 디자이너는 ↙ 화살표 / 개발자는 >_ 로 모양이 바뀜 */}
        <span className="nav__bars" aria-hidden="true">
          {/* 첫 번째 선 */}
          <span className="nav__bar nav__bar--1" />
          {/* 두 번째 선 */}
          <span className="nav__bar nav__bar--2" />
          {/* 세 번째 선 */}
          <span className="nav__bar nav__bar--3" />
        {/* 선 묶음 끝 */}
        </span>
      {/* 버튼 끝 */}
      </button>

      {/* 개발자 모드: 어두운 goTo(section) 패널 */}
      {dev ? (
        // 패널 전체
        <div className="nav__panel">
          {/* 패널 제목 줄 (왼쪽 goTo(section), 오른쪽 모드 토글) */}
          <div className="nav__head">
            {/* 제목 글자 */}
            <span aria-hidden="true">
              {/* 흐린 goTo( */}
              <span className="nav__dim">goTo(</span>
              {/* 밝은 section */}
              section
              {/* 흐린 ) */}
              <span className="nav__dim">)</span>
            {/* 제목 글자 끝 */}
            </span>
            {/* 디자이너 ↔ 개발자 토글 */}
            {toggle}
          {/* 제목 끝 */}
          </div>
          {/* 함수 목록 */}
          <ul className="nav__list">
            {/* 항목마다 한 줄씩 */}
            {NAV_ITEMS.map((item, i) => (
              // 항목 하나
              <li key={item.id}>
                {/* 섹션으로 이동하는 링크 (지금 섹션은 is-current, 올린 항목은 is-hover) */}
                <a className={`nav__code${i === current ? ' is-current' : ''}${i === hover ? ' is-hover' : ''}`} {...itemProps(item, i)}>
                  {/* 함수 이름 (예: profile()) */}
                  <span className="nav__fn">{item.fn}</span>
                  {/* 오른쪽 작은 좌표 (예: (1, 0)) */}
                  <span className="nav__coord">({item.devCoord})</span>
                {/* 링크 끝 */}
                </a>
              {/* 항목 끝 */}
              </li>
            // 반복 끝
            ))}
          {/* 목록 끝 */}
          </ul>
        {/* 패널 끝 */}
        </div>
      // 디자이너 모드
      ) : (
        // 파란 테두리 항목 목록
        <ul className="nav__list">
          {/* 맨 위 INDEX 줄 (왼쪽 INDEX 글자, 오른쪽 모드 토글) */}
          <li className="nav__index">
            {/* INDEX 글자 */}
            <span className="nav__index-label" aria-hidden="true">INDEX</span>
            {/* 디자이너 ↔ 개발자 토글 */}
            {toggle}
          {/* INDEX 줄 끝 */}
          </li>
          {/* 항목마다 한 줄씩 */}
          {NAV_ITEMS.map((item, i) => (
            // 항목 하나
            <li key={item.id}>
              {/* 섹션으로 이동하는 링크 (지금 섹션은 파란 배경, 올린 항목은 연한 파랑) */}
              <a className={`nav__item${i === current ? ' is-current' : ''}${i === hover ? ' is-hover' : ''}`} {...itemProps(item, i)}>
                {/* ( / 좌표 숫자 / ) 따로 (괄호 32px, 숫자 28px) */}
                <Paren cls="nav">{item.coord}</Paren>
                {/* 섹션 이름 (앞에 한 칸 띄움) */}
                {` ${item.label}`}
              {/* 링크 끝 */}
              </a>
            {/* 항목 끝 */}
            </li>
          // 반복 끝
          ))}
        {/* 목록 끝 */}
        </ul>
      // 모드 분기 끝
      )}
    {/* 메뉴 끝 */}
    </nav>

    {/* 메뉴 항목 선택 박스 + 좌표 태그 (디자이너, 히어로 밖 모든 섹션 / 위치는 GSAP이 CSS 변수로) */}
    {!dev && (
      // 선택 박스 묶음 (선택 중이면 is-on)
      <div ref={selRef} className={`nav-select${sel ? ' is-on' : ''}`} aria-hidden="true">
        {/* 항목을 감싸는 파란 박스 */}
        <div className="nav-select__box">
          {/* 왼쪽 위 모서리 핸들 */}
          <span className="nav-select__handle nav-select__handle--tl" />
          {/* 오른쪽 위 모서리 핸들 */}
          <span className="nav-select__handle nav-select__handle--tr" />
          {/* 왼쪽 아래 모서리 핸들 */}
          <span className="nav-select__handle nav-select__handle--bl" />
          {/* 오른쪽 아래 모서리 핸들 */}
          <span className="nav-select__handle nav-select__handle--br" />
        {/* 박스 끝 */}
        </div>
        {/* 박스 아래 좌표·크기 태그 (예: (0, 2)  236 × 59) */}
        <p className="nav-select__tag">{sel && <><Paren cls="nav-select">{sel.coord}</Paren>{`  ${Math.round(sel.rect.width)} × ${Math.round(sel.rect.height)}`}</>}</p>
      {/* 선택 박스 묶음 끝 */}
      </div>
    // 조건 끝
    )}
    {/* 묶음 끝 */}
    </>
  // 반환 끝
  );
// 컴포넌트 끝
}
