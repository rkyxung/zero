// 푸터 스타일 불러오기
import '../../styles/footer.scss';
// 섹션 메뉴 목록 (좌표·이름·이동할 섹션 id를 메뉴와 같이 씀)
import { NAV_ITEMS } from './Nav.jsx';
// 스크롤 스냅과 같은 속도로 섹션까지 이동하는 함수
import { scrollToEl } from '../lib/sectionSnap.js';
// 누르면 꾹 눌렸다 튕기는 효과
import { squish } from '../lib/motion.js';
// 괄호와 안쪽 글자를 따로 감싸는 컴포넌트 ("(" / "0, 1" / ")")
import Paren from './Paren.jsx';

// 페이지 맨 아래 푸터 (피그마 footer_designer 121:8545 / footer_developer 124:8754, 1920 × 120)
// mode: 'designer'(밝은 배경·SUIT) 또는 'developer'(어두운 배경·JetBrains Mono)
export default function Footer({ mode = 'designer' }) {
  // 개발자 모드인지
  const dev = mode === 'developer';

  // 메뉴 항목을 눌렀을 때: 해당 섹션으로 부드럽게 이동
  const goTo = (e, item) => {
    // 링크 기본 동작(주소창 # 변경) 막기
    e.preventDefault();
    // 누른 항목이 살짝 눌렸다 돌아오는 효과
    squish(e.currentTarget);
    // 섹션까지 스크롤 스냅과 같은 속도로 이동
    scrollToEl(document.getElementById(item.id));
  // 함수 끝
  };

  // 화면에 그릴 내용 반환
  return (
    // 푸터 전체 (모드에 따라 색·폰트가 바뀜)
    <footer className={`footer footer--${mode}`}>
      {/* 왼쪽 위 로고 */}
      <p className="footer__logo">ZERO</p>
      {/* 로고 아래 부제 (디자이너: 2026 PORTFOLIO / 개발자: portfolio.v2026) */}
      <p className="footer__sub">{dev ? 'portfolio.v2026' : '2026 PORTFOLIO'}</p>

      {/* 오른쪽 섹션 메뉴 (240px 칸 4개) */}
      <nav className="footer__nav" aria-label="푸터 섹션 메뉴">
        {/* 항목마다 */}
        {NAV_ITEMS.map((item) => (
          // 항목 하나 (누르면 그 섹션으로)
          <a key={item.id} className="footer__item" href={`#${item.id}`} onClick={(e) => goTo(e, item)}>
            {/* 좌표 + 이름 (디자이너: y축 (0, 1), 괄호와 좌표 따로 / 개발자: x축 (1, 0)) */}
            {dev ? `(${item.devCoord})` : <Paren cls="footer">{item.coord}</Paren>} {item.label}
          {/* 항목 끝 */}
          </a>
        // 반복 끝
        ))}
      {/* 메뉴 끝 */}
      </nav>

      {/* 디자이너만: 오른쪽 끝 굵은 세로선 (피그마 x 1881, 3px) */}
      {!dev && <span className="footer__edge" aria-hidden="true" />}

      {/* 아래 가운데 저작권 (개발자는 주석처럼 초록 글씨) */}
      <p className="footer__copy">{dev ? '// © ZERO. KIM GAYOUNG' : '© ZERO. KIM GAYOUNG'}</p>
    {/* 푸터 끝 */}
    </footer>
  // 반환 끝
  );
// 컴포넌트 끝
}
