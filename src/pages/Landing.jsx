// React 기능 불러오기: useEffect(타이머 실행), useLayoutEffect(그리기 전 위치 계산), useRef(DOM 기억), useState(지금 단계 기억)
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
// 괄호와 글자를 따로 그리는 컴포넌트 (히어로 좌표 라벨과 같은 구조)
import Paren from '../components/Paren.jsx';
// 랜딩 스타일 불러오기
import '../../styles/landing.scss';

// 모드별 단계 이름과 시작 시간(ms)
const TIMELINE = {
  // 디자이너: ∞가 펜으로 그려짐 → 두 0으로 벌어짐 → (0, 0) 완성 → 줄자 기준선이 그어짐 → 왼쪽 위 라벨 자리로 이동 → 도착 후 배경이 사라지며 히어로 요소 페이드 인
  designer: [
    // 0.06초: ∞가 그려짐
    ['inf', 60],
    // 1.3초: 두 원이 타원(0 0)으로 벌어짐
    ['split', 1300],
    // 2.0초: 괄호·쉼표가 올라오며 (0, 0) 완성
    ['paren', 2000],
    // 2.7초: (0, 0)이 완성된 뒤 x·y 축이 히어로 기준선 자리에 그어짐 (약 1.2초)
    ['axes', 2700],
    // 3.95초: 줄자가 다 그어진 뒤 (0, 0)이 왼쪽 위 라벨 자리로 날아감 (0.9초)
    ['move', 3950],
    // 4.85초: 도착 → 배경이 투명해지며 히어로 요소들이 페이드 인
    ['land', 4850],
  // 디자이너 끝
  ],
  // 개발자: ∞가 그려지며 터미널 글자가 타이핑됨 → 점 두 개 → 점 그리드가 퍼짐 → 드러남
  developer: [
    // 0.06초: ∞가 그려지고 터미널 줄이 하나씩 타이핑됨
    ['inf', 60],
    // 1.3초: 두 원이 점으로 줄어듦
    ['shrink', 1300],
    // 1.9초: 가운데부터 점 그리드가 퍼짐
    ['spread', 1900],
    // 2.33초: 터미널 문구·퍼센트·진행 막대가 사라짐 (0.5초) / 문구가 화면에 머무는 시간을 2.84초 → 2.27초(0.8배)로 줄임
    ['out', 2330],
    // 2.83초: 문구가 다 사라진 뒤 배경이 사라지며 히어로가 드러남 (메뉴·좌표 라벨도 같이 페이드 인)
    ['reveal', 2830],
  // 개발자 끝
  ],
// 타임라인 끝
};

// 모드별 랜딩이 완전히 끝나는 시간(ms)
const END = { designer: 5700, developer: 3630 };
// 모바일 디자이너: (0, 0)이 완성되면 줄자·격자 없이 좌표가 페이드아웃 → 랜딩째 사라지며 히어로가 그대로 드러남
const M_DESIGNER = [
  // 0.06초: ∞가 그려짐 (PC와 같음)
  ['inf', 60],
  // 1.3초: 두 원이 (0 0)으로 벌어짐 (PC와 같음)
  ['split', 1300],
  // 2.0초: 괄호·쉼표가 올라오며 (0, 0) 완성 (PC와 같음)
  ['paren', 2000],
  // 2.8초: 좌표 (0, 0) 페이드아웃 (줄자 단계 없음)
  ['move', 2800],
  // 3.2초: 배경이 사라지며 히어로가 드러남
  ['land', 3200],
// 모바일 디자이너 끝
];
// 모바일 디자이너: 히어로가 드러나는 시간 / 랜딩이 끝나는 시간 (ms)
const M_LAND = 3200;
// 랜딩 끝
const M_END = 4000;
// 모드별 로고가 제자리에 온 시간(ms): 이때부터 메뉴·좌표 라벨 등 나머지 요소가 페이드 인
const LAND = { designer: 4850, developer: 2830 };
// 모드별 퍼센트가 0 → 100까지 차는 시간(ms) (개발자는 문구가 사라지기 전에 100%가 되도록)
const LOAD_MS = { designer: 2700, developer: 2250 };

// 개발자 터미널 줄 (순서대로 타이핑됨, ok: 파란 체크 줄)
const TERMINAL = [
  // 첫 줄: 명령어
  { text: '$ npm run zero' },
  // 둘째 줄: 빌드
  { text: '> vite build --mode developer' },
  // 셋째 줄: 원점 그리기
  { text: '> rendering (0, 0) …' },
  // 넷째 줄: 완료
  { text: '✓ ready', ok: true },
// 줄 목록 끝
];

// 눈금이 하나씩 생기는 간격 (초)
const TICK_GAP = 0.016;
// 눈금 목록 만들기 (1920 × 1080 기준 px): 원점 40px부터 40px마다, 짝수 번째는 긴 눈금(그리드 선 자리, 80px마다) / 홀수 번째는 짧은 눈금(칸 가운데)
// end: 마지막 눈금 자리 (히어로 눈금자와 같음: 가로 1880px, 세로 1040px)
const makeTicks = (end) => Array.from({ length: Math.floor((end - 40) / 40) + 1 }, (_, n) => ({ n, pos: 40 + n * 40, long: n % 2 === 0 }));
// 위쪽 눈금 (x 40 ~ 1880)
const X_TICKS = makeTicks(1880);
// 왼쪽 눈금 (y 40 ~ 1040)
const Y_TICKS = makeTicks(1040);

// PC 눈금·선 그리기 값 (1920 × 1080 기준 vw/vh 위치, 순서대로 TICK_GAP초씩 늦게)
const pcGrid = () => ({
  // 위쪽 눈금
  x: X_TICKS.map((t) => ({ ...t, style: { left: `${t.pos / 19.2}vw`, top: `${(t.long ? 16.5 : 22.5) / 10.8}vh`, '--d': `${t.n * TICK_GAP}s` } })),
  // 왼쪽 눈금
  y: Y_TICKS.map((t) => ({ ...t, style: { top: `${t.pos / 10.8}vh`, left: `${(t.long ? 16 : 22) / 19.2}vw`, '--d': `${t.n * TICK_GAP}s` } })),
  // 세로선 위치
  v: (t) => ({ left: `${t.pos / 19.2}vw`, '--d': `${t.n * TICK_GAP}s` }),
  // 가로선 위치
  h: (t) => ({ top: `${t.pos / 10.8}vh`, '--d': `${t.n * TICK_GAP}s` }),
// PC 끝
});

// 모바일 눈금·선 그리기 값 (모바일 히어로 줄자와 같은 자리: 원점 20, 짧은 눈금 15px · 긴 눈금 30px마다, 390 기준 배율)
const mobileGrid = () => {
  // 화면 너비·높이
  const W = window.innerWidth, H = window.innerHeight;
  // 390 기준 배율 (모바일 mvw와 같게 1.15배까지)
  const k = Math.min(W / 390, 1.15);
  // 눈금 목록 만들기 (원점 20부터 끝까지 15px마다, 짝수 번째가 긴 눈금)
  const make = (end) => Array.from({ length: Math.floor((end - 20 * k) / (15 * k)) + 1 }, (_, n) => ({ n, pos: (20 + n * 15) * k, long: n % 2 === 0 }));
  // 늦게 그려지는 시간 (위치에 비례, 화면 높이 끝까지 0.75초 = PC 가장 긴 줄자와 같은 시간)
  const d = (pos) => `${(pos / H) * 0.75}s`;
  // 값 반환
  return {
    // 위쪽 눈금 (긴 눈금은 줄자 기준선 18.5에서 위로 10, 짧은 눈금 5)
    x: make(W).map((t) => ({ ...t, style: { left: `${t.pos}px`, top: `${(t.long ? 8.5 : 13.5) * k}px`, '--d': d(t.pos) } })),
    // 왼쪽 눈금
    y: make(H).map((t) => ({ ...t, style: { top: `${t.pos}px`, left: `${(t.long ? 8.5 : 13.5) * k}px`, '--d': d(t.pos) } })),
    // 세로선 위치
    v: (t) => ({ left: `${t.pos}px`, '--d': d(t.pos) }),
    // 가로선 위치
    h: (t) => ({ top: `${t.pos}px`, '--d': d(t.pos) }),
    // 개발자: 원 두 개가 앉을 점 두 개의 가운데 (모바일 점 격자 x 20 + 30n, y 20 + 30n 중 화면 가운데에 가장 가까운 곳)
    spot: { '--mx': `${(35 + 30 * Math.round((W / 2 / k - 35) / 30)) * k}px`, '--my': `${(20 + 30 * Math.round((H / 2 / k - 20) / 30)) * k}px` },
  // 반환 끝
  };
// 모바일 끝
};

// 랜딩 컴포넌트
// mode: 'designer' 또는 'developer' (히어로 시작 모드와 같아야 함)
// onLand: 로고가 제자리에 왔을 때 실행할 함수 (나머지 요소 페이드 인 시작)
// onFinish: 랜딩이 끝나거나 클릭으로 건너뛰었을 때 실행할 함수
// mobile: 모바일 화면이면 true (모든 단계·모션은 PC 그대로, 크기·눈금 위치만 모바일 격자에 맞춤)
export default function Landing({ mode, onLand, onFinish, mobile = false }) {
  // 눈금·선 그리기 값 (처음 한 번 계산)
  const [grid] = useState(() => (mobile ? mobileGrid() : pcGrid()));
  // 지금 단계, 처음은 'start'
  const [phase, setPhase] = useState('start');
  // 퍼센트 글자 DOM (매 프레임 글자만 바꿈, 다시 그리기 없이)
  const pctRef = useRef(null);
  // 진행 막대 DOM (개발자 아래쪽 파란 선)
  const barRef = useRef(null);
  // 디자이너: 로고가 되는 좌표 라벨 DOM
  const labelRef = useRef(null);

  // 랜딩 전체 DOM (원 크기 CSS 변수를 넣는 곳)
  const rootRef = useRef(null);
  // 라벨을 가운데에 크게 놓을 transform (글꼴을 재서 계산, paren 단계에서 적용)
  const bigRef = useRef('');

  // 디자이너: 좌표 라벨의 글자 "0" 모양을 픽셀 단위로 재서
  // ① 원(0 0)의 크기·선 굵기·간격을 글자 0과 똑같이 맞추고 ② 라벨을 키웠을 때 두 0이 원과 정확히 겹치는 위치를 계산
  useLayoutEffect(() => {
    // 라벨 (디자이너에만 있음)
    const el = labelRef.current;
    // 랜딩 전체
    const root = rootRef.current;
    // 없으면 끝
    if (!el || !root) return;
    // 정리됐는지 (글꼴을 기다리는 동안 사라졌을 때)
    let alive = true;
    // 글꼴(SUIT)이 다 불러와진 뒤에 재기
    document.fonts.ready.then(() => {
      // 이미 사라졌으면 끝
      if (!alive) return;
      // 괄호 안 글자 묶음 ("0, 0")
      const span = el.querySelector('.paren-text');
      // 그 안의 글자
      const text = span.firstChild;
      // 글자 스타일 (크기·굵기·글꼴)
      const cs = getComputedStyle(span);
      // 글자 크기 (px)
      const size = parseFloat(cs.fontSize);
      // 정밀하게 재기 위해 크게 그릴 배율
      const S = 8;
      // 그림판 (화면에 안 붙임)
      const cv = document.createElement('canvas');
      // 그림판 크기 (글자보다 넉넉히)
      cv.width = Math.ceil(size * S * 2); cv.height = Math.ceil(size * S * 2);
      // 그리기 도구
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      // 라벨과 같은 글꼴
      ctx.font = `${cs.fontWeight} ${size * S}px ${cs.fontFamily}`;
      // 글자 기준선을 위쪽에서 이만큼 아래에
      const base = size * S * 1.4;
      // 글자 시작점을 왼쪽에서 이만큼
      const ox = size * S * 0.5;
      // 0 하나 그리기
      ctx.fillText('0', ox, base);
      // 픽셀 읽기
      const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
      // 잉크(글자) 범위 찾기
      let l = cv.width, r = -1, t = cv.height, b = -1;
      // 모든 픽셀 확인
      for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
        // 반 이상 칠해진 픽셀만 잉크로 침
        if (px[(y * cv.width + x) * 4 + 3] > 127) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
      // 확인 끝
      }
      // 0의 잉크 크기·획 두께 (원래 글자 크기 px)
      const inkW = (r - l + 1) / S, inkH = (b - t + 1) / S;
      // 글자 가운데 줄에서 왼쪽 획(가장 두꺼운 옆 획) 두께 재기
      const midY = Math.round((t + b) / 2);
      // 왼쪽 끝부터 잉크가 끝나는 곳까지
      let sx = l; while (sx <= r && px[(midY * cv.width + sx) * 4 + 3] > 127) sx++;
      // 원 선 굵기 = 글자 0의 옆 획 두께 (원래 px)
      const stroke = (sx - l) / S;
      // 0의 잉크 가운데가 글자 시작점·기준선에서 떨어진 거리 (원래 px)
      const inkCX = ((l + r + 1) / 2 - ox) / S, inkCY = ((t + b + 1) / 2 - base) / S;
      // 글꼴의 위쪽 높이 (글자 칸 위 끝 → 기준선)
      const ascent = ctx.measureText('0').fontBoundingBoxAscent / S;
      // 원래 크기·위치에서 재기 (transform 없이)
      el.style.transition = 'none'; el.style.transform = 'none';
      // 글자 범위 측정 도구
      const range = document.createRange();
      // 첫 번째 0의 글자 칸
      range.setStart(text, 0); range.setEnd(text, 1); const a = range.getBoundingClientRect();
      // 두 번째 0의 글자 칸
      range.setStart(text, 3); range.setEnd(text, 4); const c = range.getBoundingClientRect();
      // 라벨 전체 위치 (키우는 기준점 = 왼쪽 위)
      const box = el.getBoundingClientRect();
      // 두 0의 잉크 가운데 x (원래 크기)
      const ax = a.left + inkCX, cx = c.left + inkCX;
      // 0의 잉크 가운데 y (글자 칸 위 + 위쪽 높이 = 기준선)
      const ay = a.top + ascent + inkCY;
      // 원 두 개 가운데 사이 거리 (landing.scss의 --ring-dx 66px × 2)
      const ringGap = mobile ? (Math.min(window.innerWidth / 390, 1.15) * 77) : (window.innerWidth * 132) / 1920; // 모바일은 390 기준 77px (PC 132px을 모바일 원 크기 비율로)
      // 배율: 두 0 사이 거리가 원 사이 거리와 같아지도록
      const k = ringGap / (cx - ax);
      // 키운 뒤 두 0 가운데가 화면 가운데(원 자리)에 오도록
      const tx = window.innerWidth / 2 - (box.left + ((ax + cx) / 2 - box.left) * k);
      // 세로도 0의 잉크 가운데를 화면 가운데에
      const ty = window.innerHeight / 2 - (box.top + (ay - box.top) * k);
      // paren 단계에서 쓸 transform 기억
      bigRef.current = `translate(${tx}px, ${ty}px) scale(${k})`;
      // 원 크기를 키운 글자 0과 똑같이 (split 단계부터 이 크기로 벌어짐)
      root.style.setProperty('--zero-w', `${inkW * k}px`);
      // 원 높이
      root.style.setProperty('--zero-h', `${inkH * k}px`);
      // 원 선 굵기 = 키운 글자 0의 옆 획 두께
      root.style.setProperty('--zero-bw', `${stroke * k}px`);
      // 움직임 설정은 다시 landing.scss 값으로
      el.getBoundingClientRect(); el.style.transition = '';
    // 재기 끝
    });
    // 정리
    return () => { alive = false; };
  // 처음 한 번만
  }, []);

  // 디자이너 좌표 라벨: paren 단계에서 가운데로 크게(원과 겹치게), move 단계에서 제자리·제크기로
  useLayoutEffect(() => {
    // 라벨 (디자이너에만 있음)
    const el = labelRef.current;
    // 없으면 끝
    if (!el) return;
    // paren 단계: 미리 계산한 자리로 바로 (움직임 없이)
    if (phase === 'paren') {
      // 움직임 끔
      el.style.transition = 'none';
      // 원과 겹치는 자리·크기
      el.style.transform = bigRef.current;
      // 바로 적용
      el.getBoundingClientRect();
      // 움직임 설정은 다시 landing.scss 값으로
      el.style.transition = '';
    // paren 단계 끝
    }
    // move 단계: 제자리·제크기로 (0.9초, landing.scss transition)
    if (phase === 'move' && !mobile) el.style.transform = 'none'; // 모바일은 로고로 날아가지 않고 가운데에 머문 채 랜딩째 사라짐
  // 단계가 바뀔 때마다
  }, [phase, mobile]);

  // 화면에 처음 나타날 때 타이머들을 시작
  useEffect(() => {
    // 단계마다 정해진 시간 뒤에 phase를 바꾸는 타이머 만들기
    // 모바일 디자이너인지 (전용 타임라인)
    const md = mobile && mode === 'designer';
    const timers = (md ? M_DESIGNER : TIMELINE[mode]).map(([name, ms]) => setTimeout(() => setPhase(name), ms));
    // 로고가 제자리에 온 순간 알리는 타이머 추가
    timers.push(setTimeout(onLand, md ? M_LAND : LAND[mode]));
    // 마지막에 랜딩을 끝내는 타이머 추가
    timers.push(setTimeout(onFinish, md ? M_END : END[mode]));
    // 컴포넌트가 사라질 때 남은 타이머 모두 취소
    return () => timers.forEach(clearTimeout);
  // mode·onLand·onFinish가 바뀔 때만 다시 실행
  }, [mode, onLand, onFinish, mobile]);

  // 퍼센트 0 → 100 (처음엔 빠르게, 끝에서 천천히 차오름)
  useEffect(() => {
    // 시작 시각
    const start = performance.now();
    // 다음 프레임 예약 번호
    let raf = 0;
    // 한 프레임
    const tick = (now) => {
      // 흐른 비율 (0 ~ 1)
      const t = Math.min(1, (now - start) / LOAD_MS[mode]);
      // 끝에서 천천히 (ease-out)
      const v = 1 - Math.pow(1 - t, 3);
      // 퍼센트 글자 (세 자리: 007%)
      if (pctRef.current) pctRef.current.textContent = `${String(Math.round(v * 100)).padStart(3, '0')}%`;
      // 진행 막대 길이
      if (barRef.current) barRef.current.style.transform = `scaleX(${v})`;
      // 다 안 찼으면 다음 프레임
      if (t < 1) raf = requestAnimationFrame(tick);
    // 한 프레임 끝
    };
    // 시작
    raf = requestAnimationFrame(tick);
    // 사라질 때 정지
    return () => cancelAnimationFrame(raf);
  // 처음 한 번만 (mode는 랜딩 중 바뀌지 않음)
  }, [mode]);

  // 개발자 모드인지
  const dev = mode === 'developer';

  // 화면에 그릴 내용 반환
  return (
    // 랜딩 전체: 모드·단계 클래스가 붙고, 클릭하면 바로 끝냄 (장식용이라 스크린리더에서 숨김)
    <div ref={rootRef} className={`landing landing--${mode}${mobile ? ' landing--m' : ''} is-${phase}`} style={grid.spot} onClick={onFinish} aria-hidden="true">
      {/* 배경 (히어로를 가리다가 사라짐) */}
      <div className="landing__bg">
        {/* 개발자용 점 그리드 (가운데에서 퍼짐, 디자이너에서는 숨김) */}
        <div className="landing__dots" />
      {/* 배경 끝 */}
      </div>

      {/* 디자이너: 히어로 기준선 자리(위쪽 가로선·왼쪽 세로선)에 그어지는 x·y 축 */}
      {!dev && (
        // 축 묶음
        <div className="landing__axes">
          {/* 눈금 + 모눈 그리드 (줄자가 다 그어지면 원점에서부터 눈금이 하나씩 생기고, 긴 눈금마다 그리드 선이 뻗음) */}
          <div className="landing__grid">
            {/* 위쪽 눈금 (왼쪽 → 오른쪽) */}
            {grid.x.map((t) => (
              // 눈금 하나 (긴 눈금은 위쪽 16.5px부터 24px, 짧은 눈금은 기준선 쪽 18px)
              <span key={`tx${t.n}`} className={`landing__tick landing__tick--x ${t.long ? 'is-long' : 'is-short'}`} style={t.style} />
            // 반복 끝
            ))}
            {/* 왼쪽 눈금 (위 → 아래) */}
            {grid.y.map((t) => (
              // 눈금 하나 (긴 눈금은 왼쪽 16px부터 24px, 짧은 눈금은 기준선 쪽 18px)
              <span key={`ty${t.n}`} className={`landing__tick landing__tick--y ${t.long ? 'is-long' : 'is-short'}`} style={t.style} />
            // 반복 끝
            ))}
            {/* 세로선 (위쪽 긴 눈금마다 하나, 아래로 자람) */}
            {grid.x.filter((t) => t.long).map((t) => (
              // 선 하나
              <span key={`lv${t.n}`} className="landing__line landing__line--v" style={grid.v(t)} />
            // 반복 끝
            ))}
            {/* 가로선 (왼쪽 긴 눈금마다 하나, 오른쪽으로 자람) */}
            {grid.y.filter((t) => t.long).map((t) => (
              // 선 하나
              <span key={`lh${t.n}`} className="landing__line landing__line--h" style={grid.h(t)} />
            // 반복 끝
            ))}
          {/* 묶음 끝 */}
          </div>
          {/* 가로축 */}
          <span className="landing__axis landing__axis--x" />
          {/* 세로축 */}
          <span className="landing__axis landing__axis--y" />
          {/* 가로축 끝 이름 */}
          <span className="landing__axis-name landing__axis-name--x">x</span>
          {/* 세로축 끝 이름 */}
          <span className="landing__axis-name landing__axis-name--y">y</span>
          {/* 원점의 점 (가로 줄자가 85% 그어지면 생김) */}
          <span className="landing__origin-dot" />
        {/* 축 묶음 끝 */}
        </div>
      // 조건 끝
      )}

      {/* 디자이너: 피그마 프레임 같은 모서리 글자 */}
      {!dev && (
        // 글자 묶음
        <>
          {/* 왼쪽 아래: 프레임 크기 */}
          <p className="landing__meta landing__meta--bl">{mobile ? `frame 390 × ${Math.round((window.innerHeight * 390) / window.innerWidth)}` : 'frame 1920 × 1080'}</p>
        {/* 글자 묶음 끝 */}
        </>
      // 조건 끝
      )}

      {/* 개발자: 왼쪽 아래 터미널 (줄마다 차례로 타이핑) */}
      {dev && (
        // 터미널 묶음
        <div className="landing__term">
          {/* 줄마다 */}
          {TERMINAL.map((line, i) => (
            // 한 줄 (글자 수만큼 타이핑, 줄마다 늦게 시작)
            <p key={line.text} className={`landing__term-line${line.ok ? ' is-ok' : ''}`} style={{ '--n': line.text.length, '--i': i }}>{line.text}</p>
          // 반복 끝
          ))}
        {/* 터미널 끝 */}
        </div>
      // 조건 끝
      )}

      {/* 오른쪽 아래: 로딩 퍼센트 */}
      <p className="landing__meta landing__meta--br">
        {/* 숫자 (매 프레임 바뀜) */}
        <span ref={pctRef} className="landing__pct">000%</span>
      {/* 퍼센트 끝 */}
      </p>

      {/* 개발자: 화면 아래 파란 진행 막대 */}
      {dev && <span ref={barRef} className="landing__bar" />}

      {/* 디자이너: 로고가 되는 좌표 라벨 (히어로 좌표 라벨과 똑같은 클래스·구조, 가운데 크게 → 제자리로) */}
      {!dev && (
        // 히어로 라벨과 같은 모양
        <span ref={labelRef} className="nav-coord nav-coord--designer landing__label">
          {/* (0, 0) */}
          <Paren cls="nav-coord">0, 0</Paren>
        {/* 라벨 끝 */}
        </span>
      // 조건 끝
      )}

      {/* 가운데 마크: ∞ → (0, 0) 또는 점 두 개 */}
      <div className="landing__mark">
        {/* 왼쪽 원 (펜으로 그리듯 나타남) */}
        <span className="landing__ring landing__ring--left" />
        {/* 오른쪽 원 (왼쪽 원 다음에 이어서 그려짐) */}
        <span className="landing__ring landing__ring--right" />
        {/* 여는 괄호 (디자이너에서만 나타남) */}
        <span className="landing__punct landing__punct--open">(</span>
        {/* 쉼표 */}
        <span className="landing__punct landing__punct--comma">,</span>
        {/* 닫는 괄호 */}
        <span className="landing__punct landing__punct--close">)</span>
      {/* 마크 끝 */}
      </div>
    {/* 랜딩 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}
