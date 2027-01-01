// React 기능 불러오기: useCallback(함수를 한 번만 만들기), useEffect(스크롤 위치 감시), useLayoutEffect(그리기 전 스크롤 맞춤), useRef(값 기억), useState(상태 기억)
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
// 랜딩(인트로) 불러오기
import Landing from './pages/Landing.jsx';
// 히어로 페이지 불러오기
import Hero from './pages/Hero.jsx';
// 프로필 페이지 불러오기
import Profile from './pages/Profile.jsx';
// 연락처 페이지 불러오기
import Contact from './pages/Contact.jsx';
// 프로젝트 페이지 불러오기
import Projects from './pages/Projects.jsx';
// 화면 오른쪽 위 고정 메뉴와 섹션 목록 불러오기
import Nav, { NAV_ITEMS } from './components/Nav.jsx';
// 히어로 빼고 모든 섹션에 고정된 맨 위로 버튼 불러오기
import TopButton from './components/TopButton.jsx';
// 페이지 맨 아래 푸터 불러오기
import Footer from './components/footer.jsx';
// 한 화면씩 천천히 넘어가는 스크롤 스냅 (GSAP)
import { useSectionSnap } from './lib/sectionSnap.js';
// 화면이 모바일 크기(768px 이하)인지 알려주는 훅
import { useIsMobile } from './lib/useIsMobile.js';
// 모바일 전용 화면 (와이어프레임 390 기준)
import MobileApp from './mobile/MobileApp.jsx';

// 시작 모드를 50% 확률로 고르는 함수 (와이어프레임의 random 옵션)
const pickStartMode = () => (Math.random() < 0.5 ? 'designer' : 'developer');

// 사용자가 "애니메이션 줄이기"를 켰는지 확인하는 함수 (켰으면 랜딩 생략)
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// 작업용: true면 랜딩을 건너뜀 (다시 켜려면 false로)
const SKIP_LANDING = false;

// 앱 전체 컴포넌트: 모바일이면 모바일 화면, 아니면 데스크톱 화면
export default function App() {
  // 지금 모바일 크기인지
  const mobile = useIsMobile();
  // 모바일이면 모바일 화면, 아니면 데스크톱 화면
  return mobile ? <MobileApp /> : <DesktopApp />;
// 컴포넌트 끝
}

// 데스크톱 화면 컴포넌트
function DesktopApp() {
  // 페이지 전체 모드: 처음에는 무작위, 히어로를 클릭하면 뒤집힘 (프로필·연락처도 같이 바뀜)
  const [mode, setMode] = useState(pickStartMode);
  // 랜딩 모드: 처음 정한 모드로 고정 (랜딩 도중 바뀌지 않게)
  const [startMode] = useState(mode);
  // 랜딩이 끝났는지 여부 (애니메이션 줄이기면 처음부터 끝난 상태)
  const [introDone, setIntroDone] = useState(() => SKIP_LANDING || prefersReducedMotion());
  // 랜딩을 화면에 그리는지 여부 (로고 도착 뒤 배경이 사라지는 동안에도 남아 있음)
  const [landingOn, setLandingOn] = useState(() => !introDone);
  // 지금 화면 가운데에 있는 섹션 번호 (메뉴에 파란 배경으로 표시)
  const [current, setCurrent] = useState(0);
  // 디자이너 메뉴에서 마우스를 올린 항목 (히어로 선택 박스용, 없으면 null)
  const [navSel, setNavSel] = useState(null);

  // 랜딩이 끝났을 때 실행할 함수 (useCallback으로 한 번만 만들어서 타이머가 다시 시작되지 않게)
  const handleIntroFinish = useCallback(() => { setIntroDone(true); setLandingOn(false); }, []);
  // 로고가 제자리에 왔을 때: 메뉴·좌표 라벨 등이 페이드 인 시작 (랜딩은 배경이 다 사라질 때까지 남아 있음)
  const handleIntroLand = useCallback(() => setIntroDone(true), []);
  // 모드를 바꿀 때 보고 있던 섹션 id (바뀐 뒤 그 섹션 시작 위치로 맞추기용, 없으면 null)
  const keepSection = useRef(null);
  // 히어로·메뉴 토글이 모드를 뒤집을 때 실행할 함수
  const toggleMode = useCallback(() => {
    // 화면 가운데 줄 높이
    const mid = window.innerHeight / 2;
    // 메뉴 섹션들 중 화면 가운데 줄이 걸친 섹션을 찾음
    const hit = NAV_ITEMS.map((item) => document.getElementById(item.id)).find((el) => {
      // 섹션이 없으면 제외
      if (!el) return false;
      // 섹션 위치·크기
      const r = el.getBoundingClientRect();
      // 가운데 줄이 섹션 안에 있는지
      return r.top <= mid && r.bottom > mid;
    // 찾기 끝
    });
    // 찾은 섹션 id 기억 (푸터처럼 메뉴 섹션 밖이면 null → 그대로 둠)
    keepSection.current = hit ? hit.id : null;
    // 모드 뒤집기
    setMode((m) => (m === 'designer' ? 'developer' : 'designer'));
  // 함수 한 번만 만들기
  }, []);

  // 모드가 바뀐 직후(화면 그리기 전): 보고 있던 섹션의 시작 위치로 스크롤 맞춤
  // (섹션 높이가 모드마다 달라서, 예: 디자이너 프로젝트 화면 5장 ↔ 개발자 1장, 위치를 그대로 두면 다른 섹션으로 밀려남)
  useLayoutEffect(() => {
    // 기억한 섹션 id
    const id = keepSection.current;
    // 없으면 그대로
    if (!id) return;
    // 한 번 쓰고 지움
    keepSection.current = null;
    // 바뀐 모드에서 같은 섹션 찾기
    const el = document.getElementById(id);
    // 섹션 시작 위치로 바로 이동 (애니메이션 없이)
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
  // 모드가 바뀔 때마다
  }, [mode]);

  // 랜딩이 끝난 뒤부터 휠·키보드·터치로 한 화면씩 넘어가게
  useSectionSnap(introDone);

  // 랜딩 중에는 스크롤을 막아서, 랜딩이 끝나면 항상 히어로(첫 화면)가 보이게
  useEffect(() => {
    // 랜딩 중이면 페이지 스크롤 잠금, 끝나면 풀기
    document.documentElement.style.overflow = introDone ? '' : 'hidden';
    // 랜딩이 끝나는 순간 맨 위로 (혹시 움직였어도 히어로로)
    if (introDone) window.scrollTo(0, 0);
  // 랜딩 상태가 바뀔 때마다
  }, [introDone]);

  // 스크롤할 때 화면 가운데를 지나는 섹션을 찾아 메뉴의 "지금 섹션"으로 표시
  useEffect(() => {
    // 화면 가운데 가로줄에 걸친 섹션을 알려주는 감시자
    const observer = new IntersectionObserver((entries) => {
      // 바뀐 섹션들 중
      entries.forEach((entry) => {
        // 가운데 줄에 걸쳐 있으면
        if (entry.isIntersecting) {
          // 그 섹션의 메뉴 번호를 찾아 저장
          setCurrent(NAV_ITEMS.findIndex((item) => item.id === entry.target.id));
        // 조건 끝
        }
      // 반복 끝
      });
    // 위아래 50%를 잘라 화면 가운데 한 줄만 감시
    }, { rootMargin: '-50% 0px -50% 0px' });
    // 메뉴에 있는 섹션들 중 페이지에 실제로 있는 것만 감시 시작
    NAV_ITEMS.forEach((item) => {
      // 섹션 요소 찾기
      const el = document.getElementById(item.id);
      // 있으면 감시
      if (el) observer.observe(el);
    // 반복 끝
    });
    // 화면에서 사라질 때 감시 중지
    return () => observer.disconnect();
  // 처음 한 번만 실행
  }, []);

  // 화면에 그릴 내용 반환
  return (
    // 페이지들을 담는 메인 영역, 랜딩 중에는 is-intro 클래스 (히어로 (0, 0)·메뉴 숨김용)
    <main className={`${introDone ? '' : 'is-intro'}${landingOn ? ' is-landing' : ''}`.trim() || undefined}>
      {/* 랜딩이 안 끝났을 때만 보여줌 */}
      {landingOn && <Landing mode={startMode} onLand={handleIntroLand} onFinish={handleIntroFinish} />}
      {/* 화면 오른쪽 위에 고정된 섹션 메뉴 (모드에 따라 모양이 바뀜) */}
      <Nav mode={mode} current={current} onItemHover={setNavSel} onToggleMode={toggleMode} />
      {/* 첫 화면: 히어로 (메뉴의 ZERO 위치) */}
      <div id="top">
        {/* 히어로 (클릭하면 페이지 전체 모드가 바뀜) */}
        <Hero mode={mode} onToggle={toggleMode} navSel={navSel} />
      {/* 히어로 끝 */}
      </div>
      {/* 프로필 (0, 1) */}
      <Profile mode={mode} />
      {/* 프로젝트 (0, 2) */}
      <Projects mode={mode} />
      {/* 연락처 (0, 3) */}
      <Contact mode={mode} />
      {/* 오른쪽 아래 맨 위로 버튼 (히어로에서는 숨김, 나머지 섹션에서는 화면에 고정) */}
      {introDone && <TopButton mode={mode} show={current !== 0} />}
      {/* 맨 아래 푸터 (모드에 따라 모양이 바뀜) */}
      <Footer mode={mode} />
    {/* 메인 영역 끝 */}
    </main>
  // 반환 끝
  );
// 컴포넌트 끝
}
