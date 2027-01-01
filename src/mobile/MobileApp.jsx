// 모바일 전용 스타일 (390 기준 mvw 단위)
import '../../styles/mobile.scss';
// React 기능 불러오기: useCallback(함수 기억), useEffect(감시·타이머), useRef(값 기억), useState(상태 기억)
import { useCallback, useEffect, useRef, useState } from 'react';
// 랜딩 (PC와 같은 컴포넌트, mobile 옵션으로 크기만 모바일에 맞춤)
import Landing from '../pages/Landing.jsx';
// 디자이너 좌표 괄호 (PC 좌표 라벨과 같은 모양)
import Paren from '../components/Paren.jsx';
// 모바일 히어로
import MHero from './MHero.jsx';
// 모바일 프로필 + 소개
import MProfile from './MProfile.jsx';
// 모바일 프로젝트
import MProjects from './MProjects.jsx';
// 모바일 연락처
import MContact from './MContact.jsx';

// 섹션 메뉴 목록 (디자이너 이름 / 개발자 이름)
const NAV = [
  // 히어로
  { id: 'm-top', d: 'ZERO', v: 'zero()' },
  // 프로필
  { id: 'm-profile', d: 'PROFILE', v: 'profile()' },
  // 프로젝트
  { id: 'm-projects', d: 'PROJECT', v: 'project()' },
  // 연락처
  { id: 'm-contact', d: 'CONTACT', v: 'contact()' },
// 목록 끝
];

// 사용자가 "애니메이션 줄이기"를 켰는지
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// 시작 모드 (50% 확률)
const pickMode = () => (Math.random() < 0.5 ? 'designer' : 'developer');
// 토글 손잡이가 넘어가는 시간 (PC nav 0.35초와 같음)
const KNOB_MS = 350;
// 메뉴가 접히는 시간 (PC nav 0.3초와 같음)
const CLOSE_MS = 300;

// 모바일 앱 전체
export default function MobileApp() {
  // 지금 모드 (designer / developer)
  const [mode, setMode] = useState(pickMode);
  // 랜딩이 떠 있는지 (애니메이션 줄이기면 PC처럼 건너뜀)
  const [landingOn, setLandingOn] = useState(() => !reduced());
  // 랜딩이 히어로에 내려앉았는지 (PC introDone: 메뉴·좌표가 이때 나타남)
  const [landed, setLanded] = useState(() => reduced());
  // 메뉴가 열렸는지
  const [menu, setMenu] = useState(false);
  // 토글 손잡이가 넘어가는 중인지 (PC와 같음)
  const [flip, setFlip] = useState(false);
  // 지금 보고 있는 섹션 번호 (0 히어로 / 1 프로필 / 2 프로젝트 / 3 연락처)
  const [sec, setSec] = useState(0);
  // 잠깐 뜨는 안내 글자 (복사 완료 등)
  const [toast, setToast] = useState('');
  // 푸터가 보이는지 (보이면 맨 위로 버튼 숨김)
  const [footOn, setFootOn] = useState(false);
  // 스크롤 영역 요소
  const scrollRef = useRef(null);
  // 안내 글자 타이머
  const toastTimer = useRef(0);
  // 토글 타이머
  const flipTimer = useRef(0);
  // 개발자 모드인지
  const dev = mode === 'developer';

  // 랜딩이 히어로에 내려앉을 때 (한 번만 만든 함수: 랜딩 타이머가 다시 시작되지 않게)
  const handleLand = useCallback(() => setLanded(true), []);
  // 랜딩이 끝날 때 (누르면 바로 끝)
  const handleFinish = useCallback(() => { setLanded(true); setLandingOn(false); }, []);

  // 모드가 바뀌면 토글 손잡이 초기화 (PC와 같음)
  useEffect(() => setFlip(false), [mode]);

  // 지금 화면 가운데에 있는 섹션 찾기 (상단 좌표·메뉴 강조용)
  useEffect(() => {
    // 스크롤 영역
    const root = scrollRef.current;
    // 화면 가운데 10% 띠에 들어온 섹션을 지금 섹션으로
    const io = new IntersectionObserver((entries) => {
      // 들어온 섹션마다
      entries.forEach((en) => {
        // 들어왔으면 그 섹션 번호로
        if (en.isIntersecting) setSec(Number(en.target.dataset.sec));
      // 반복 끝
      });
    // 가운데 띠 설정
    }, { root, rootMargin: '-45% 0px -45% 0px' });
    // data-sec가 있는 모든 섹션 감시
    root.querySelectorAll('[data-sec]').forEach((el) => io.observe(el));
    // 푸터가 조금이라도 보이는지 감시
    const fo = new IntersectionObserver(([en]) => setFootOn(en.isIntersecting), { root, threshold: 0.2 });
    // 푸터 감시 시작
    fo.observe(root.querySelector('.m-foot'));
    // 정리: 감시 중지
    return () => { io.disconnect(); fo.disconnect(); };
  // 처음 한 번만
  }, []);

  // 정리: 남은 타이머 취소
  useEffect(() => () => { clearTimeout(toastTimer.current); clearTimeout(flipTimer.current); }, []);

  // 안내 글자 잠깐 보여주기
  const showToast = useCallback((text) => {
    // 글자 설정
    setToast(text);
    // 전 타이머 취소
    clearTimeout(toastTimer.current);
    // 1.4초 뒤 숨김
    toastTimer.current = setTimeout(() => setToast(''), 1400);
  // 한 번만 만듦
  }, []);

  // 글자 복사 + 안내
  const copyText = useCallback((text) => {
    // 클립보드에 복사 (지원 안 하면 조용히 넘어감)
    try { navigator.clipboard?.writeText(text); } catch { /* 복사 실패는 무시 */ }
    // 모드별 안내 글자
    showToast(dev ? '// copied to clipboard' : '복사되었습니다');
  // 모드가 바뀌면 다시 만듦
  }, [dev, showToast]);

  // 모드 바로 바꾸기 (히어로 원이 화면을 다 덮었을 때)
  const toggleMode = useCallback(() => setMode((m) => (m === 'designer' ? 'developer' : 'designer')), []);

  // 메뉴 토글: 손잡이가 미끄러지고(0.35초) → 메뉴가 접히고(0.3초) → 모드 전환 (PC nav와 같음)
  const flipToggle = () => {
    // 이미 넘어가는 중이면 무시
    if (flip) return;
    // 손잡이 이동 시작
    setFlip(true);
    // 손잡이가 다 넘어가면 메뉴 닫기
    flipTimer.current = setTimeout(() => {
      // 메뉴 닫기
      setMenu(false);
      // 다 접힌 뒤 모드 바꾸기
      flipTimer.current = setTimeout(toggleMode, CLOSE_MS);
    // 손잡이 이동 시간
    }, KNOB_MS);
  // 함수 끝
  };

  // 섹션으로 부드럽게 이동
  const goTo = (e, id) => {
    // 주소 # 이동 막기
    e.preventDefault();
    // 메뉴 닫기
    setMenu(false);
    // 그 섹션으로 스크롤
    document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  // 함수 끝
  };

  // 좌표 글자 (디자이너 0, n / 개발자 (n, 0))
  const coordText = dev ? `(${sec}, 0)` : `0, ${sec}`;

  // 화면에 그릴 내용
  return (
    // 모바일 전체 (모드별 배경·글꼴)
    <div className={`m m--${mode}`}>
      {/* 랜딩 (PC와 같은 단계·모션) */}
      {landingOn && <Landing mode={mode} mobile onLand={handleLand} onFinish={handleFinish} />}
      {/* 세로 스크롤 영역 (한 화면씩 스냅) */}
      <div ref={scrollRef} className="m-scroll" id="m-scroll">
        {/* 상단 고정 영역 (높이 0, 스크롤해도 위에 붙어 있음) */}
        <div className="m-head">
          {/* 왼쪽 위 좌표 로고 (PC처럼 누르면 히어로로 / 랜딩이 사라질 때 메뉴 버튼과 같이 페이드인) */}
          <button type="button" className={`m-head__coord${landed && sec !== 0 && !footOn ? '' : ' is-hidden'}`} aria-label={`지금 위치 ${dev ? coordText : `(${coordText})`}, 누르면 처음으로 이동`} onClick={(e) => goTo(e, 'm-top')}>
            {/* 디자이너: 괄호 크게 / 개발자: 코드 글씨 */}
            {dev ? coordText : <Paren cls="m-head">{coordText}</Paren>}
          {/* 로고 끝 */}
          </button>
          {/* 오른쪽 위 메뉴 버튼 */}
          <button type="button" className={`m-head__btn${landed && !footOn ? '' : ' is-hidden'}`} aria-label="섹션 메뉴" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
            {/* 닫혀 있을 때: 햄버거 */}
            {!menu && <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true"><path d="M0 1h22M0 8h22M0 15h22" /></svg>}
            {/* 디자이너 열림: 화살표 */}
            {menu && !dev && <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M18 2L2 18M2 18h12M2 18V6" /></svg>}
            {/* 개발자 열림: 터미널 표시 */}
            {menu && dev && <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true"><path d="M2 2l8 7-8 7M12 16h11" /></svg>}
          {/* 메뉴 버튼 끝 */}
          </button>
          {/* 메뉴 목록 (PC처럼 위에서 펼쳐지고 접힘) */}
          <nav className={`m-menu m-menu--${mode}${menu ? ' is-open' : ''}`} aria-label="섹션 이동" aria-hidden={!menu} inert={menu ? undefined : ''}>
            {/* 맨 위 줄: 제목 + 모드 토글 */}
            <div className="m-menu__top">
              {/* 제목 (디자이너 INDEX / 개발자 goTo(section)) */}
              {dev ? <span>goTo(<b>section</b>)</span> : <span>INDEX</span>}
              {/* 모드 토글 (PC와 같은 모션) */}
              <button type="button" role="switch" aria-checked={dev} aria-label={dev ? '디자이너 모드로 바꾸기' : '개발자 모드로 바꾸기'} className={`m-menu__toggle${flip ? ' is-flip' : ''}`} onClick={flipToggle}>
                {/* 토글 동그라미 */}
                <span className="m-menu__knob" />
              {/* 토글 끝 */}
              </button>
            {/* 맨 위 줄 끝 */}
            </div>
            {/* 섹션 이동 줄 */}
            {NAV.map((n, i) => (
              // 섹션 링크 (지금 섹션이면 강조)
              <a key={n.id} href={`#${n.id}`} className={`m-menu__item${i === sec ? ' is-on' : ''}`} onClick={(e) => goTo(e, n.id)}>
                {/* 이름 (디자이너는 좌표 + 이름) */}
                <span>{dev ? n.v : `(0, ${i}) ${n.d}`}</span>
                {/* 개발자는 오른쪽에 좌표 */}
                {dev && <span className="m-menu__coord">({i}, 0)</span>}
              {/* 링크 끝 */}
              </a>
            ))}
          {/* 메뉴 끝 */}
          </nav>
        {/* 상단 고정 영역 끝 */}
        </div>

        {/* 히어로 (0) */}
        <MHero mode={mode} intro={!landed} onToggle={toggleMode} />
        {/* 프로필 + 소개 (1) */}
        <MProfile mode={mode} />
        {/* 프로젝트 (2) */}
        <MProjects mode={mode} />
        {/* 연락처 (3) */}
        <MContact mode={mode} onCopy={copyText} />

        {/* 푸터 (큰 로고 + 한 줄 목록 + 아래 양끝 정보) */}
        <footer className="m-foot">
          {/* 큰 로고 */}
          <p className="m-foot__logo">ZERO</p>
          {/* 섹션 목록 */}
          <nav className="m-foot__nav" aria-label="푸터 섹션 메뉴">
            {/* 섹션마다 한 줄 */}
            {NAV.map((n, i) => (
              // 섹션 링크 (왼쪽 좌표 · 이름 · 오른쪽 화살표)
              <a key={n.id} href={`#${n.id}`} className={`m-foot__item${i === sec ? ' is-on' : ''}`} onClick={(e) => goTo(e, n.id)}>
                {/* 좌표 */}
                <span className="m-foot__coord">{dev ? `(${i}, 0)` : `(0, ${i})`}</span>
                {/* 이름 */}
                <span className="m-foot__name">{dev ? n.v : n.d}</span>
                {/* 화살표 */}
                <span className="m-foot__arrow" aria-hidden="true">↗</span>
              {/* 링크 끝 */}
              </a>
            ))}
          {/* 목록 끝 */}
          </nav>
          {/* 아래 줄: 저작권 · 부제 */}
          <div className="m-foot__bottom">
            {/* 저작권 */}
            <p className="m-foot__copy">{dev ? '// © ZERO. KIM GAYOUNG' : '© ZERO. KIM GAYOUNG'}</p>
            {/* 부제 */}
            <p className="m-foot__sub">{dev ? 'portfolio.v2026' : '2026 PORTFOLIO'}</p>
          {/* 아래 줄 끝 */}
          </div>
        {/* 푸터 끝 */}
        </footer>
      {/* 스크롤 영역 끝 */}
      </div>

      {/* 맨 위로 버튼 (히어로·푸터에서는 숨김) */}
      <a href="#m-top" className={`m-top${sec !== 0 && landed && !footOn ? ' is-on' : ''}`} aria-label="맨 위 (0, 0)으로 이동" onClick={(e) => goTo(e, 'm-top')}>
        {/* 위 화살표 */}
        <svg width="16" height="20" viewBox="0 0 16 20" aria-hidden="true"><path d="M8 19V2M1 9l7-7 7 7" /></svg>
      {/* 버튼 끝 */}
      </a>
      {/* 안내 글자 (복사 완료 등) */}
      <p className={`m-toast${toast ? ' is-on' : ''}`} role="status">{toast || ' '}</p>
    {/* 모바일 전체 끝 */}
    </div>
  );
// 컴포넌트 끝
}
