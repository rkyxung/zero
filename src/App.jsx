// React 기능 불러오기: useCallback(함수를 한 번만 만들기), useEffect(스크롤 위치 감시), useState(상태 기억)
import { useCallback, useEffect, useState } from 'react';
// 스플래시(인트로) 불러오기
import Splash from './pages/Splash.jsx';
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

// 시작 모드를 50% 확률로 고르는 함수 (와이어프레임의 random 옵션)
const pickStartMode = () => (Math.random() < 0.5 ? 'designer' : 'developer');

// 사용자가 "애니메이션 줄이기"를 켰는지 확인하는 함수 (켰으면 스플래시 생략)
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// 작업용: true면 스플래시를 건너뜀 (다시 켜려면 false로)
const SKIP_SPLASH = false;

// 앱 전체 컴포넌트
export default function App() {
  // 페이지 전체 모드: 처음에는 무작위, 히어로를 클릭하면 뒤집힘 (프로필·연락처도 같이 바뀜)
  const [mode, setMode] = useState(pickStartMode);
  // 스플래시 모드: 처음 정한 모드로 고정 (스플래시 도중 바뀌지 않게)
  const [startMode] = useState(mode);
  // 스플래시가 끝났는지 여부 (애니메이션 줄이기면 처음부터 끝난 상태)
  const [introDone, setIntroDone] = useState(() => SKIP_SPLASH || prefersReducedMotion());
  // 스플래시를 화면에 그리는지 여부 (로고 도착 뒤 배경이 사라지는 동안에도 남아 있음)
  const [splashOn, setSplashOn] = useState(() => !introDone);
  // 지금 화면 가운데에 있는 섹션 번호 (메뉴에 파란 배경으로 표시)
  const [current, setCurrent] = useState(0);
  // 디자이너 메뉴에서 마우스를 올린 항목 (히어로 선택 박스용, 없으면 null)
  const [navSel, setNavSel] = useState(null);

  // 스플래시가 끝났을 때 실행할 함수 (useCallback으로 한 번만 만들어서 타이머가 다시 시작되지 않게)
  const handleIntroFinish = useCallback(() => { setIntroDone(true); setSplashOn(false); }, []);
  // 로고가 제자리에 왔을 때: 메뉴·좌표 라벨 등이 페이드 인 시작 (스플래시는 배경이 다 사라질 때까지 남아 있음)
  const handleIntroLand = useCallback(() => setIntroDone(true), []);
  // 히어로가 모드를 뒤집을 때 실행할 함수
  const toggleMode = useCallback(() => setMode((m) => (m === 'designer' ? 'developer' : 'designer')), []);

  // 스플래시가 끝난 뒤부터 휠·키보드·터치로 한 화면씩 넘어가게
  useSectionSnap(introDone);

  // 스플래시 중에는 스크롤을 막아서, 스플래시가 끝나면 항상 히어로(첫 화면)가 보이게
  useEffect(() => {
    // 스플래시 중이면 페이지 스크롤 잠금, 끝나면 풀기
    document.documentElement.style.overflow = introDone ? '' : 'hidden';
    // 스플래시가 끝나는 순간 맨 위로 (혹시 움직였어도 히어로로)
    if (introDone) window.scrollTo(0, 0);
  // 스플래시 상태가 바뀔 때마다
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
    // 페이지들을 담는 메인 영역, 스플래시 중에는 is-intro 클래스 (히어로 (0, 0)·메뉴 숨김용)
    <main className={`${introDone ? '' : 'is-intro'}${splashOn ? ' is-splash' : ''}`.trim() || undefined}>
      {/* 스플래시가 안 끝났을 때만 보여줌 */}
      {splashOn && <Splash mode={startMode} onLand={handleIntroLand} onFinish={handleIntroFinish} />}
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
