// GSAP 애니메이션 라이브러리 불러오기
import { gsap } from 'gsap';
// 창 스크롤 위치를 애니메이션으로 옮기는 GSAP 플러그인
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
// React 기능 불러오기: useEffect(이벤트 연결/정리)
import { useEffect } from 'react';
// 애니메이션 줄이기 확인 함수
import { reduceMotion } from './motion.js';

// 스크롤 플러그인을 GSAP에 등록
gsap.registerPlugin(ScrollToPlugin);

// 한 화면 넘어가는 시간 (초) - zero_2025 사이트와 같은 속도
const DURATION = 1.2;
// 넘어가는 움직임 곡선 (천천히 출발 → 천천히 멈춤, zero_2025와 같음)
const EASE = 'power2.inOut';
// 이동이 끝난 뒤 남은 휠 관성이 멈췄다고 볼 시간 (ms) - 트랙패드 관성으로 두 칸 넘어가는 것 방지
const QUIET_MS = 180;
// 멈추는 자리 요소들: 히어로, 프로필 첫 화면, 프로필 두 번째 화면(ABOUT), 프로젝트 첫 화면, 프로젝트 하나씩, 컨택트, 푸터
const STOP_SELECTOR = '#top, .profile, .profile__about, #projects, .pj__step, #contact, .footer';

// 지금 이동 중인지 (이동 중에는 휠을 무시)
let busy = false;
// 관성이 멈추기를 기다리는 타이머
let quietTimer = 0;

// 멈추는 자리들의 페이지 위쪽 기준 위치 목록 (px, 작은 순)
const getStops = () =>
  // 멈추는 자리 요소들을
  [...document.querySelectorAll(STOP_SELECTOR)]
    // 페이지 맨 위에서부터의 위치로 바꿈 (페이지 끝보다 더 내려갈 수 없으니 맨 아래 스크롤 위치로 제한 → 푸터는 컨택트 아래에 붙어 보임)
    .map((el) => Math.round(Math.min(el.getBoundingClientRect().top + window.scrollY, document.documentElement.scrollHeight - window.innerHeight)))
    // 작은 순으로 정렬
    .sort((a, b) => a - b);

// 지금 화면에 가장 가까운 자리 번호
const nearestIndex = (stops) => {
  // 지금 스크롤 위치
  const y = window.scrollY;
  // 가장 가까운 자리 번호를 찾음
  return stops.reduce((best, s, i) => (Math.abs(s - y) < Math.abs(stops[best] - y) ? i : best), 0);
// 함수 끝
};

// 관성이 멈출 때까지 기다렸다가 다시 휠을 받음
const waitQuiet = () => {
  // 이전 타이머 취소
  clearTimeout(quietTimer);
  // 조용해지면 이동 가능 상태로
  quietTimer = setTimeout(() => { busy = false; }, QUIET_MS);
// 함수 끝
};

// 페이지를 y 위치로 천천히 옮기는 함수 (메뉴·좌표 라벨·맨 위로 버튼도 이 함수를 씀)
// y: 이동할 위치 (px)
export const scrollToY = (y) => {
  // 이동 중으로 표시
  busy = true;
  // 관성 대기 타이머 취소
  clearTimeout(quietTimer);
  // 이동을 시작하는 순간 목표 위치를 알림 (프로젝트 섹션이 스크롤이 끝나길 기다리지 않고 바로 애니메이션 시작)
  window.dispatchEvent(new CustomEvent('snap:start', { detail: { y } }));
  // 창 스크롤을 GSAP으로 이동 (애니메이션 줄이기면 바로)
  gsap.to(window, {
    // 목표 위치 (사용자가 중간에 스크롤해도 끊기지 않게)
    scrollTo: { y, autoKill: false },
    // 걸리는 시간
    duration: reduceMotion() ? 0 : DURATION,
    // 움직임 곡선
    ease: EASE,
    // 이전 이동이 있으면 덮어씀
    overwrite: true,
    // 끝나면: 끝났다고 알리고, 관성이 멈추기를 기다림
    onComplete: () => { window.dispatchEvent(new CustomEvent('snap:end')); waitQuiet(); },
  // 설정 끝
  });
// 함수 끝
};

// 요소 위치로 천천히 옮기는 함수 (메뉴 항목 이동용)
// el: 이동할 섹션 요소
export const scrollToEl = (el) => {
  // 요소가 없으면 무시
  if (!el) return;
  // 요소의 페이지 기준 위치로 이동
  scrollToY(el.getBoundingClientRect().top + window.scrollY);
// 함수 끝
};

// 프로젝트 상세처럼 화면을 잠근 상태인지 (html에 data-snap-lock이 있으면 섹션 이동 안 함)
const locked = () => document.documentElement.hasAttribute('data-snap-lock');

// 지금 스냅 이동 중인지 (프로젝트 섹션이 이동 중에는 스크롤 위치로 단계를 다시 계산하지 않게)
export const isSnapping = () => gsap.isTweening(window);

// 한 칸 위(-1) 또는 아래(+1) 화면으로 이동
const step = (dir) => {
  // 멈추는 자리 목록
  const stops = getStops();
  // 지금 자리 + 방향 (처음·끝을 넘지 않게)
  const next = Math.min(stops.length - 1, Math.max(0, nearestIndex(stops) + dir));
  // 그 자리로 이동
  scrollToY(stops[next]);
// 함수 끝
};

// 휠·키보드·터치로 스크롤하면 한 화면씩 천천히 넘어가게 하는 훅 (스크롤 스냅)
// enabled: 켤지 여부 (랜딩 중에는 끔)
export function useSectionSnap(enabled = true) {
  // 켜질 때 이벤트 연결
  useEffect(() => {
    // 꺼져 있으면 아무것도 안 함
    if (!enabled) return;

    // 휠을 굴렸을 때
    const onWheel = (e) => {
      // 상세가 열린 상태에서 안쪽 스크롤 칸(코드리뷰 코드·설명 등, data-wheel-free) 위면 그 칸이 스스로 스크롤되게 둠
      const free = locked() ? e.target.closest?.('[data-wheel-free]') : null;
      // 그 칸이 휠 방향으로 더 스크롤될 수 있을 때만 (끝까지 갔으면 페이지가 대신 움직이지 않게 아래에서 막음)
      if (free && ((e.deltaY > 0 && free.scrollTop < free.scrollHeight - free.clientHeight - 1) || (e.deltaY < 0 && free.scrollTop > 0))) return;
      // 브라우저 기본 스크롤 막기 (우리가 직접 옮김)
      e.preventDefault();
      // 프로젝트 상세가 열려 있으면 섹션 이동 안 함
      if (locked()) return;
      // 이동 중이거나 관성이 남아 있으면 관성 타이머만 다시 시작하고 무시
      if (busy) { if (!gsap.isTweening(window)) waitQuiet(); return; }
      // 아주 작은 움직임은 무시 (트랙패드 떨림)
      if (Math.abs(e.deltaY) < 4) return;
      // 아래로 굴리면 다음, 위로 굴리면 이전 화면
      step(e.deltaY > 0 ? 1 : -1);
    // 함수 끝
    };

    // 키보드로 스크롤할 때 (입력칸에서는 그대로 둠)
    const onKey = (e) => {
      // 입력칸·버튼 안에서 누른 키는 건드리지 않음
      if (e.target.closest('input, textarea, select, [contenteditable]')) return;
      // 아래로 가는 키: 아래 화살표, 페이지 다운, 스페이스(시프트 없이)
      const down = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey);
      // 위로 가는 키: 위 화살표, 페이지 업, 시프트+스페이스
      const up = e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey);
      // 해당 키가 아니면 무시
      if (!down && !up && e.key !== 'Home' && e.key !== 'End') return;
      // 스페이스가 버튼을 누르는 중이면 무시 (버튼 동작 유지)
      if (e.key === ' ' && e.target.closest('button, a')) return;
      // 기본 스크롤 막기
      e.preventDefault();
      // 이동 중이거나 프로젝트 상세가 열려 있으면 무시
      if (busy || locked()) return;
      // Home: 맨 위 / End: 맨 아래
      if (e.key === 'Home') return scrollToY(0);
      // 맨 아래 자리
      if (e.key === 'End') { const s = getStops(); return scrollToY(s[s.length - 1]); }
      // 한 칸 이동
      step(down ? 1 : -1);
    // 함수 끝
    };

    // 터치 시작 위치
    let touchY = 0;
    // 손가락을 댔을 때 위치 기억
    const onTouchStart = (e) => { touchY = e.touches[0].clientY; };
    // 손가락을 움직이는 동안 기본 스크롤 막기
    const onTouchMove = (e) => e.preventDefault();
    // 손가락을 뗐을 때: 40px 넘게 밀었으면 한 칸 이동
    const onTouchEnd = (e) => {
      // 민 거리 (위로 밀면 양수)
      const d = touchY - e.changedTouches[0].clientY;
      // 짧게 밀었거나 이동 중이거나 상세가 열려 있으면 무시
      if (Math.abs(d) < 40 || busy || locked()) return;
      // 위로 밀면 다음, 아래로 밀면 이전 화면
      step(d > 0 ? 1 : -1);
    // 함수 끝
    };

    // 창 크기가 바뀌면 지금 화면 자리에 다시 맞춤 (vh 단위라 위치가 달라짐)
    // (영상 전체화면으로 바뀐 거면 건드리지 않음: 화면 높이가 달라져 엉뚱한 자리로 가는 것 방지, 나오면 프로젝트 섹션이 원래 자리로 되돌림)
    const onResize = () => { if (document.fullscreenElement || locked()) return; const s = getStops(); window.scrollTo(0, s[nearestIndex(s)]); };

    // 휠 연결 (기본 스크롤을 막기 위해 passive: false)
    window.addEventListener('wheel', onWheel, { passive: false });
    // 키보드 연결
    window.addEventListener('keydown', onKey);
    // 터치 시작 연결
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    // 터치 이동 연결 (기본 스크롤을 막기 위해 passive: false)
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    // 터치 끝 연결
    window.addEventListener('touchend', onTouchEnd);
    // 창 크기 변경 연결
    window.addEventListener('resize', onResize);
    // 꺼지거나 사라질 때 연결 해제
    return () => {
      // 휠 해제
      window.removeEventListener('wheel', onWheel);
      // 키보드 해제
      window.removeEventListener('keydown', onKey);
      // 터치 시작 해제
      window.removeEventListener('touchstart', onTouchStart);
      // 터치 이동 해제
      window.removeEventListener('touchmove', onTouchMove);
      // 터치 끝 해제
      window.removeEventListener('touchend', onTouchEnd);
      // 창 크기 변경 해제
      window.removeEventListener('resize', onResize);
    // 정리 끝
    };
  // 켜짐 여부가 바뀔 때마다
  }, [enabled]);
// 훅 끝
}
