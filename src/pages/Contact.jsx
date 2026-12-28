// 연락처 스타일 불러오기
import '../../styles/contact.scss';
// 디자이너 연락처 (빈 곳 클릭 → 핀)
import ContactDesigner from '../components/Contact/Contact_designer.jsx';
// 개발자 연락처 (코드 에디터)
import ContactDeveloper from '../components/Contact/Contact_developer.jsx';

// 글자를 클립보드에 복사하는 함수 (권한이 없으면 조용히 넘어감)
const copyText = (text) => navigator.clipboard?.writeText(text).catch(() => {});

// 연락처 섹션 (0, 3)
// mode: 'designer' 또는 'developer' (App.jsx의 페이지 전체 모드)
export default function Contact({ mode = 'designer' }) {
  // 화면에 그릴 내용 반환
  return (
    // 메뉴 CONTACT 이동 위치 (모드가 바뀌어도 그대로 남는 바깥 상자, 스크롤 위치 감시용)
    <div id="contact">
      {/* 모드에 맞는 연락처 화면 (모드가 바뀌면 새로 만들어서 핀·타자 상태가 처음부터) */}
      {mode === 'developer'
        // 개발자 화면
        ? <ContactDeveloper onCopy={copyText} />
        // 디자이너 화면
        : <ContactDesigner onCopy={copyText} />}
    {/* 바깥 상자 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}
