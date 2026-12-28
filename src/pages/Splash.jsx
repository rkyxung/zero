// React 기능 불러오기: useEffect(타이머 실행), useRef(퍼센트 글자 DOM), useState(지금 단계 기억)
import { useEffect, useRef, useState } from 'react';
// 스플래시 스타일 불러오기
import '../../styles/splash.scss';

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
    // 2.9초: 터미널 문구·퍼센트·진행 막대가 사라짐 (0.5초)
    ['out', 2900],
    // 3.4초: 문구가 다 사라진 뒤 배경이 사라지며 히어로가 드러남 (메뉴·좌표 라벨도 같이 페이드 인)
    ['reveal', 3400],
  // 개발자 끝
  ],
// 타임라인 끝
};

// 모드별 스플래시가 완전히 끝나는 시간(ms)
const END = { designer: 5700, developer: 4200 };
// 모드별 로고가 제자리에 온 시간(ms): 이때부터 메뉴·좌표 라벨 등 나머지 요소가 페이드 인
const LAND = { designer: 4850, developer: 3400 };
// 퍼센트가 0 → 100까지 차는 시간(ms)
const LOAD_MS = 2700;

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

// 스플래시 컴포넌트
// mode: 'designer' 또는 'developer' (히어로 시작 모드와 같아야 함)
// onLand: 로고가 제자리에 왔을 때 실행할 함수 (나머지 요소 페이드 인 시작)
// onFinish: 스플래시가 끝나거나 클릭으로 건너뛰었을 때 실행할 함수
export default function Splash({ mode, onLand, onFinish }) {
  // 지금 단계, 처음은 'start'
  const [phase, setPhase] = useState('start');
  // 퍼센트 글자 DOM (매 프레임 글자만 바꿈, 다시 그리기 없이)
  const pctRef = useRef(null);
  // 진행 막대 DOM (개발자 아래쪽 파란 선)
  const barRef = useRef(null);

  // 화면에 처음 나타날 때 타이머들을 시작
  useEffect(() => {
    // 단계마다 정해진 시간 뒤에 phase를 바꾸는 타이머 만들기
    const timers = TIMELINE[mode].map(([name, ms]) => setTimeout(() => setPhase(name), ms));
    // 로고가 제자리에 온 순간 알리는 타이머 추가
    timers.push(setTimeout(onLand, LAND[mode]));
    // 마지막에 스플래시를 끝내는 타이머 추가
    timers.push(setTimeout(onFinish, END[mode]));
    // 컴포넌트가 사라질 때 남은 타이머 모두 취소
    return () => timers.forEach(clearTimeout);
  // mode·onLand·onFinish가 바뀔 때만 다시 실행
  }, [mode, onLand, onFinish]);

  // 퍼센트 0 → 100 (처음엔 빠르게, 끝에서 천천히 차오름)
  useEffect(() => {
    // 시작 시각
    const start = performance.now();
    // 다음 프레임 예약 번호
    let raf = 0;
    // 한 프레임
    const tick = (now) => {
      // 흐른 비율 (0 ~ 1)
      const t = Math.min(1, (now - start) / LOAD_MS);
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
  // 처음 한 번만
  }, []);

  // 개발자 모드인지
  const dev = mode === 'developer';

  // 화면에 그릴 내용 반환
  return (
    // 스플래시 전체: 모드·단계 클래스가 붙고, 클릭하면 바로 끝냄 (장식용이라 스크린리더에서 숨김)
    <div className={`splash splash--${mode} is-${phase}`} onClick={onFinish} aria-hidden="true">
      {/* 배경 (히어로를 가리다가 사라짐) */}
      <div className="splash__bg">
        {/* 개발자용 점 그리드 (가운데에서 퍼짐, 디자이너에서는 숨김) */}
        <div className="splash__dots" />
      {/* 배경 끝 */}
      </div>

      {/* 디자이너: 히어로 기준선 자리(위쪽 가로선·왼쪽 세로선)에 그어지는 x·y 축 */}
      {!dev && (
        // 축 묶음
        <div className="splash__axes">
          {/* 가로축 */}
          <span className="splash__axis splash__axis--x" />
          {/* 세로축 */}
          <span className="splash__axis splash__axis--y" />
          {/* 가로축 끝 이름 */}
          <span className="splash__axis-name splash__axis-name--x">x</span>
          {/* 세로축 끝 이름 */}
          <span className="splash__axis-name splash__axis-name--y">y</span>
        {/* 축 묶음 끝 */}
        </div>
      // 조건 끝
      )}

      {/* 디자이너: 피그마 프레임 같은 모서리 글자 */}
      {!dev && (
        // 글자 묶음
        <>
          {/* 왼쪽 아래: 프레임 크기 */}
          <p className="splash__meta splash__meta--bl">frame 1920 × 1080</p>
        {/* 글자 묶음 끝 */}
        </>
      // 조건 끝
      )}

      {/* 개발자: 왼쪽 아래 터미널 (줄마다 차례로 타이핑) */}
      {dev && (
        // 터미널 묶음
        <div className="splash__term">
          {/* 줄마다 */}
          {TERMINAL.map((line, i) => (
            // 한 줄 (글자 수만큼 타이핑, 줄마다 늦게 시작)
            <p key={line.text} className={`splash__term-line${line.ok ? ' is-ok' : ''}`} style={{ '--n': line.text.length, '--i': i }}>{line.text}</p>
          // 반복 끝
          ))}
        {/* 터미널 끝 */}
        </div>
      // 조건 끝
      )}

      {/* 오른쪽 아래: 로딩 퍼센트 */}
      <p className="splash__meta splash__meta--br">
        {/* 이름 */}
        <span className="splash__pct-label">loading</span>
        {/* 숫자 (매 프레임 바뀜) */}
        <span ref={pctRef} className="splash__pct">000%</span>
      {/* 퍼센트 끝 */}
      </p>

      {/* 개발자: 화면 아래 파란 진행 막대 */}
      {dev && <span ref={barRef} className="splash__bar" />}

      {/* 가운데 마크: ∞ → (0, 0) 또는 점 두 개 */}
      <div className="splash__mark">
        {/* 왼쪽 원 (펜으로 그리듯 나타남) */}
        <span className="splash__ring splash__ring--left" />
        {/* 오른쪽 원 (왼쪽 원 다음에 이어서 그려짐) */}
        <span className="splash__ring splash__ring--right" />
        {/* 여는 괄호 (디자이너에서만 나타남) */}
        <span className="splash__punct splash__punct--open">(</span>
        {/* 쉼표 */}
        <span className="splash__punct splash__punct--comma">,</span>
        {/* 닫는 괄호 */}
        <span className="splash__punct splash__punct--close">)</span>
      {/* 마크 끝 */}
      </div>
    {/* 스플래시 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}
