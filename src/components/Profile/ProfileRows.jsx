// React 기능 불러오기: useEffect(티커 타이머·애니메이션), useRef(DOM 목록 기억), useState(올린 줄·펼친 줄·티커 순서 기억)
import { useEffect, useRef, useState } from 'react';
// GSAP 애니메이션 라이브러리 (티커·펼침 항목의 부드러운 움직임)
import { gsap } from 'gsap';
// 공통 움직임 도구 (애니메이션 줄이기 확인, 곡선)
import { EASE, reduceMotion } from '../../lib/motion.js';
// 섹션에서 나가면 처음 상태로 되돌리는 훅
import { useReplay } from '../../lib/useReplay.js';
// 피그마 아이콘 (피그마 image 10, 2배 크기로 줄인 것)
import figmaIcon from '../../assets/images/figma.png';

// 프로필 표 내용 (와이어프레임 PROF 데이터 그대로)
export const ROWS = [
  // 학력
  { title: 'Education', items: [
    // 대학교
    { name: '계원예술대학교', date: '2024.03 ~ 2026.02' },
    // 고등학교
    { name: '인천논현고등학교', date: '2019.03 ~ 2022.02' },
  // 학력 끝
  ] },
  // 자격증
  { title: 'Certifications', items: [
    // SQL 개발자
    { name: 'SQL 개발자', date: '2026.09' },
    // 운전면허
    { name: '운전면허 2종 보통', date: '2021' },
    // 한국사
    { name: '한국사능력검정 2급', date: '2022' },
  // 자격증 끝
  ] },
  // 활동
  { title: 'Activities', items: [
    // 졸업전시
    { name: '졸업전시 최우수작', date: '2026.12' },
    // 연합PT
    { name: '연합PT 우수작', date: '2026.12' },
    // 졸업전시 준비위원회
    { name: '졸업전시 준비위원회', date: '2026.09 ~ 2026.12' },
    // 연합PT
    { name: '연합PT 우수작', date: '2026.06' },
    // 연합PT
    { name: '연합PT 우수작', date: '2025.12' },
  // 활동 끝
  ] },
  // 사용 툴 (날짜 대신 아이콘)
  { title: 'Skills', items: [
    // 피그마 (피그마 시안의 아이콘 이미지)
    { name: 'Figma', icon: figmaIcon },
    // 일러스트레이터 (아이콘 이미지가 없어서 글자 배지)
    { name: 'Illustrator', badge: 'Ai' },
    // 포토샵
    { name: 'Photoshop', badge: 'Ps' },
    // 애프터 이펙트
    { name: 'After Effects', badge: 'Ae' },
  // 툴 끝
  ] },
// 표 끝
];

// 개발자 모드 기술 목록 (zero_2025 사이트 FRONT / BACK & SUB / TOOL 분류 + 이력서 기술)
// 날짜 자리에 분류를 넣어 "// front"처럼 주석으로 보이게 함
const DEV_SKILLS = { title: 'Skills', items: [
  // 마크업·스타일 (시맨틱 마크업, 반응형, SCSS 모듈화)
  { name: 'HTML5 / CSS3 / SCSS', date: 'front' },
  // 자바스크립트·프레임워크 (컴포넌트·Hooks, 동적 라우팅)
  { name: 'JavaScript / React / Next.js', date: 'front' },
  // 인터랙션·3D (ScrollTrigger·Timeline, 3D 씬)
  { name: 'GSAP / Three.js', date: 'front' },
  // 서버·DB (Express 라우팅, Mongoose CRUD)
  { name: 'Node.js / MongoDB', date: 'back & sub' },
  // 버전 관리·배포
  { name: 'Git / GitHub', date: 'tool' },
  // 게임 엔진 (충돌 감지·트리거·VR 시뮬레이션)
  { name: 'Unity / C#', date: 'engine' },
// 기술 목록 끝 (Figma·Photoshop·Illustrator는 개발자에서 뺌)
] };

// 개발자 표: 학력·자격증·활동은 같고 Skills 줄만 개발 기술로 바꿈
export const DEV_ROWS = ROWS.map((row) => (row.title === 'Skills' ? DEV_SKILLS : row));

// 티커가 다음 항목으로 넘어가는 간격 (넘어가는 0.9초 + 머무는 1.0초 / 예전: 0.5초 + 1.2초)
const TICK_MS = 1900;
// 넘어가는 움직임 길이 (초) — 예전 0.5초보다 천천히
const TICK_MOVE = 0.7;
// 넘어가는 곡선: 부드럽게 올라가 살짝 넘쳤다가 말랑하게 제자리에 붙는 쫀득한 느낌
const TICK_EASE = 'back.out(0.9)';

// 항목 한 줄 (이름 + 날짜 또는 아이콘)
// item: { name, date?, icon?, badge? } / dev: 개발자 모드면 날짜 앞에 // 붙임
function Item({ item, dev }) {
  // 화면에 그릴 내용 반환
  return (
    // 한 줄 묶음
    <>
      {/* 항목 이름 */}
      <span className="prow__name">{item.name}</span>
      {/* 날짜가 있으면 날짜 (개발자는 // 주석처럼) */}
      {item.date && <span className="prow__date">{dev ? `// ${item.date}` : item.date}</span>}
      {/* 아이콘 이미지가 있으면 아이콘 (피그마 26 × 39) */}
      {item.icon && <img className="prow__icon" src={item.icon} alt="" width="26" height="39" />}
      {/* 아이콘 이미지가 없으면 글자 배지 */}
      {item.badge && <span className={`prow__badge prow__badge--${item.badge.toLowerCase()}`} aria-hidden="true">{item.badge}</span>}
    {/* 묶음 끝 */}
    </>
  // 반환 끝
  );
// 컴포넌트 끝
}

// 프로필 오른쪽 표 (Education / Certifications / Activities / Skills)
// 마우스를 올리면: 그 줄 제목이 파래지고 다른 줄은 흐려지며, 항목이 1.7초마다 위로 넘어감 (티커)
// 클릭하면: 그 줄이 맨 위로 올라가 전체 목록을 펼치고, 다른 줄은 숨겨짐 (다시 클릭하면 접힘)
// mode: 'designer' 또는 'developer'
export default function ProfileRows({ mode = 'designer' }) {
  // 마우스를 올린 줄 번호 (없으면 -1)
  const [hover, setHover] = useState(-1);
  // 펼친 줄 번호 (없으면 -1)
  const [open, setOpen] = useState(-1);
  // 티커가 보여주는 항목 순서 (올린 줄 안에서 몇 번째 항목인지)
  const [tick, setTick] = useState(0);
  // 개발자 모드인지
  const dev = mode === 'developer';
  // 모드에 맞는 표 내용 (개발자는 Skills 줄이 개발 기술)
  const rows = dev ? DEV_ROWS : ROWS;
  // 줄마다 티커 목록 DOM (GSAP으로 위로 넘김)
  const tracks = useRef([]);
  // 줄마다 펼침 목록 DOM (GSAP으로 차례로 나타냄)
  const lists = useRef([]);

  // 티커 순서가 바뀔 때: 올린 줄은 그 항목까지 위로 부드럽게 넘어가고, 나머지 줄은 첫 항목으로
  useEffect(() => {
    // 줄마다
    tracks.current.forEach((track, k) => {
      // 아직 없으면 건너뜀
      if (!track) return;
      // 항목 한 줄 높이 (px)
      const lineH = track.firstElementChild.offsetHeight;
      // 목표 위치: 올린 줄이면 보여줄 항목만큼 위로, 아니면 0
      const y = k === hover && open < 0 ? -tick * lineH : 0;
      // 애니메이션 줄이기면 바로, 아니면 부드럽게
      gsap.to(track, { y, duration: reduceMotion() ? 0 : TICK_MOVE, ease: TICK_EASE, overwrite: 'auto' });
    // 반복 끝
    });
  // 티커 순서·올린 줄·펼친 줄이 바뀔 때마다
  }, [tick, hover, open]);

  // 펼친 줄이 바뀔 때: 펼친 줄 항목은 8px 아래에서 하나씩 떠오르고, 나머지는 사라짐
  useEffect(() => {
    // 줄마다
    lists.current.forEach((list, k) => {
      // 아직 없으면 건너뜀
      if (!list) return;
      // 이 줄의 항목들
      const items = list.children;
      // 애니메이션 줄이기면 바로 보이거나 숨김
      if (reduceMotion()) gsap.set(items, { opacity: k === open ? 1 : 0, y: 0 });
      // 펼친 줄: 0.15초 뒤부터 0.06초 간격으로 나타남
      else if (k === open) gsap.fromTo(items, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, delay: 0.15, stagger: 0.04, ease: EASE.pop, overwrite: 'auto' });
      // 나머지 줄: 빠르게 사라짐
      else gsap.to(items, { opacity: 0, y: 10, duration: 0.2, overwrite: 'auto' });
    // 반복 끝
    });
  // 펼친 줄이 바뀔 때마다
  }, [open]);

  // 줄에 마우스를 올리고 있는 동안 1.7초마다 다음 항목으로 넘김
  useEffect(() => {
    // 올린 줄이 없거나 펼친 상태면 티커 멈춤
    if (hover < 0 || open >= 0) return;
    // 애니메이션 줄이기 설정이면 티커 없음
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // 1.7초마다 다음 항목 (끝나면 처음으로)
    const id = setInterval(() => setTick((t) => (t + 1) % rows[hover].items.length), TICK_MS);
    // 줄에서 벗어나거나 펼치면 타이머 정리
    return () => clearInterval(id);
  // 올린 줄·펼친 줄·모드가 바뀔 때마다 다시 시작
  }, [hover, open, rows]);

  // 표 전체 DOM (화면에서 나갔는지 감시용)
  const rootRef = useRef(null);
  // 표가 화면에서 완전히 나가면 펼친 줄·올린 줄·티커를 처음 상태로 (다시 들어오면 처음부터)
  useReplay(rootRef, 0.3, null, () => {
    // 펼친 줄 닫기
    setOpen(-1);
    // 올린 줄 없음
    setHover(-1);
    // 티커 처음 항목으로
    setTick(0);
  // 훅 끝
  });

  // 줄에 들어갔을 때 (마우스 또는 키보드)
  const enter = (i) => {
    // 올린 줄 기억
    setHover(i);
    // 티커는 첫 항목부터
    setTick(0);
  // 함수 끝
  };

  // 줄에서 나갔을 때
  const leave = () => {
    // 올린 줄 없음
    setHover(-1);
    // 티커 처음으로 되돌림
    setTick(0);
  // 함수 끝
  };

  // 줄을 눌렀을 때: 펼치기 / 접기
  const toggle = (i) => setOpen((o) => (o === i ? -1 : i));

  // 화면에 그릴 내용 반환
  return (
    // 표 전체 (올린 줄이 있으면 has-hover, 펼친 줄이 있으면 has-open)
    <div ref={rootRef} className={`prows${hover >= 0 && open < 0 ? ' has-hover' : ''}${open >= 0 ? ' has-open' : ''}`}>
      {/* 줄마다 하나씩 */}
      {rows.map((row, i) => {
        // 이 줄이 펼쳐졌는지
        const isOpen = open === i;
        // 이 줄 티커가 보여줄 항목 번호 (올린 줄만 넘어가고, 나머지는 첫 항목)
        const shown = hover === i && open < 0 ? tick : 0;
        // 줄 하나 반환
        return (
          // 줄 하나 (순서·항목 수를 CSS 변수로 넘겨 위치·펼친 높이 계산)
          <div
            // 줄 번호
            key={row.title}
            // 상태 클래스: 올린 줄 is-hover, 펼친 줄 is-open, 다른 줄이 펼쳐지면 is-hidden
            className={`prow${hover === i ? ' is-hover' : ''}${isOpen ? ' is-open' : ''}${open >= 0 && !isOpen ? ' is-hidden' : ''}`}
            // 몇 번째 줄인지(--i)와 항목 개수(--n)
            style={{ '--i': i, '--n': row.items.length }}
            // 마우스가 들어오면 올린 줄로
            onPointerEnter={() => enter(i)}
            // 마우스가 나가면 해제
            onPointerLeave={leave}
          // 여는 태그 끝
          >
            {/* 줄 제목 버튼 (누르면 펼치기/접기, 키보드로도 가능) */}
            <button
              // 폼 제출 버튼이 아님
              type="button"
              // 스타일 클래스
              className="prow__title"
              // 펼침 여부를 스크린리더에 알림
              aria-expanded={isOpen}
              // 누르면 펼치기/접기
              onClick={() => toggle(i)}
              // 키보드로 오면 올린 줄로
              onFocus={() => enter(i)}
              // 키보드가 나가면 해제
              onBlur={leave}
              // 다른 줄이 펼쳐져 숨겨졌으면 키보드로 못 가게
              tabIndex={open >= 0 && !isOpen ? -1 : 0}
            // 여는 태그 끝
            >
              {/* 제목 + 닫는 괄호 (피그마: "Education )", 올리면 살짝 밀림) */}
              <span className="prow__title-text">
                {/* 디자이너: 제목 글자와 닫는 괄호를 따로 / 개발자: 원래대로 한 덩어리 */}
                {dev ? `${row.title} )` : <><span className="paren-text prow__paren-text">{row.title}</span>{' '}<span className="paren paren--close prow__paren">)</span></>}
              {/* 제목 끝 */}
              </span>
            {/* 제목 끝 */}
            </button>

            {/* 접혀 있을 때: 한 줄 높이 창 안에서 항목이 위로 넘어가는 티커 */}
            <div className="prow__ticker" aria-hidden={isOpen}>
              {/* 항목 목록 (보여줄 항목 순서만큼 GSAP이 위로 올림) */}
              <ul className="prow__track" ref={(el) => { tracks.current[i] = el; }}>
                {/* 항목마다 한 줄 */}
                {row.items.map((item, j) => (
                  // 항목 하나 (지금 보이는 항목이 아니면 스크린리더에서 숨김)
                  <li key={j} className="prow__line" aria-hidden={j !== shown}>
                    {/* 이름 + 날짜/아이콘 */}
                    <Item item={item} dev={dev} />
                  {/* 항목 끝 */}
                  </li>
                // 반복 끝
                ))}
              {/* 목록 끝 */}
              </ul>
            {/* 티커 끝 */}
            </div>

            {/* 펼쳤을 때: 전체 목록 (항목이 차례로 나타남) */}
            <ul className="prow__list" aria-hidden={!isOpen} ref={(el) => { lists.current[i] = el; }}>
              {/* 항목마다 한 줄 */}
              {row.items.map((item, j) => (
                // 항목 하나 (나타나는 움직임은 위 GSAP)
                <li key={j} className="prow__line">
                  {/* 이름 + 날짜/아이콘 */}
                  <Item item={item} dev={dev} />
                {/* 항목 끝 */}
                </li>
              // 반복 끝
              ))}
            {/* 목록 끝 */}
            </ul>
          {/* 줄 끝 */}
          </div>
        // 반환 끝
        );
      // 반복 끝
      })}
    {/* 표 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}
