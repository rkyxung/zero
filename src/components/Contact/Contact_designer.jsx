// React 기능 불러오기: useEffect(애니메이션 시작/정리), useRef(DOM·타이머 기억), useState(핀·복사 상태 기억)
import { useEffect, useRef, useState } from 'react';
// GSAP 애니메이션 라이브러리 (핀·말풍선의 부드러운 움직임)
import { gsap } from 'gsap';
// 공통 움직임 도구 (애니메이션 줄이기 확인, 곡선, 눌림 효과, 자석 효과)
import { EASE, reduceMotion, squish } from '../../lib/motion.js';
// 섹션에 다시 들어올 때마다 처음 상태로 되돌리는 훅
import { useReplay } from '../../lib/useReplay.js';

// 이메일 주소 (핀 말풍선 링크에도 사용)
const MAIL = 'kimgy071928@gmail.com';
// 연락처 카드 줄 (피그마 Group 149: Phone / Email / Github)
export const ROWS = [
  // 전화번호
  { label: 'Phone', value: '010-6202-5991' },
  // 이메일
  { label: 'Email', value: MAIL },
  // 깃허브
  { label: 'Github', value: 'https://github.com/rkyxung' },
// 줄 끝
];
// 핀 최대 개수 (10개, 넘으면 가장 오래된 핀부터 사라짐)
export const MAX_PINS = 10;
// 코멘트 말풍선 종류 (핀을 꽂을 때마다 셋 중 하나가 랜덤으로 뜸)
export const ACTIONS = [
  // 전화 걸기
  { text: '가영에게 전화하기 →', href: 'tel:010-6202-5991' },
  // 메일 보내기
  { text: '가영에게 메시지 보내기 →', href: `mailto:${MAIL}` },
  // 깃허브 들어가기 (새 탭)
  { text: '가영의 깃허브 들어가기 →', href: 'https://github.com/rkyxung', external: true },
// 종류 끝
];
// 커서 이름 태그 글자 (피그마 멀티플레이어 커서처럼)
const CURSOR_NAME = 'guest';

// 핀 하나: 처음 꽂힐 때 살짝 위에서 내려오며 나타남
// pin: { x, y, action } 섹션 기준 % + 말풍선 종류 / num: 번호 / last: 마지막 핀이면 말풍선 표시
function Pin({ pin, num, last }) {
  // 이 핀의 말풍선 종류 (전화 / 메일 / 깃허브)
  const action = ACTIONS[pin.action];
  // 번호 동그라미 DOM
  const numRef = useRef(null);
  // 말풍선 DOM
  const bubbleRef = useRef(null);

  // 처음 나타날 때 한 번만: 번호가 내려오며 나타남
  useEffect(() => {
    // 애니메이션 줄이기면 생략
    if (reduceMotion()) return;
    // 8px 위에서 투명하게 시작해 제자리로 (끝 값을 직접 정해서, 개발 모드에서 두 번 실행돼도 흐리게 멈추지 않음)
    const tw = gsap.fromTo(numRef.current, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: EASE.pop });
    // 사라지거나 다시 실행될 때 이전 움직임 정리 (끝 상태로)
    return () => tw.progress(1).kill();
  // 처음 한 번만
  }, []);

  // 마지막 핀이 될 때마다: 말풍선이 옆에서 살짝 나타남
  useEffect(() => {
    // 말풍선이 없거나 애니메이션 줄이기면 생략
    if (!last || reduceMotion()) return;
    // 6px 왼쪽에서 투명하게 시작해 제자리로 (끝 값을 직접 정해서, 두 번 실행돼도 안 보이게 멈추지 않음)
    const tw = gsap.fromTo(bubbleRef.current, { x: -6, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, delay: 0.1, ease: EASE.pop });
    // 사라지거나 다시 실행될 때 이전 움직임 정리 (끝 상태로)
    return () => tw.progress(1).kill();
  // 마지막 여부가 바뀔 때
  }, [last]);

  // 화면에 그릴 내용 반환
  return (
    // 핀 하나 (섹션 기준 % 위치)
    <div className="contact__pin" style={{ left: `${pin.x}%`, top: `${pin.y}%` }} data-block>
      {/* 번호 동그라미 */}
      <span ref={numRef} className="contact__pin-num">{num}</span>
      {/* 마지막 핀에만 말풍선 (전화 / 메일 / 깃허브 중 랜덤, 누르면 그 동작) */}
      {last && <a ref={bubbleRef} className="contact__bubble" href={action.href} {...(action.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{action.text}</a>}
    {/* 핀 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}

// 디자이너 연락처 (피그마 Contact_designer 108:7477)
// 빈 곳을 클릭하면 번호 핀이 꽂히고, 마지막 핀에 전화 / 메시지 / 깃허브 중 하나가 랜덤으로 뜸
// 섹션 안에서는 마우스 커서가 피그마 멀티플레이어 커서(화살표 + 이름 태그)로 바뀜
// onCopy: 글자를 클립보드에 복사하는 함수 (pages/Contact.jsx / 맨 위로 버튼은 components/TopButton.jsx로 옮김)
export default function ContactDesigner({ onCopy }) {
  // 꽂힌 핀 목록 [{ id, x, y }] (x, y는 섹션 기준 % 위치)
  const [pins, setPins] = useState([]);
  // 방금 복사한 줄 번호 (없으면 -1, 버튼 글자가 Copied로 바뀜)
  const [copied, setCopied] = useState(-1);
  // 핀 고유 번호를 만들기 위한 숫자
  const nextId = useRef(0);
  // Copied 표시를 되돌리는 타이머
  const copyTimer = useRef(0);

  // 섹션을 클릭했을 때: 빈 곳이면 그 자리에 핀 꽂기
  const handleClick = (e) => {
    // 카드·버튼·링크·제목 위를 누른 거면 무시 (빈 곳만)
    if (e.target.closest('[data-block], button, a')) return;
    // 섹션의 화면상 위치·크기
    const box = e.currentTarget.getBoundingClientRect();
    // 클릭 위치를 섹션 기준 %로 (화면 크기가 바뀌어도 같은 자리)
    const pin = { id: nextId.current++, x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100, action: 0 };
    // 핀 추가 (최대 10개만 남김)
    setPins((list) => {
      // 바로 전 핀의 말풍선 종류 (없으면 -1)
      const prev = list.length ? list[list.length - 1].action : -1;
      // 바로 전과 다른 종류 중 랜덤 (같은 말풍선이 연달아 나오지 않게)
      const choices = ACTIONS.map((_, i) => i).filter((i) => i !== prev);
      // 랜덤으로 하나 고름
      pin.action = choices[Math.floor(Math.random() * choices.length)];
      // 새 목록
      return [...list, pin].slice(-MAX_PINS);
    // 추가 끝
    });
  // 함수 끝
  };

  // 섹션 DOM (커서 위치 계산 기준)
  const sectionRef = useRef(null);
  // 피그마 커서 DOM (마우스를 따라다님)
  const cursorRef = useRef(null);

  // 섹션에서 완전히 나가면 꽂은 핀·복사 표시를 지워서, 다시 들어오면 처음 상태부터 시작
  useReplay(sectionRef, 0.3, null, () => {
    // 핀 모두 지우기
    setPins([]);
    // 복사 표시 끄기
    setCopied(-1);
  // 훅 끝
  });

  // 피그마 커서: 섹션 안에서 마우스를 그대로 따라다님 (마우스가 있는 기기에서만)
  useEffect(() => {
    // 섹션 DOM
    const sec = sectionRef.current;
    // 커서 DOM
    const cur = cursorRef.current;
    // 마우스로 가리키는 기기가 아니면(터치) 기본 동작 그대로
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    // 마우스가 움직일 때: 섹션 기준 위치로 커서 이동
    const move = (e) => {
      // 섹션의 화면상 위치
      const box = sec.getBoundingClientRect();
      // 화살표 끝이 마우스 위치에 오게 이동
      cur.style.transform = `translate(${e.clientX - box.left}px, ${e.clientY - box.top}px)`;
      // 보이기
      cur.classList.add('is-on');
    // 함수 끝
    };
    // 마우스가 섹션 밖으로 나가면 숨김
    const leave = () => cur.classList.remove('is-on');
    // 움직임 연결
    sec.addEventListener('pointermove', move);
    // 나감 연결
    sec.addEventListener('pointerleave', leave);
    // 사라질 때 연결 해제
    return () => { sec.removeEventListener('pointermove', move); sec.removeEventListener('pointerleave', leave); };
  // 처음 한 번만
  }, []);

  // Copy 버튼을 눌렀을 때
  const copy = (i, e) => {
    // 버튼이 꾹 눌렸다 튕기는 효과
    squish(e.currentTarget);
    // 글자 복사
    onCopy(ROWS[i].value);
    // 이 줄 버튼을 Copied로
    setCopied(i);
    // 이전 타이머 취소
    clearTimeout(copyTimer.current);
    // 1.3초 뒤 Copy로 되돌림 (와이어프레임)
    copyTimer.current = setTimeout(() => setCopied(-1), 1300);
  // 함수 끝
  };

  // 화면에 그릴 내용 반환
  return (
    // 섹션 전체 (빈 곳 클릭 → 핀)
    <section ref={sectionRef} className="contact contact--designer" onClick={handleClick}>
      {/* 배경 모눈 그리드 (히어로와 같은 칸, 원점이 오른쪽 아래) */}
      <div className="contact__grid" aria-hidden="true" />
      {/* 오른쪽 눈금자 */}
      <div className="contact__ruler-right" aria-hidden="true" />
      {/* 아래쪽 눈금자 */}
      <div className="contact__ruler-bottom" aria-hidden="true" />
      {/* 오른쪽 세로 기준선 */}
      <div className="contact__axis-y" aria-hidden="true" />
      {/* 아래 가로 기준선 */}
      <div className="contact__axis-x" aria-hidden="true" />

      {/* 왼쪽 위 좌표 라벨은 화면에 고정된 components/Nav.jsx의 nav-coord가 보여줌 */}

      {/* 큰 제목 두 줄 */}
      <h2 className="contact__title" data-block>
        {/* 윗줄 */}
        <span className="contact__title-1">CONTACT</span>
        {/* 아랫줄 (오른쪽으로 들여씀) */}
        <span className="contact__title-2">WITH ME</span>
      {/* 제목 끝 */}
      </h2>

      {/* 연락처 카드 (피그마 Inspect 패널 모양) */}
      <div className="contact__card" data-block>
        {/* 카드 머리줄 */}
        <div className="contact__card-head">
          {/* 왼쪽 제목 */}
          <span>Contact</span>
          {/* 오른쪽 흐린 Inspect */}
          <span className="contact__inspect">Inspect</span>
        {/* 머리줄 끝 */}
        </div>
        {/* 줄마다 */}
        {ROWS.map((row, i) => (
          // 연락처 한 줄
          <div key={row.label} className="contact__row">
            {/* 항목 이름 (흐림) */}
            <span className="contact__label">{row.label}</span>
            {/* 값 */}
            <span className="contact__value">{row.value}</span>
            {/* 복사 버튼 (누르면 1.3초 동안 Copied) */}
            <button type="button" className={`contact__copy${copied === i ? ' is-copied' : ''}`} onClick={(e) => copy(i, e)}>
              {/* 버튼 글자 */}
              {copied === i ? 'Copied' : 'Copy'}
            {/* 버튼 끝 */}
            </button>
          {/* 줄 끝 */}
          </div>
        // 반복 끝
        ))}
      {/* 카드 끝 */}
      </div>


      {/* 꽂힌 핀들 (번호는 순서대로, 마지막 핀에만 말풍선) */}
      {pins.map((pin, i) => <Pin key={pin.id} pin={pin} num={i + 1} last={i === pins.length - 1} />)}

      {/* 왼쪽 아래 안내 문구 */}
      <p className="contact__hint" data-block>빈 곳을 클릭하면 코멘트를 남기실 수 있습니다.</p>

      {/* 피그마 멀티플레이어 커서 (진짜 마우스 커서 대신 보임, 모든 것 위) */}
      <div ref={cursorRef} className="contact__cursor" aria-hidden="true">
        {/* 화살표 (흰 테두리 + 포인트 색) */}
        <svg className="contact__cursor-arrow" viewBox="0 0 24 24" width="24" height="24">
          {/* 화살표 모양: 왼쪽 위 끝이 가리키는 점 */}
          <path d="M3.2 2.6 L20.4 9.6 Q21.4 10 20.4 10.4 L13.2 12.9 L10.6 20.4 Q10.2 21.4 9.8 20.4 Z" />
        {/* 화살표 끝 */}
        </svg>
        {/* 이름 태그 */}
        <span className="contact__cursor-tag">{CURSOR_NAME}</span>
      {/* 커서 끝 */}
      </div>
    {/* 섹션 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
