// React 기능 불러오기: useRef(DOM 참조), useState(나타났는지 기억)
import { useRef, useState } from 'react';
// 섹션에 다시 들어올 때마다 다시 실행하게 해주는 훅
import { useReplay } from '../../lib/useReplay.js';

// 파란 블록(포인트 컬러)이 줄마다 덮였다가 걷히며 글자가 드러나는 글 (참고: tucciostudio.com)
// 문단이 화면에 40% 보이면 위 줄부터 차례로 시작
// lines: 줄마다 나눈 문장 배열 / className: 문단 스타일 클래스
export default function BlockRevealText({ lines, className }) {
  // 문단 DOM (화면에 보이는지 감시용)
  const ref = useRef(null);
  // 애니메이션이 시작됐는지 (애니메이션 줄이기면 처음부터 다 보임)
  const [shown, setShown] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // 문단이 화면에 40% 보일 때마다 다시 시작, 완전히 나가면 처음 상태로 (CSS 애니메이션이 다시 돎)
  useReplay(ref, 0.4, () => setShown(true), () => {
    // 애니메이션 줄이기면 계속 보이게 둠
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // 다시 숨김
    setShown(false);
  // 훅 끝
  });

  // 화면에 그릴 내용 반환
  return (
    // 문단 (시작하면 is-in 클래스)
    <p ref={ref} className={`${className} reveal${shown ? ' is-in' : ''}`}>
      {/* 줄마다 */}
      {lines.map((line, i) => (
        // 줄 하나 (줄 순서 --i로 시작 시간을 늦춤)
        <span key={i} className="reveal__line" style={{ '--i': i }}>
          {/* 글자 폭만큼만 덮는 안쪽 상자 (파란 블록은 scss의 ::after) */}
          <span className="reveal__inner">{line}</span>
        {/* 줄 끝 */}
        </span>
      // 반복 끝
      ))}
    {/* 문단 끝 */}
    </p>
  // 반환 끝
  );
// 컴포넌트 끝
}
