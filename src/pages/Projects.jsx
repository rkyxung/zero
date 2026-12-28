// 프로젝트 스타일 불러오기
import '../../styles/projects.scss';
// 디자이너 프로젝트 (MY [띠] PROJECTS → 큰 창으로 피어남)
import ProjectsDesigner from '../components/Projects/Projects_designer.jsx';
// 개발자 프로젝트 (카드 원통이 돌고, 누르면 상세 패널)
import ProjectsDeveloper from '../components/Projects/Projects_developer.jsx';

// 프로젝트 섹션 (0, 2)
// mode: 'designer' 또는 'developer'
export default function Projects({ mode = 'designer' }) {
  // 화면에 그릴 내용 반환
  return (
    // 바깥 상자 (메뉴 PROJECT 이동 위치, 모드가 바뀌어도 그대로 유지되는 id)
    <div id="projects">
      {/* 모드에 맞는 프로젝트 (디자이너: 띠 → 큰 창 / 개발자: 카드 원통) */}
      {mode === 'developer' ? <ProjectsDeveloper /> : <ProjectsDesigner />}
    {/* 바깥 상자 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}
