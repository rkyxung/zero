// 히어로 스타일 불러오기
import '../../../styles/hero.scss';

// 개발자 히어로 컴포넌트 (피그마 프레임: Hero_developer 108:6647)
// cursor: 커서 좌표 { x, y } (pages/Hero.jsx에서 넘겨줌)
export default function HeroDeveloper({ cursor = { x: 0, y: 0 } }) {
  // 화면에 그릴 내용 반환
  return (
    // 히어로 전체 영역 (배경 점 그리드는 hero.scss에서 그림)
    <section className="hero hero--developer">
      {/* 왼쪽 위 좌표 라벨 (히어로 안에 들어 있어서 모드 전환 원에 같이 덮임 / 다른 섹션에서는 Nav.jsx의 고정 라벨이 보여줌) */}
      <span className="nav-coord nav-coord--developer hero__coord" aria-hidden="true">{'(0, 0)'}</span>

      {/* 왼쪽 위 커서 좌표 텍스트 (마우스를 움직이면 숫자가 실시간으로 바뀜) */}
      <p className="hero__cursor">{`cursor = { x: ${cursor.x}, y: ${cursor.y} }`}</p>

      {/* 왼쪽 위 //ZERO 로고 (디자이너의 (@ZERO)와 같은 자리) */}
      <p className="hero__code-logo">{'//ZERO'}</p>

      {/* 왼쪽 아래 메인 타이틀 */}
      <h1 className="hero__title">
        {/* 윗줄: 직업 */}
        <span className="hero__role">DEVELOPER</span>
        {/* 아랫줄: 이름 */}
        <span className="hero__name">
          {/* 이름 글자 */}
          GAYOUNG
          {/* 이름 뒤 동그라미 마침표 */}
          <span className="hero__dot" aria-hidden="true" />
        {/* 이름 끝 */}
        </span>
      {/* 타이틀 끝 */}
      </h1>

      {/* 오른쪽 아래 클릭 안내 문구 (피그마의 swith 오타는 와이어프레임대로 switch로 고침) */}
      <p className="hero__code-hint">onClick() → switch()</p>
    {/* 히어로 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
