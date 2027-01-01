// React 기능 불러오기: useEffect(보이면 타자 시작), useRef(DOM·타이머 기억), useState(타자·중단점·복사 상태 기억)
import { useEffect, useRef, useState } from 'react';
// GSAP 애니메이션 라이브러리 (중단점·말풍선·버튼의 부드러운 움직임)
import { gsap } from 'gsap';
// 공통 움직임 도구 (애니메이션 줄이기 확인, 곡선, 눌림 효과, 자석 효과)
import { EASE, reduceMotion, squish } from '../../lib/motion.js';
// 섹션에 다시 들어올 때마다 다시 실행하게 해주는 훅
import { useReplay } from '../../lib/useReplay.js';

// 이메일 주소 (중단점 말풍선 링크에도 사용)
const MAIL = 'kimgy071928@gmail.com';
// 전화번호
const PHONE = '010-6202-5991';
// 깃허브 주소
const GITHUB = 'https://github.com/rkyxung';
// 중단점 말풍선이 하는 일 3가지 (href: 링크 / text: 말풍선 글자 / external: 새 탭으로 열기)
export const ACTIONS = {
  // 전화 걸기
  tel: { href: `tel:${PHONE}`, text: 'ZERO에게 전화 걸기' },
  // 메일 보내기
  mail: { href: `mailto:${MAIL}`, text: 'ZERO에게 이메일 보내기' },
  // 깃허브 들어가기 (새 탭)
  github: { href: GITHUB, text: 'ZERO의 깃허브 들어가기', external: true },
// 목록 끝
};
// 랜덤으로 고를 행동 이름들
const ACTION_KEYS = Object.keys(ACTIONS);
// 한 글자가 찍히는 간격 (와이어프레임 26ms보다 조금 느리게 34ms)
const TYPE_MS = 37;

// 코드 줄 목록 (피그마 Contact_developer 108:7423)
// parts: [색 이름, 글자] 조각들 / top: 피그마 줄 위치 / big: 40px 큰 줄 / indent: 들여쓰기 / copy: 복사할 글자
export const LINES = [
  // 01: 주석
  { top: 155, parts: [['cm', '// contact with me']] },
  // 02: connect ZERO; (큰 글씨)
  { top: 222, big: true, parts: [['fn', 'connect'], ['tx', ' '], ['z', 'ZERO'], ['tx', ';']] },
  // 03: const contact = {  (copy 누르면 연락처 전체 복사)
  { top: 310, parts: [['kw', 'const'], ['tx', ' '], ['vr', 'contact'], ['tx', ' = '], ['br', '{']], copy: `${PHONE}\n${MAIL}\n${GITHUB}` },
  // 04: phone
  { top: 377, indent: true, parts: [['pr', 'phone'], ['pr', ': '], ['st', `“${PHONE}”`], ['tx', ',']], copy: PHONE, act: 'tel' },
  // 05: email
  { top: 444, indent: true, parts: [['pr', 'email'], ['pr', ': '], ['st', `“${MAIL}”`], ['tx', ',']], copy: MAIL, act: 'mail' },
  // 06: github
  { top: 511, indent: true, parts: [['pr', 'github'], ['pr', ': '], ['st', `“${GITHUB}”`]], copy: GITHUB, act: 'github' },
  // 07: 닫는 괄호
  { top: 578, parts: [['br', '}']] },
  // 08: 안내 주석
  { top: 645, note: true, parts: [['cm', '// 줄 번호를 클릭하면 메시지를 남기실 수 있습니다.']] },
// 줄 끝
];

// 줄마다 글자 수 (타자 진행 계산용)
const LENGTHS = LINES.map((line) => line.parts.reduce((sum, [, text]) => sum + text.length, 0));
// 전체 글자 수
const TOTAL = LENGTHS.reduce((a, b) => a + b, 0);
// 안내선이 그어지기 시작하는 글자 위치 (07줄 닫는 괄호까지 다 찍힌 순간)
const GUIDE_AT = LENGTHS.slice(0, 7).reduce((a, b) => a + b, 0);
// 두 자리 줄 번호 (1 → "01")
const num = (i) => String(i + 1).padStart(2, '0');

// 줄 번호 위 말풍선: 나타날 때 살짝 떠오르며 나타남
// href: 있으면 누를 수 있는 링크 말풍선 / external: 새 탭으로 열기 / children: 말풍선 글자
function Tip({ href, external, children }) {
  // 말풍선 DOM
  const ref = useRef(null);
  // 처음 나타날 때 한 번만
  useEffect(() => {
    // 애니메이션 줄이기면 생략
    if (reduceMotion()) return;
    // 4px 아래에서 투명하게 시작해 제자리로 (끝 값을 직접 정해서, 개발 모드에서 두 번 실행돼도 흐리게 멈추지 않음)
    const tw = gsap.fromTo(ref.current, { y: 4, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: EASE.pop });
    // 사라지거나 다시 실행될 때 이전 움직임 정리 (끝 상태로)
    return () => tw.progress(1).kill();
  // 처음 한 번만
  }, []);
  // 링크면 a, 아니면 span
  return href
    // 링크 말풍선 (전화·메일·깃허브 / 깃허브는 새 탭)
    ? <a ref={ref} className="cdev__tip cdev__tip--link" href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>
    // 안내 말풍선
    : <span ref={ref} className="cdev__tip" aria-hidden="true">{children}</span>;
// 컴포넌트 끝
}

// 개발자 연락처 (코드 에디터 모양)
// 화면에 30% 보이면 코드가 한 글자씩 찍히고, 줄 번호를 누르면 중단점(빨간 점)과 메일 링크가 생김
// onCopy: 글자를 클립보드에 복사하는 함수 (pages/Contact.jsx / 맨 위로 버튼은 components/TopButton.jsx로 옮김)
export default function ContactDeveloper({ onCopy }) {
  // 섹션 DOM (화면에 보이는지 감시용)
  const ref = useRef(null);
  // 지금까지 찍힌 글자 수 (애니메이션 줄이기면 처음부터 전부)
  const [typed, setTyped] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? TOTAL : 0));
  // 마우스를 올린 줄 번호 (없으면 -1)
  const [hover, setHover] = useState(-1);
  // 중단점이 걸린 줄 번호들
  const [bps, setBps] = useState([]);
  // 중단점 줄마다 정해진 행동 { 줄 번호: 'tel' | 'mail' | 'github' }
  const [bpActs, setBpActs] = useState({});
  // 방금 복사한 줄 번호 (없으면 -1)
  const [copied, setCopied] = useState(-1);
  // 복사 표시를 되돌리는 타이머
  const copyTimer = useRef(0);
  // 타자가 다 끝났는지
  const done = typed >= TOTAL;

  // 타자 타이머 번호
  const typeTimer = useRef(0);
  // 사라질 때 타이머 정리
  useEffect(() => () => clearInterval(typeTimer.current), []);

  // 섹션이 화면에 30% 보일 때마다 코드를 처음부터 다시 타자, 완전히 나가면 처음 상태로 (중단점·복사 표시도 초기화)
  useReplay(ref, 0.3, () => {
    // 애니메이션 줄이기면 처음부터 다 보이니까 할 일 없음
    if (reduceMotion()) return;
    // 혹시 돌던 타이머 정지
    clearInterval(typeTimer.current);
    // 처음부터
    setTyped(0);
    // 26ms마다 한 글자씩
    typeTimer.current = setInterval(() => {
      // 글자 수 늘리기
      setTyped((n) => {
        // 끝까지 찍혔으면 타이머 정지
        if (n + 1 >= TOTAL) clearInterval(typeTimer.current);
        // 한 글자 더
        return n + 1;
      // 갱신 끝
      });
    // 간격
    }, TYPE_MS);
  // 완전히 나갔을 때
  }, () => {
    // 타이머 정지
    clearInterval(typeTimer.current);
    // 코드 다시 비우기 (애니메이션 줄이기면 그대로 다 보이게)
    if (!reduceMotion()) setTyped(0);
    // 중단점 모두 끄기
    setBps([]);
    // 중단점 행동 기억 지우기
    setBpActs({});
    // 복사 표시 끄기
    setCopied(-1);
    // 올린 줄 없음
    setHover(-1);
  // 훅 끝
  });

  // 줄 번호를 눌렀을 때: 중단점 켜기/끄기 (마지막에 켠 줄에 메일 링크 말풍선)
  const toggleBp = (i, e) => {
    // 켜는 거면 빨간 점이 살짝 커지며 나타남
    if (!bps.includes(i)) {
      // 전화·이메일·깃허브 줄이면 그 줄의 행동, 아니면 셋 중 랜덤
      const key = LINES[i].act || ACTION_KEYS[Math.floor(Math.random() * ACTION_KEYS.length)];
      // 이 줄의 행동 기억
      setBpActs((m) => ({ ...m, [i]: key }));
    // 분기 끝
    }
    // 켜는 거면 빨간 점이 살짝 커지며 나타남
    if (!bps.includes(i) && !reduceMotion()) gsap.fromTo(e.currentTarget.querySelector('.cdev__dot'), { scale: 0.6 }, { scale: 1, duration: 0.25, ease: EASE.bounce });
    // 목록에 있으면 빼고, 없으면 추가
    setBps((list) => (list.includes(i) ? list.filter((b) => b !== i) : [...list, i]));
  // 함수 끝
  };

  // copy 버튼을 눌렀을 때
  const copy = (i, e) => {
    // 버튼이 꾹 눌렸다 튕기는 효과
    squish(e.currentTarget);
    // 글자 복사
    onCopy(LINES[i].copy);
    // 이 줄 버튼을 복사 완료 표시로
    setCopied(i);
    // 이전 타이머 취소
    clearTimeout(copyTimer.current);
    // 1.3초 뒤 되돌림
    copyTimer.current = setTimeout(() => setCopied(-1), 1300);
  // 함수 끝
  };

  // 말풍선이 붙을 줄 (마지막에 켠 중단점, 없으면 -1)
  const lastBp = bps.length ? bps[bps.length - 1] : -1;
  // 앞 줄까지 찍힌 글자 수를 세며 그리기 위한 누적값
  let before = 0;

  // 화면에 그릴 내용 반환
  return (
    // 섹션 전체
    <section ref={ref} className="contact contact--developer">
      {/* 왼쪽 위 좌표 라벨은 화면에 고정된 components/Nav.jsx의 nav-coord가 보여줌 */}

      {/* 코드 블록 들여쓰기 안내선 (03 ~ 07줄 사이) */}
      <div
        // 스타일 클래스
        className="cdev__guide"
        // 스크린리더에서 제외
        aria-hidden="true"
        // 07줄까지 다 찍히면 위에서 아래로 빠르게 그어짐 (속도는 contact.scss)
        style={{ transform: typed >= GUIDE_AT ? 'scaleY(1)' : 'scaleY(0)' }}
      />

      {/* 코드 줄들 */}
      {LINES.map((line, i) => {
        // 이 줄이 시작하는 전체 글자 위치
        const start = before;
        // 다음 줄을 위해 누적
        before += LENGTHS[i];
        // 이 줄에서 찍을 수 있는 글자 수
        let budget = Math.max(0, typed - start);
        // 타자 커서가 이 줄에 있는지 (찍는 중이거나, 다 끝났으면 마지막 줄)
        const caretHere = done ? i === LINES.length - 1 : typed >= start && typed < start + LENGTHS[i];
        // 이 줄에 중단점이 있는지
        const isBp = bps.includes(i);
        // 줄 하나 반환
        return (
          // 줄 하나 (피그마 위치, 마우스 올림 감지)
          <div
            // 줄 번호
            key={i}
            // 상태 클래스: 큰 줄, 들여쓴 줄, 안내 줄, 올린 줄
            className={`cdev__line${line.big ? ' is-big' : ''}${line.indent ? ' is-indent' : ''}${line.note ? ' is-note' : ''}${hover === i ? ' is-hover' : ''}`}
            // 피그마 줄 위치 (vh)
            style={{ top: `${(line.top / 1080) * 100}vh` }}
            // 마우스가 들어오면 올린 줄로
            onPointerEnter={() => setHover(i)}
            // 마우스가 나가면 해제
            onPointerLeave={() => setHover(-1)}
          // 여는 태그 끝
          >
            {/* 줄 번호 칸 (누르면 중단점) */}
            <button
              // 폼 제출 버튼이 아님
              type="button"
              // 중단점이 있으면 is-on
              className={`cdev__gutter${isBp ? ' is-on' : ''}`}
              // 스크린리더용 설명
              aria-label={`${num(i)}번 줄 중단점 ${isBp ? '끄기' : '켜기'}`}
              // 켜짐 여부
              aria-pressed={isBp}
              // 누르면 켜기/끄기
              onClick={(e) => toggleBp(i, e)}
              // 키보드로 와도 올린 줄로
              onFocus={() => setHover(i)}
            // 여는 태그 끝
            >
              {/* 빨간 중단점 점 (올리면 어두운 빨강, 켜면 밝은 빨강) */}
              <span className="cdev__dot" aria-hidden="true" />
              {/* 줄 번호 */}
              <span className="cdev__num">{num(i)}</span>
            {/* 줄 번호 칸 끝 */}
            </button>

            {/* 코드 글자 (찍힌 만큼만) */}
            <code className="cdev__code">
              {/* 보이지 않는 글자 (글자가 하나도 안 찍혀도 줄 기준선이 미리 잡혀서, 큰 02줄 등이 타자 시작할 때 위아래로 움직이지 않음) */}
              {'\u200B'}
              {/* 조각마다 */}
              {line.parts.map(([color, text], k) => {
                // 이 조각에서 보일 글자
                const part = text.slice(0, budget);
                // 남은 글자 수 줄이기
                budget -= part.length;
                // 보일 글자가 있으면 색 입혀서 그림
                return part && <span key={k} className={`c-${color}`}>{part}</span>;
              // 반복 끝
              })}
              {/* 타자 커서 (노란 막대, 깜빡임) */}
              {caretHere && <span className="cdev__caret" aria-hidden="true" />}
            {/* 코드 끝 */}
            </code>

            {/* 복사할 게 있는 줄: 다 찍힌 뒤 올리면 copy 버튼 */}
            {line.copy && done && (
              // copy 버튼
              <button type="button" className={`cdev__copy${copied === i ? ' is-copied' : ''}`} onClick={(e) => copy(i, e)}>
                {/* 버튼 글자 (누르면 copied) */}
                {copied === i ? 'copied' : 'copy'}
              {/* 버튼 끝 */}
              </button>
            // 조건 끝
            )}

            {/* 마지막에 켠 중단점 줄: 줄에 맞는 행동 말풍선 (전화 / 메일 / 깃허브) */}
            {lastBp === i && bpActs[i] && (
              // 행동 링크 말풍선
              <Tip href={ACTIONS[bpActs[i]].href} external={ACTIONS[bpActs[i]].external}>breakpoint {num(i)} → {ACTIONS[bpActs[i]].text}</Tip>
            // 조건 끝
            )}
            {/* 중단점 없는 줄에 올렸을 때: 안내 말풍선 */}
            {hover === i && !isBp && lastBp !== i && (
              // 안내 말풍선
              <Tip>click to add a breakpoint</Tip>
            // 조건 끝
            )}
          {/* 줄 끝 */}
          </div>
        // 반환 끝
        );
      // 반복 끝
      })}
    {/* 섹션 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
