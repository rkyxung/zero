// 괄호 텍스트 분리 컴포넌트: "(0, 1)" → "(" / "0, 1" / ")" 를 각각 따로 감싼 span 3개
// 괄호와 안쪽 글자를 따로 꾸미거나 움직일 수 있게 (디자이너 괄호 텍스트 공통)
// children: 괄호 안 글자 / cls: 앞에 붙일 클래스 이름 (예: 'nav-coord' → nav-coord__paren, nav-coord__paren-text)
export default function Paren({ children, cls }) {
  // 괄호 클래스 (공통 paren + 위치별 이름)
  const paren = `paren${cls ? ` ${cls}__paren` : ''}`;
  // 안쪽 글자 클래스 (공통 paren-text + 위치별 이름)
  const text = `paren-text${cls ? ` ${cls}__paren-text` : ''}`;
  // 화면에 그릴 내용 반환
  return (
    // 감싸는 태그 없이 span 3개만
    <>
      {/* 여는 괄호 */}
      <span className={`${paren} paren--open`}>(</span>
      {/* 괄호 안 글자 */}
      <span className={text}>{children}</span>
      {/* 닫는 괄호 */}
      <span className={`${paren} paren--close`}>)</span>
    {/* span 3개 끝 */}
    </>
  // 반환 끝
  );
// 컴포넌트 끝
}
