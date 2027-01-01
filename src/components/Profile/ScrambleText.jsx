// React 기능 불러오기: useEffect(사라질 때 타이머 정리), useRef(DOM·타이머 참조), useState(드러난 글자 수 기억)
import { useEffect, useRef, useState } from 'react';
// 섹션에 다시 들어올 때마다 다시 실행하게 해주는 훅
import { useReplay } from '../../lib/useReplay.js';

// 커서 앞에 잠깐 보이는 무작위 글자들 (와이어프레임과 같은 글자 모음)
const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*/<>';
// 한 번에 드러나는 글자 수 (24ms마다 3글자, 와이어프레임 2글자보다 1.5배 빠르게)
const STEP = 4;
// 글자가 드러나는 간격 (ms)
const SPEED = 30;
// 커서 앞 무작위 글자 최대 개수
const NOISE = 6;

// 무작위 글자 하나를 고르는 함수
const randomChar = () => POOL[Math.floor(Math.random() * POOL.length)];

// 영어 문단이 화면에 40% 보이면 줄마다 오른쪽 끝에서 시작해 왼쪽으로 늘어나며 드러나는 글 (참고: tucciostudio.com)
// 아직 안 드러난 글자는 투명하게 자리만 차지해서, 글자가 드러나도 줄 위치가 흔들리지 않음
// lines: 줄마다 나눈 문장 배열 / className: 문단 스타일 클래스 / ltr: true면 왼쪽에서 오른쪽으로, 위 줄부터 아래로 드러남 (모바일)
export default function ScrambleText({ lines, className, ltr = false }) {
  // 문단 DOM (화면에 보이는지 감시용)
  const ref = useRef(null);
  // 지금까지 드러난 글자 수 (처음에는 0, 애니메이션 줄이기면 처음부터 전부)
  const [shown, setShown] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? Infinity : 0));
  // 전체 글자 수 (모든 줄 합)
  const total = lines.reduce((sum, line) => sum + line.length, 0);

  // 타자 타이머 번호
  const timer = useRef(0);
  // 사라질 때 타이머 정리
  useEffect(() => () => clearInterval(timer.current), []);

  // 문단이 화면에 40% 보일 때마다 처음부터 다시 드러남, 완전히 나가면 다시 숨김
  useReplay(ref, 0.4, () => {
    // 애니메이션 줄이기면 그대로 다 보임
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // 혹시 돌던 타이머 정지
    clearInterval(timer.current);
    // 처음부터
    setShown(0);
    // 24ms마다 2글자씩 드러내기
    timer.current = setInterval(() => {
      // 글자 수 늘리기
      setShown((n) => {
        // 2글자 더
        const next = n + STEP;
        // 끝까지 드러났으면 타이머 정지
        if (next >= total) clearInterval(timer.current);
        // 새 글자 수
        return next;
      // 갱신 끝
      });
    // 간격
    }, SPEED);
  // 완전히 나갔을 때
  }, () => {
    // 애니메이션 줄이기면 그대로 둠
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // 타이머 정지
    clearInterval(timer.current);
    // 다시 숨김 (다음에 들어오면 처음부터)
    setShown(0);
  // 훅 끝
  });

  // 줄마다 앞에서 몇 글자째인지 계산하며 그리기 위한 누적 글자 수
  let offset = 0;

  // 화면에 그릴 내용 반환
  return (
    // 문단 (스크린리더에는 전체 문장을 그대로 읽어줌)
    <p ref={ref} className={className} aria-label={lines.join(' ')}>
      {/* 줄마다 */}
      {lines.map((line, i) => {
        // 이 줄이 시작하는 전체 글자 위치
        const start = offset;
        // 다음 줄을 위해 누적
        offset += line.length;
        // 이 줄에서 드러난 글자 수 (0 ~ 줄 길이)
        const done = Math.max(0, Math.min(line.length, shown - start));
        // 이 줄에서 무작위 글자로 보일 개수 (드러난 글자 바로 왼쪽, 최대 6개, 타자가 이 줄에 있을 때만)
        const noise = done < line.length && shown > start ? Math.min(NOISE, line.length - done) : 0;
        // 아직 안 드러난 앞부분 길이 (오른쪽부터 드러나니까 왼쪽이 남음)
        const hidden = line.length - done - noise;
        // 줄 하나 반환
        return (
          // 줄 하나 (스크린리더는 위 aria-label로 읽으니 숨김)
          <span key={i} className="scramble__line" aria-hidden="true">
            {/* 모바일: 왼쪽부터 드러난 글자 */}
            {ltr && line.slice(0, done)}
            {/* 모바일: 드러난 글자 바로 오른쪽의 파란 무작위 글자 */}
            {ltr && noise > 0 && <span className="scramble__noise">{line.slice(done, done + noise).replace(/\S/g, randomChar)}</span>}
            {/* 모바일: 아직 안 드러난 오른쪽 글자 (투명하게 자리만 차지) */}
            {ltr && <span className="scramble__rest">{line.slice(done + noise)}</span>}
            {/* 아직 안 드러난 왼쪽 글자 (투명하게 자리만 차지) */}
            {!ltr && <span className="scramble__rest">{line.slice(0, hidden)}</span>}
            {/* 드러난 글자 바로 왼쪽의 파란 무작위 글자 (공백은 공백 그대로) */}
            {!ltr && noise > 0 && <span className="scramble__noise">{line.slice(hidden, hidden + noise).replace(/\S/g, randomChar)}</span>}
            {/* 오른쪽 끝부터 드러난 글자 */}
            {!ltr && line.slice(line.length - done)}
          {/* 줄 끝 */}
          </span>
        // 반환 끝
        );
      // 반복 끝
      })}
    {/* 문단 끝 */}
    </p>
  // 반환 끝
  );
// 컴포넌트 끝
}
