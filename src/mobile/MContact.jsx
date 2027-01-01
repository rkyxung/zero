// React 기능 불러오기: useEffect(타이머 정리), useRef(요소·값 기억), useState(상태 기억)
import { useEffect, useRef, useState } from 'react';
// 화면에 들어올 때마다 다시 재생하는 훅 (데스크톱과 같은 부품)
import { useReplay } from '../lib/useReplay.js';
// 디자이너 연락처 데이터 (카드 줄 · 핀 말풍선 종류 · 핀 최대 개수)
import { ROWS as CARD_ROWS, ACTIONS as PIN_ACTIONS, MAX_PINS } from '../components/Contact/Contact_designer.jsx';
// 개발자 연락처 데이터 (코드 줄 · 중단점 말풍선 종류)
import { LINES, ACTIONS as BP_ACTIONS } from '../components/Contact/Contact_developer.jsx';

// 두 자리 줄 번호 (0 → "01")
const num = (i) => String(i + 1).padStart(2, '0');
// 모바일 안내 줄 글자 (클릭 → 탭)
const MOBILE_NOTE = '// 줄 번호를 탭하면 메시지를 남기실 수 있습니다.';
// 모바일용 코드 줄: 안내 줄은 탭으로, 복사는 phone·email·github 세 줄만, github는 화면이 좁아 주소를 다음 번호 줄로 내림
const M_LINES = LINES.flatMap((l) => {
  // 안내 줄: 클릭 → 탭
  if (l.note) return [{ ...l, parts: [['cm', MOBILE_NOTE]] }];
  // github 줄: 'github: ' 줄 + 주소 줄 (주소 줄에 복사 버튼)
  if (l.act === 'github') return [{ indent: true, act: l.act, parts: l.parts.slice(0, 2) }, { indent: true, act: l.act, copy: l.copy, parts: l.parts.slice(2) }];
  // const contact = { 줄: 전체 복사 버튼 없앰 (복사는 세 개만)
  if (l.copy && !l.act) { const { copy, ...rest } = l; return [rest]; }
  // 나머지 그대로
  return [l];
// 줄 끝
});
// 줄마다 글자 수
const LENGTHS = M_LINES.map((l) => l.parts.reduce((s, [, t]) => s + t.length, 0));
// 전체 글자 수
const TOTAL = LENGTHS.reduce((a, b) => a + b, 0);
// 한 글자가 찍히는 간격 (ms)
const TYPE_MS = 30;
// 중단점 말풍선 종류 이름들
const BP_KEYS = Object.keys(BP_ACTIONS);
// 애니메이션 줄이기 켰는지
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 디자이너 연락처: 흰 카드 + 빈 곳을 탭하면 코멘트 핀
function Designer({ onCopy }) {
  // 꽂힌 핀 목록 ({ x, y, n, act })
  const [pins, setPins] = useState([]);

  // 섹션을 탭했을 때: 빈 곳이면 핀 추가
  const onTap = (e) => {
    // 카드·버튼·링크 위면 무시
    if (e.target.closest('[data-block], button, a')) return;
    // 섹션 위치
    const b = e.currentTarget.getBoundingClientRect();
    // 섹션 기준 좌표
    const x = Math.round(e.clientX - b.left);
    // 섹션 기준 좌표
    const y = Math.round(e.clientY - b.top);
    // 핀 추가 (번호는 마지막 + 1, 말풍선 종류는 랜덤, 최대 개수 넘으면 오래된 것부터 지움)
    setPins((list) => [...list, { x, y, n: (list.length ? list[list.length - 1].n : 0) + 1, act: PIN_ACTIONS[Math.floor(Math.random() * PIN_ACTIONS.length)] }].slice(-MAX_PINS));
  // 함수 끝
  };

  // 화면에 그릴 내용
  return (
    // 탭 영역 (섹션 전체)
    <div className="m-ct__area" onClick={onTap} role="presentation">
      {/* 격자 배경 */}
      <div className="m-grid m-grid--ct" aria-hidden="true" />
      {/* 오른쪽 줄자 */}
      <div className="m-ruler m-ruler--r" aria-hidden="true" />
      {/* 아래 줄자 */}
      <div className="m-ruler m-ruler--b" aria-hidden="true" />
      {/* 제목 */}
      <h2 className="m-ct__title">CONTACT<span>WITH ME</span></h2>
      {/* 연락처 카드 (피그마 Inspect 패널) */}
      <div className="m-ct__card" data-block="1">
        {/* 카드 윗줄 */}
        <div className="m-ct__head"><span>Contact</span><span>Inspect</span></div>
        {/* 줄마다 */}
        {CARD_ROWS.map((r) => (
          // 한 줄
          <div key={r.label} className="m-ct__row">
            {/* 글자 묶음 */}
            <div className="m-ct__txt">
              {/* 이름 */}
              <p className="m-ct__k">{r.label}</p>
              {/* 값 */}
              <p className="m-ct__v">{r.value}</p>
            {/* 글자 묶음 끝 */}
            </div>
            {/* 복사 버튼 */}
            <button type="button" className="m-ct__copy" onClick={() => onCopy(r.value)}>Copy</button>
          {/* 한 줄 끝 */}
          </div>
        ))}
      {/* 카드 끝 */}
      </div>
      {/* 안내 */}
      <p className="m-ct__hint">빈 곳을 탭하면 코멘트를 남기실 수 있습니다.</p>
      {/* 핀마다 */}
      {pins.map((p, k) => (
        // 핀 자리
        <div key={p.n} className="m-pin" style={{ left: p.x, top: p.y }}>
          {/* 말풍선 모양 번호 */}
          <span className="m-pin__n">{p.n}</span>
          {/* 마지막 핀만 행동 말풍선 (오른쪽 끝이면 왼쪽으로) */}
          {k === pins.length - 1 && <a data-block="1" className={`m-pin__bubble${p.x > window.innerWidth * 0.56 ? ' is-left' : ''}`} href={p.act.href} {...(p.act.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{p.act.text}</a>}
        {/* 핀 끝 */}
        </div>
      ))}
    {/* 탭 영역 끝 */}
    </div>
  );
// 디자이너 끝
}

// 개발자 연락처: 타자 치듯 찍히는 코드 + 줄 번호 중단점
function Developer({ onCopy }) {
  // 영역 요소 (화면에 들어오면 타자 시작)
  const ref = useRef(null);
  // 찍힌 글자 수
  const [typed, setTyped] = useState(() => (reduced() ? TOTAL : 0));
  // 켜진 중단점 줄 번호들
  const [bps, setBps] = useState([]);
  // 줄마다 말풍선 종류
  const [acts, setActs] = useState({});
  // 타자 타이머
  const timer = useRef(0);

  // 정리: 타이머 취소
  useEffect(() => () => clearInterval(timer.current), []);

  // 화면에 들어오면 처음부터 타자, 나가면 초기화
  useReplay(ref, 0.3, () => {
    // 애니메이션 줄이기면 그대로
    if (reduced()) return;
    // 전 타이머 취소
    clearInterval(timer.current);
    // 처음부터
    setTyped(0);
    // 한 글자씩
    timer.current = setInterval(() => {
      // 글자 수 + 1 (다 찍으면 멈춤)
      setTyped((n) => { if (n + 1 >= TOTAL) clearInterval(timer.current); return n + 1; });
    // 간격
    }, TYPE_MS);
  // 나갈 때
  }, () => {
    // 타자 멈춤
    clearInterval(timer.current);
    // 글자 지움
    if (!reduced()) setTyped(0);
    // 중단점 지움
    setBps([]);
  // 나갈 때 끝
  });

  // 줄 번호를 탭: 중단점 켜기/끄기
  const toggle = (i) => {
    // 켜는 거면 말풍선 종류 정함 (줄에 정해진 게 없으면 랜덤)
    if (!bps.includes(i)) setActs((m) => ({ ...m, [i]: M_LINES[i].act || BP_KEYS[Math.floor(Math.random() * BP_KEYS.length)] }));
    // 켜기/끄기
    setBps((list) => (list.includes(i) ? list.filter((b) => b !== i) : [...list, i]));
  // 함수 끝
  };

  // 마지막으로 켠 중단점 (말풍선 표시 줄)
  const last = bps.length ? bps[bps.length - 1] : -1;
  // 앞 줄까지 글자 수 (줄마다 얼마나 찍혔는지 계산용)
  let before = 0;

  // 화면에 그릴 내용
  return (
    // 코드 영역
    <div ref={ref} className="m-cd">
      {/* 줄마다 */}
      {M_LINES.map((line, i) => {
        // 이 줄에 찍힌 글자 수
        const shown = Math.max(0, Math.min(LENGTHS[i], typed - before));
        // 다음 줄을 위해 더함
        before += LENGTHS[i];
        // 이 줄이 다 찍혔는지
        const done = shown >= LENGTHS[i];
        // 남은 글자 수 (조각마다 자름)
        let left = shown;
        // 중단점 말풍선 종류
        const act = BP_ACTIONS[acts[i]];
        // 한 줄
        return (
          // 줄 (큰 줄·들여쓰기)
          <div key={i} className={`m-cd__line${line.big ? ' is-big' : ''}${line.indent ? ' is-indent' : ''}`}>
            {/* 줄 번호 버튼 (중단점) */}
            <button type="button" className={`m-cd__num${bps.includes(i) ? ' is-on' : ''}`} aria-label={`${num(i)}번 줄 ${bps.includes(i) ? '중단점 끄기' : '중단점 켜기'}`} onClick={() => toggle(i)}>
              {/* 빨간 점 */}
              {bps.includes(i) && <span className="m-cd__dot" aria-hidden="true" />}
              {/* 번호 */}
              {num(i)}
            {/* 번호 버튼 끝 */}
            </button>
            {/* 들여쓰기 안내선 */}
            {line.indent && <span className="m-cd__guide" aria-hidden="true" />}
            {/* 코드 글자 */}
            <div className="m-cd__code">
              {/* 조각마다 (찍힌 만큼만) */}
              {line.parts.map(([c, t], k) => {
                // 이 조각에 보일 글자
                const part = t.slice(0, Math.max(0, left));
                // 남은 글자 줄임
                left -= t.length;
                // 색 조각
                return part ? <span key={k} className={`m-c--${c}`}>{part}</span> : null;
              // 반복 끝
              })}
              {/* 지금 찍히는 줄이면 커서 */}
              {shown > 0 && !done && <span className="m-cd__caret" aria-hidden="true" />}
            {/* 코드 글자 끝 */}
            </div>
            {/* 복사 버튼 (다 찍힌 뒤) */}
            {line.copy && done && <button type="button" className="m-cd__copy" onClick={() => onCopy(line.copy)}>copy</button>}
            {/* 마지막 중단점 말풍선 */}
            {last === i && act && <a className="m-cd__bubble" href={act.href} {...(act.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{act.text} →</a>}
          {/* 줄 끝 */}
          </div>
        );
      // 반복 끝
      })}
    {/* 코드 영역 끝 */}
    </div>
  );
// 개발자 끝
}

// 모바일 연락처 섹션 (3)
export default function MContact({ mode, onCopy }) {
  // 화면에 그릴 내용
  return (
    // 섹션
    <section id="m-contact" data-sec="3" aria-label="연락처" className={`m-sec m-ct m-ct--${mode}`}>
      {/* 모드별 내용 */}
      {mode === 'developer' ? <Developer onCopy={onCopy} /> : <Designer onCopy={onCopy} />}
    {/* 섹션 끝 */}
    </section>
  );
// 컴포넌트 끝
}
