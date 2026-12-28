// 맨 위로 버튼 스타일 불러오기
import '../../styles/top.scss';
// React 기능 불러오기: useRef(DOM 참조)
import { useRef } from 'react';
// 스크롤 스냅과 같은 속도로 맨 위로 이동하는 함수
import { scrollToY } from '../lib/sectionSnap.js';
// 커서에 살짝 끌려오는 자석 효과
import { useMagnetic } from '../lib/motion.js';
// 괄호와 안쪽 글자를 따로 감싸는 컴포넌트 ("(" / "0, 1" / ")")
import Paren from './Paren.jsx';

// 오른쪽 아래 맨 위로 버튼 (컨택트에서 보이던 자리, 히어로 빼고 모든 섹션에서 화면에 고정)
// mode: 'designer'(Back to (0, 0)) 또는 'developer'(Scroll to (0,0)) / show: 보일지 (히어로면 false)
export default function TopButton({ mode = 'designer', show = false }) {
  // 버튼 DOM (자석 효과)
  const btnRef = useRef(null);
  // 버튼이 커서에 살짝 끌려옴
  useMagnetic(btnRef, 0.1);

  // 개발자 모드인지
  const dev = mode === 'developer';

  // 화면에 그릴 내용 반환
  return (
    // 화면 전체 고정 상자 (히어로가 아니면 is-on, 모드에 따라 폰트·호버 색이 바뀜)
    <div className={`top-fixed top-btn--${mode}${show ? ' is-on' : ''}`}>
      {/* 둥근 맨 위로 버튼 (올리면 글자가 왼쪽으로 펼쳐짐) */}
      <button ref={btnRef} type="button" className="top-btn" onClick={() => scrollToY(0)} aria-label="맨 위 (0, 0)으로 이동" tabIndex={show ? 0 : -1}>
        {/* 펼쳐지는 글자 */}
        <span className="top-btn-label" aria-hidden="true">{dev ? 'Scroll to (0,0)' : <>Back to <Paren cls="top-btn">0, 0</Paren></>}</span>
        {/* 위쪽 화살표 (글자색을 따라 바뀌도록 scss에서 마스크로 그림) */}
        <span className="top-btn-arrow" aria-hidden="true" />
      {/* 버튼 끝 */}
      </button>
    {/* 고정 상자 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}
