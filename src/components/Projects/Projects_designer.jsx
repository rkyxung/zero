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
import { thumbOf, projectImg } from '../../lib/drive.js';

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
    image: projectImg('TWELVE OLYMPLANS.png'), // 썸네일 (public/projectImgs/TWELVE OLYMPLANS.png)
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
    image: projectImg('TOTORO.png'), // 썸네일 (public/projectImgs/TOTORO.png)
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
    image: projectImg('WALK&STROLL.png'), // 썸네일 (public/projectImgs/WALK&STROLL.png)
    // 영상 (구글 드라이브 미리보기, zero_2025)
    video: 'https://drive.google.com/file/d/1ByYSPZC6ey3gvHJsvZnHiSkr6lu6TO7u/preview?usp=sharing&rm=minimal',
  // 세 번째 끝
  },
  // 네 번째 프로젝트 (아직 없음 → 파란 선택 틀 + 가운데 + 표시)
  {
    // 제목
    title: 'NEXT PROJECT',
    // 한 줄 소개
    summary: '더 많은 프로젝트를 채워 나가는 중입니다.',
    // 툴 자리에 보일 문구
    tools: ['to be continued'],
    // 기간 (없음)
    period: '',
    // 썸네일 (없음 → 파란 선택 틀)
    image: null,
    // 영상 (없음)
    video: null,
    // 빈 프로젝트 표시 (재생 버튼 안 보임)
    empty: true,
  // 네 번째 끝
  },
// 목록 끝
];

// 피그마 1920 × 1080 좌표(px)를 무대 기준 % 위치로 바꾸는 함수 (GSAP이 이 값으로 움직임)
const box = (x, y, w, h) => ({ left: `${(x / 1920) * 100}%`, top: `${(y / 1080) * 100}%`, width: `${(w / 1920) * 100}%`, height: `${(h / 1080) * 100}%` });

// 첫 화면 띠 위치 (와이어프레임: 왼쪽 403, 위 379, 높이 255)
const STRIP = { x: 403, y: 379, h: 255 };
// 띠의 좁은 칸 너비 (와이어프레임 221px)
const NARROW = 221;
// 띠의 넓은 칸 너비 (와이어프레임 452px)
const WIDE_W = 452;
// 두 번째 화면 큰 창 위치 (와이어프레임: 왼쪽 403, 위 160, 1113 × 692)
const WIN = { x: 403, y: 160, w: 1113, h: 692 };
// 큰 창 위쪽 띠 한 줄 높이 (와이어프레임 약 22px)
const BAR = 22;
// 카드 수 (빈 프로젝트 포함 4장)
const COUNT = DESIGN_PROJECTS.length;
// 큰 창 본문 자리 (창 위쪽 뒤 카드 띠 3줄 아래)
const WIDE_B = box(WIN.x, WIN.y + BAR * (COUNT - 1), WIN.w, WIN.h - BAR * (COUNT - 1));
// 큰 창 본문 위쪽 끝 (1920 × 1080 기준 px)
const WIDE_B_TOP = WIN.y + BAR * (COUNT - 1);
// 큰 창 본문 높이 (1920 × 1080 기준 px)
const WIDE_B_H = WIN.h - BAR * (COUNT - 1);
// 카드 i가 지금 몇 번째로 쌓여 있는지 (0 = 맨 앞, 1·2·3 = 뒤로 갈수록 / 지나간 카드는 맨 뒤로 돎)
const slotOf = (i, idx) => (i - idx + COUNT) % COUNT;
// 첫 화면 자리: 맨 앞(0)은 띠 왼쪽 넓은 칸, 뒤 카드들은 그 오른쪽에 좁은 칸으로 나란히 (오른쪽일수록 뒤)
const stripPos = (slot, empty = false) => (slot === 0 ? box(STRIP.x, STRIP.y, WIDE_W, STRIP.h)
  // 빈 프로젝트가 맨 뒤 칸이면: 좁게 줄이지 않고 큰 카드와 같은 크기(452 × 255)로, 띠 오른쪽 끝에 맞춰 앞 카드들 뒤에 깔림
  : empty && slot === COUNT - 1 ? box(STRIP.x + NARROW * (COUNT - 1), STRIP.y, WIDE_W, STRIP.h)
  // 나머지 뒤 카드: 좁은 칸
  : box(STRIP.x + WIDE_W + NARROW * (slot - 1), STRIP.y, NARROW, STRIP.h));
// 3D로 쌓을 때 카드 한 장 사이 깊이 (1920 기준 px, 뒤로 갈수록 이만큼씩 멀어짐)
const DEPTH = 140;
// 3D로 쌓을 때 카드 한 장 사이 밝기 차이 (뒤로 갈수록 어두워짐 / 비쳐 보이지 않게 투명도 대신 filter의 brightness로 줌)
const DIM = 0.18;
// 첫 화면 띠 자리는 평면 (깊이 0, 위아래 이동 0, 원래 밝기)
const FLAT = { z: 0, y: 0, filter: 'brightness(1)' };
// 큰 창 단계에서 카드가 쌓인 자리의 3D 값 (모든 카드는 같은 창 크기, 뒤 카드는 깊이 방향으로 멀어지고 윗부분이 BAR만큼씩 보임)
// st: 무대 정보 (W 너비, H 높이, P 원근 거리 px)
const stackPos = (slot, st) => {
  // 깊이 (px, 음수 = 화면 안쪽)
  const z = -(slot * DEPTH * st.W) / 1920;
  // 원근 때문에 작아지는 비율 (멀수록 작음)
  const k = st.P / (st.P - z);
  // 창 본문 위쪽 끝 (px)
  const top = (WIDE_B_TOP / 1080) * st.H;
  // 무대 세로 가운데 (원근 기준점, px)
  const oy = st.H / 2;
  // 화면에 보일 위쪽 끝 = 앞 카드 위쪽에서 BAR × 자리만큼 위 (px)
  const want = top - (slot * BAR * st.H) / 1080;
  // 원근을 거친 뒤 want에 오도록 위로 올릴 값 (px)
  const y = (want - oy) / k - (top - oy);
  // 위치·크기(창 본문) + 깊이 + 위아래 + 밝기
  return { ...WIDE_B, z, y, filter: `brightness(${1 - slot * DIM})` }; // 뒤로 갈수록 어두워짐 (1 → 0.82 → 0.64 → 0.46)
// 함수 끝
};
// 맨 뒤 → 맨 앞으로 올 때 내려가는 깊이 (맨 뒤 깊이에서 카드 위쪽 끝이 맨 앞 카드 아래 끝보다 20px 더 아래로 빠지는 위치, px)
const dropY = (st) => {
  // 맨 뒤 깊이 (px)
  const z = -((COUNT - 1) * DEPTH * st.W) / 1920;
  // 맨 뒤 원근 비율
  const k = st.P / (st.P - z);
  // 창 본문 위쪽 끝 (px)
  const top = (WIDE_B_TOP / 1080) * st.H;
  // 무대 세로 가운데 (px)
  const oy = st.H / 2;
  // 카드 위쪽 끝이 와야 할 곳 = 맨 앞 카드 아래 끝 + 20px (px)
  const want = ((WIDE_B_TOP + WIDE_B_H + 20) / 1080) * st.H;
  // 원근을 거친 뒤 위쪽 끝이 want에 오도록 내릴 값 (px)
  return (want - oy) / k - (top - oy);
// 함수 끝
};
// 맨 앞 → 맨 뒤로 옮겨 갈 때 들려 올라가는 높이 (맨 뒤 깊이에서 카드 아래 끝이 뒤 카드들 위로 다 빠져나오는 위치, px)
const liftY = (st) => {
  // 맨 뒤 깊이 (px)
  const z = -((COUNT - 1) * DEPTH * st.W) / 1920;
  // 맨 뒤 원근 비율
  const k = st.P / (st.P - z);
  // 창 본문 위쪽 끝 (px)
  const top = (WIDE_B_TOP / 1080) * st.H;
  // 창 본문 높이 (px)
  const h = (WIDE_B_H / 1080) * st.H;
  // 무대 세로 가운데 (px)
  const oy = st.H / 2;
  // 카드 아래 끝이 와야 할 곳 = 맨 뒤 카드 보이는 위쪽 끝보다 20px 더 위 (px)
  const want = top - (((COUNT - 1) * BAR + 20) * st.H) / 1080;
  // 원근을 거친 뒤 아래 끝이 want에 오도록 올릴 값 (px)
  return (want - oy) / k - (top + h - oy);
// 함수 끝
};

// 디자이너 프로젝트 섹션 (레퍼런스: motionin.design Lens Bloom)
// 화면 5장 높이: 1장 = MY [띠] PROJECTS / 2~5장 = 프로젝트 하나씩 큰 창으로 (빈 프로젝트 포함)
// 무대는 화면에 붙어 있고(sticky), 스크롤 단계가 바뀔 때마다 GSAP으로 띠가 큰 창으로 피어남
export default function ProjectsDesigner() {
  // 지금 단계 (0 = 첫 화면, 1~4 = 프로젝트 번호 + 1)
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

  // 지금 단계 (매 프레임 루프에서 읽음)
  const stepRef = useRef(0);
  // 렌더할 때마다 최신 단계로
  stepRef.current = step;
  // 글자 반전: 제목·소개·툴의 밝은 복사본(.pj__ink)을 맨 앞 카드와 겹치는 영역만 보이게 매 프레임 잘라냄 (카드가 움직이는 동안에도 경계를 따라감)
  useEffect(() => {
    // 다음 프레임 예약 번호
    let raf = 0;
    // 한 프레임
    const tick = () => {
      // 무대 DOM
      const stage = stageRef.current;
      // 지금 단계
      const s = stepRef.current;
      // 맨 앞 카드 (첫 화면이거나 빈 프로젝트면 없음 → 반전 안 함)
      const card = s > 0 && !DESIGN_PROJECTS[s - 1].empty ? stage?.querySelectorAll('.pj__card')[s - 1] : null;
      // 맨 앞 카드 화면 위치
      const c = card?.getBoundingClientRect();
      // 밝은 복사본마다
      stage?.querySelectorAll('.pj__ink').forEach((ink) => {
        // 카드가 없으면 전부 숨김
        if (!c) { ink.style.clipPath = 'inset(100%)'; return; }
        // 복사본 화면 위치
        const e = ink.getBoundingClientRect();
        // 카드 네 모서리를 복사본 기준 좌표로 (이 사각형 안만 보임)
        const l = c.left - e.left, r = c.right - e.left, tp = c.top - e.top, b = c.bottom - e.top;
        // 잘라내기 적용
        ink.style.clipPath = `polygon(${l}px ${tp}px, ${r}px ${tp}px, ${r}px ${b}px, ${l}px ${b}px)`;
      // 반복 끝
      });
      // 다음 프레임 예약
      raf = requestAnimationFrame(tick);
    // 한 프레임 끝
    };
    // 루프 시작
    raf = requestAnimationFrame(tick);
    // 사라질 때 루프 정지
    return () => cancelAnimationFrame(raf);
  // 처음 한 번만
  }, []);

  // 지금 단계 계산 (섹션 위에서부터 화면 몇 장째인지)
  // 스냅으로 넘어갈 때는 스크롤이 끝나길 기다리지 않고, 이동을 시작하는 순간 목표 위치로 바로 단계를 바꿈 (스냅과 애니메이션이 같이 시작)
  useEffect(() => {
    // 다음 화면 그리기 예약 번호
    let raf = 0;
    // 영상 전체화면 중인지 (전체화면이면 화면 높이가 바뀌어 단계가 잘못 계산되므로 계산을 멈춤)
    let full = false;
    // 전체화면 들어가기 전 스크롤 위치 (나오면 이 자리로 돌아옴, 전체화면이 아닐 때 스크롤할 때마다 갱신)
    let savedY = window.scrollY;
    // 전체화면 들어가기 전 화면 높이 (나올 때 이 높이로 돌아올 때까지 기다림)
    let savedH = window.innerHeight;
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
      // 0~4 사이로 맞춰 저장
      setStep(Math.min(DESIGN_PROJECTS.length, Math.max(0, n)));
    // 함수 끝
    };
    // 지금 스크롤 위치로 단계 계산
    const update = () => {
      // 예약 해제
      raf = 0;
      // 스냅 이동 중이거나 영상 전체화면 중이면 무시
      if (isSnapping() || full) return;
      // 지금 위치로 계산
      setFromY(window.scrollY);
    // 함수 끝
    };
    // 스냅 이동이 시작되면 목표 위치로 바로 단계 변경
    const onSnapStart = (e) => setFromY(e.detail.y);
    // 스냅 이동이 끝나면 한 번 더 확인
    const onSnapEnd = () => setFromY(window.scrollY);
    // 스크롤할 때마다: 평소엔 위치·높이를 기억하고, 한 프레임에 한 번만 계산
    const onScroll = () => {
      // 전체화면이 아닐 때만 지금 위치·화면 높이 기억 (전체화면으로 바뀌는 중에 생긴 스크롤은 무시)
      if (!full && !document.fullscreenElement) { savedY = window.scrollY; savedH = window.innerHeight; }
      // 한 프레임에 한 번만 계산
      if (!raf) raf = requestAnimationFrame(update);
    // 함수 끝
    };
    // 영상 전체화면 들어가고 나올 때
    const onFull = () => {
      // 들어갈 때
      if (document.fullscreenElement) {
        // 계산 멈춤 (기억해 둔 위치·높이는 들어가기 직전 값)
        full = true;
        // 전체화면 중 휠로 섹션이 넘어가지 않게 스냅 잠금
        document.documentElement.setAttribute('data-snap-lock', '');
        // 들어갈 때 끝
        return;
      // 조건 끝
      }
      // 나올 때: 기다리기 시작한 시각
      const t0 = performance.now();
      // 원래 위치에 붙잡아 둔 프레임 수
      let held = 0;
      // 매 프레임: 화면 높이가 돌아올 때까지 기다린 뒤, 몇 프레임 동안 원래 위치에 고정 (브라우저가 나중에 스크롤을 움직여도 되돌림)
      const hold = () => {
        // 화면 높이가 아직 안 돌아왔으면 (최대 1초) 다음 프레임에 다시
        if (window.innerHeight !== savedH && performance.now() - t0 < 1000) { requestAnimationFrame(hold); return; }
        // 원래 위치가 아니면 되돌림
        if (Math.abs(window.scrollY - savedY) > 1) window.scrollTo(0, savedY);
        // 고정한 프레임 수 +1
        held += 1;
        // 20프레임(약 0.3초) 동안 계속 고정
        if (held < 20) { requestAnimationFrame(hold); return; }
        // 스냅 잠금 해제
        document.documentElement.removeAttribute('data-snap-lock');
        // 계산 다시 시작
        full = false;
      // 한 프레임 끝
      };
      // 다음 프레임부터 시작
      requestAnimationFrame(hold);
    // 함수 끝
    };
    // 전체화면 변화 연결
    document.addEventListener('fullscreenchange', onFull);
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
      // 전체화면 변화 해제
      document.removeEventListener('fullscreenchange', onFull);
      // 남은 예약 취소
      cancelAnimationFrame(raf);
    // 정리 끝
    };
  // 처음 한 번만
  }, []);

  // 등장 전 모습으로 되돌리는 함수: 띠 칸들은 띠 왼쪽 끝(빈 네모 자리)에 겹쳐서 투명, 글자도 투명하게 가운데 쪽으로 40px
  const hideIntro = () => {
    // 애니메이션 줄이기면 등장 효과 없음
    if (reduceMotion()) return;
    // 무대 DOM
    const stage = stageRef.current;
    // 띠 칸들 (카드 4장)
    const cards = stage.querySelectorAll('.pj__card');
    // 양옆 큰 글자
    const words = stage.querySelectorAll('.pj__word');
    // 띠 맨 왼쪽 칸(빈 네모)의 왼쪽 위치 (px, 칸들 중 가장 왼쪽 값)
    const firstLeft = Math.min(...Array.from(cards, (el) => el.offsetLeft));
    // 칸들을 띠 왼쪽 끝에 겹쳐서 투명하게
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
    // 카드 4장 (프로젝트 순서대로)
    const cards = stage.querySelectorAll('.pj__card');
    // 양옆 큰 글자
    const words = stage.querySelectorAll('.pj__word');
    // 큰 창 옆 제목·소개·툴
    const info = stage.querySelectorAll('.pj__info, .pj__tools');
    // 큰 창 상태인지 (1단계 이상)
    const open = step > 0;
    // 보여줄 프로젝트 번호 (첫 화면에서는 첫 프로젝트)
    const idx = Math.max(0, step - 1);
    // 첫 화면 ↔ 큰 창 전환인지 (프로젝트끼리 바뀌는 건 아님)
    const morph = (prevStep.current > 0) !== open;
    // 바로 전 단계의 맨 앞 프로젝트 번호
    const oldIdx = Math.max(0, prevStep.current - 1);
    // 바로 전 단계가 큰 창이었는지
    const wasOpen = prevStep.current > 0;
    // 다음 프로젝트로 가는 중인지 (아니면 이전 프로젝트로)
    const forward = idx > oldIdx;
    // 전 단계 기억
    prevStep.current = step;
    // 무대 크기와 원근 거리 (3D 계산용, px)
    const st = { W: stage.clientWidth, H: stage.clientHeight, P: parseFloat(getComputedStyle(stage).perspective) || stage.clientWidth };
    // 움직이는 시간 (애니메이션 줄이기면 0)
    const d = reduceMotion() ? 0 : 1;
    // 공통 곡선 (천천히 출발 → 천천히 멈춤, 스크롤 스냅과 같은 느낌)
    const ease = 'power3.inOut';

    // 카드마다: 지금 프로젝트가 맨 앞, 지나간 카드는 들려 올라갔다가 맨 뒤로 내려앉음 (진짜 깊이로 쌓임)
    cards.forEach((el, i) => {
      // 이 카드의 새 자리 (0 = 맨 앞)
      const slot = slotOf(i, idx);
      // 이 카드의 전 자리
      const oldSlot = slotOf(i, oldIdx);
      // 하던 위치 움직임 멈춤 (등장 효과 x·opacity는 그대로)
      gsap.killTweensOf(el, 'left,top,width,height,z,y,filter,zIndex');
      // 맨 앞 ↔ 맨 뒤를 건너가는 카드인지 (큰 창 안에서 프로젝트가 바뀔 때만)
      const wrap = open && wasOpen && idx !== oldIdx && (forward ? slot > oldSlot : slot < oldSlot);
      // 건너가지 않는 카드: 새 자리로 바로 이동 (깊이 방향으로 한 칸씩 다가오거나 물러남)
      if (!wrap) {
        // 앞일수록 위에 그림
        gsap.set(el, { zIndex: COUNT - slot });
        // 첫 화면이면 평면 띠 자리, 큰 창이면 3D로 쌓인 자리
        // 큰 창 안에서 한 칸씩 다가오거나 물러날 때: 건너가는 카드보다 살짝 늦게 출발해서 끝에 아주 살짝 넘쳤다 돌아오며 멈춤 (튕김 0.625 → 0.3)
        const shift = open && wasOpen;
        // 첫 화면이면 평면 띠 자리, 큰 창이면 3D로 쌓인 자리
        gsap.to(el, { ...(open ? stackPos(slot, st) : { ...stripPos(slot, DESIGN_PROJECTS[i].empty), ...FLAT }), duration: shift ? d * 1.1 : d, delay: shift ? d * 0.12 : 0, ease: shift ? 'back.out(0.3)' : ease, overwrite: 'auto' });
        // 이 카드 끝
        return;
      // 조건 끝
      }
      // 건너가는 카드: 맨 앞 → 맨 뒤는 1) 위로 들림 → 2) 꼭대기에서 순서 바꿈 → 3) 맨 뒤에 내려앉음
      //               맨 뒤 → 맨 앞은 1) 아래로 빠짐 → 2) 맨 앞 카드 밑으로 다 빠졌을 때 순서 바꿈 → 3) 밑에서 위로 올라와 맨 앞에 앉음
      const tl = gsap.timeline();
      // 들려 올라가는 동안의 앞뒤 순서: 맨 앞에서 떠나는 카드는 가장 위, 맨 뒤에서 오는 카드는 꼭대기에 닿을 때까지 전 자리(맨 뒤) 그대로
      tl.set(el, { zIndex: forward ? COUNT + 1 : COUNT - oldSlot });
      // 1) 맨 뒤로 가는 카드: 위로 들리면서 맨 뒤 깊이로 물러나며 점점 어두워짐 / 맨 앞으로 오는 카드: 맨 뒤 깊이 그대로 아래로 빠짐
      tl.to(el, { ...(forward ? { y: liftY(st), z: stackPos(COUNT - 1, st).z, filter: `brightness(${1 - (COUNT - 1) * DIM})` } : { y: dropY(st) }), duration: d * 0.55, ease: 'power3.out' }); // 빠르게 움직였다가 끝에서 천천히 느려짐 (멈추지 않고 이어짐)
      // 2) 다 빠져나온 순간 새 자리의 앞뒤 순서로 바꿈 (맨 뒤면 가장 아래, 맨 앞이면 가장 위)
      tl.set(el, { zIndex: COUNT - slot }, '-=0.12');
      // 3) 새 자리로 이동 (맨 뒤는 위에서 내려앉고, 맨 앞은 밑에서 올라오며 점점 밝아짐)
      tl.to(el, { ...stackPos(slot, st), duration: d * 0.85, ease: 'back.out(0.35)' }, '<'); // 끊기지 않고 바로 이어서 아주 살짝만 넘쳤다 돌아오며 앉음 (튕김 0.7 → 0.35)
    // 카드 반복 끝
    });
    // 양옆 큰 글자: 큰 창이면 바깥쪽으로 밀리며 사라지고, 첫 화면이면 돌아옴
    gsap.to(words, { opacity: open ? 0 : 1, x: (i) => (open ? (i === 0 ? -60 : 60) : 0), duration: d * 0.7, ease, overwrite: 'auto' });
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
    // 섹션 전체 (화면 5장 높이)
    <section ref={rootRef} className={`pj pj--designer${step > 0 ? ' is-open' : ''}`}>
      {/* 스크롤 스냅이 멈추는 자리 (프로젝트 하나에 화면 한 장, 빈 프로젝트 포함, 첫 화면은 섹션 맨 위) */}
      {DESIGN_PROJECTS.map((p, i) => (
        // 멈추는 자리 표시 (화면 i + 1장째 위치)
        <div key={p.title || 'empty'} className="pj__step" style={{ top: `${(i + 1) * 100}vh` }} aria-hidden="true" />
      // 반복 끝
      ))}

      {/* 화면에 붙어 있는 무대 (스크롤해도 화면 5장 동안 그대로) / 영상 재생 중이면 is-playing → 글자를 카드 뒤로 */}
      <div ref={stageRef} className={`pj__stage${playing >= 0 ? ' is-playing' : ''}`}>
        {/* 왼쪽 큰 글자 MY */}
        <h2 className="pj__word pj__word--my" aria-label="MY PROJECTS">MY</h2>
        {/* 오른쪽 큰 글자 PROJECTS (넓은 칸 위에 겹침) */}
        <p className="pj__word pj__word--projects" aria-hidden="true">PROJECTS</p>

        {/* 카드 4장: 첫 화면은 띠(왼쪽이 맨 앞), 큰 창은 맨 앞 카드가 창 본문·나머지는 창 위쪽 띠 (위치·크기·쌓임은 GSAP) */}
        {DESIGN_PROJECTS.map((p, i) => (
          // 카드 하나 (처음 자리 = 첫 화면 띠, 첫 프로젝트가 맨 앞)
          <div key={p.title || 'empty'} className={`pj__card${p.empty ? ' is-empty' : ''}`} style={{ ...stripPos(slotOf(i, 0), p.empty), zIndex: COUNT - slotOf(i, 0) }}>
            {/* 썸네일 (이미지 → 없으면 영상 썸네일) */}
            {thumbOf(p) && <img src={thumbOf(p)} alt="" />}
            {/* 빈 프로젝트: 피그마 선택 틀처럼 네 모서리 네모 + 가운데 + 표시 */}
            {p.empty && (
              // 선택 틀 장식 묶음 (읽지 않음)
              <span className="pj__next" aria-hidden="true">
                {/* 왼쪽 위 모서리 네모 */}
                <span className="pj__handle pj__handle--tl" />
                {/* 오른쪽 위 모서리 네모 */}
                <span className="pj__handle pj__handle--tr" />
                {/* 왼쪽 아래 모서리 네모 */}
                <span className="pj__handle pj__handle--bl" />
                {/* 오른쪽 아래 모서리 네모 */}
                <span className="pj__handle pj__handle--br" />
                {/* 가운데 + 표시 */}
                <span className="pj__plus" />
              {/* 장식 묶음 끝 */}
              </span>
            // 조건 끝
            )}
            {/* 큰 창 맨 앞 카드이고 아직 재생 전이면: 창 전체가 재생 버튼 (빈 프로젝트는 없음) */}
            {step - 1 === i && !p.empty && playing !== i && (
              // 재생 버튼 (창을 꽉 덮음)
              <button type="button" className="pj__play" onClick={() => setPlaying(i)} aria-label={`${p.title} 영상 재생`}>
                {/* 가운데 재생 표시 */}
                <span className="pj__play-icon" aria-hidden="true" />
              {/* 재생 버튼 끝 */}
              </button>
            // 조건 끝
            )}
            {/* 재생 중이면: 구글 드라이브 영상 (창을 꽉 채움) */}
            {step - 1 === i && !p.empty && playing === i && (
              // 영상
              <iframe className="pj__video" src={p.video} title={`${p.title} 영상`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
            // 조건 끝
            )}
          {/* 카드 끝 */}
          </div>
        // 반복 끝
        ))}

        {/* 큰 창 왼쪽: 제목 + 한 줄 소개 (창 위에 겹침) */}
        <div className="pj__info" aria-live="polite">
          {/* 프로젝트 제목 */}
          <h3 className="pj__title">{current.title}</h3>
          {/* 한 줄 소개 */}
          <p className="pj__summary">{current.summary}</p>
          {/* 밝은 복사본 (#F2F2F2, 맨 앞 카드와 겹치는 영역만 보임 = 글자 반전) */}
          <div className="pj__ink" aria-hidden="true">
            {/* 제목 복사 */}
            <p className="pj__title">{current.title}</p>
            {/* 소개 복사 */}
            <p className="pj__summary">{current.summary}</p>
          {/* 복사본 끝 */}
          </div>
        {/* 제목 묶음 끝 */}
        </div>

        {/* 큰 창 오른쪽 아래: 사용 툴 목록 */}
        <div className="pj__tools">
          {/* 툴 목록 */}
          <ul className="pj__tool-list">
            {/* 툴마다 한 줄 */}
            {current.tools.map((t) => <li key={t}>{t}</li>)}
          {/* 목록 끝 */}
          </ul>
          {/* 밝은 복사본 (#F2F2F2, 맨 앞 카드와 겹치는 영역만 보임) */}
          <ul className="pj__tool-list pj__ink" aria-hidden="true">
            {/* 툴마다 한 줄 */}
            {current.tools.map((t) => <li key={t}>{t}</li>)}
          {/* 복사본 끝 */}
          </ul>
        {/* 툴 묶음 끝 */}
        </div>
      {/* 무대 끝 */}
      </div>
    {/* 섹션 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
