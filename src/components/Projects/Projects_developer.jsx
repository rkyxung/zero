// React 기능 불러오기: useEffect(회전 루프·키보드), useRef(DOM·회전 값 기억), useState(열린 프로젝트 기억)
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
// GSAP 애니메이션 라이브러리 (상세 패널이 열리고 닫히는 움직임)
import { gsap } from 'gsap';
// GSAP 곡선 만들기 플러그인 (cubic-bezier 값을 그대로 곡선으로 씀)
import { CustomEase } from 'gsap/CustomEase';

// CustomEase 등록
gsap.registerPlugin(CustomEase);
// 열기·가라앉기 곡선 cubic-bezier(.3,.7,.2,1) (빠르게 출발 → 길게 감속)
const EASE_OPEN = CustomEase.create('prSheetOpen', '.3,.7,.2,1');
// 원통 투명도 곡선 = CSS 기본 ease (cubic-bezier(.25,.1,.25,1))
const EASE_FADE = CustomEase.create('prFade', '.25,.1,.25,1');
// 닫기 곡선 cubic-bezier(.5,0,.7,.4) (천천히 출발 → 가속하며 내려감)
const EASE_CLOSE = CustomEase.create('prSheetClose', '.5,0,.7,.4');
// 뒤집기 곡선 cubic-bezier(.55,0,.2,1.12) (천천히 출발 → 부드럽게 가속 → 끝에서 살짝 넘어갔다 돌아옴 = 쫀득)
const EASE_FLIP = CustomEase.create('prFlip', '.55,0,.2,1.12');
// 캐러셀 정렬 곡선 easeOutCubic (t => 1 - (1 - t)^3)
const EASE_ALIGN = (t) => 1 - (1 - t) ** 3;
// 시간(ms) → GSAP 초 (애니메이션 줄이기면 모든 시간·지연을 1ms로)
const ms = (v) => (reduceMotion() ? 0.001 : v / 1000);
// 애니메이션 줄이기 확인 함수
import { reduceMotion } from '../../lib/motion.js';
// 썸네일 주소 (직접 넣은 이미지가 없으면 구글 드라이브 영상 썸네일)
import { thumbOf, projectImg } from '../../lib/drive.js';
// 코드리뷰 불러오기 (src/codeReview/폴더/*.md → 탭 목록)
import { loadReview } from './codeReview.js';
// 코드리뷰 화면 조각 (코드 창 · 설명 글)
import { CodeView, ReviewText } from './ReviewView.jsx';

// 개발자 프로젝트 9개 (순서: PIVOT TIME · The Line · Linker · CODE404 · Spikle · CLIMB ON · LUCY · 도시를 지켜라 · gayoung's space)
// video: 구글 드라이브 영상 (상세를 열면 가운데 창에서 재생) / review: 코드리뷰 폴더 (src/codeReview/폴더이름)
// image: 카드 썸네일 (나중에 넣을 자리, 지금은 null → 회색) / site·github: 링크 (없으면 null)
export const DEV_PROJECTS = [
  // 1. PIVOT TIME (웹)
  {
    // 제목
    title: 'PIVOT TIME',
    // 기간
    period: '2024.12 - 2025.01',
    // 역할
    role: '6인 팀 · 프로그래밍 담당',
    // 한 줄 소개
    summary: '계원예술대학교 디지털미디어디자인과 2025 졸업전시를 위한 인터랙티브 웹사이트',
    // 주요 내용
    details: [
      'main, getFever, curriculum, nav/footer, countDown 페이지 개발 전반 담당', // 담당 범위
      'Main: GSAP ScrollTrigger로 스크롤 진행률에 연동된 3D/2D Pivot 모션을 구현, 3D 전시 아이덴티티를 첫 화면에서 직관적이고 다양한 인터랙션으로 경험하게 전달', // 메인
      'GetFever: 스크롤·마우스 입력을 결합해 반응하는 GSAP 기반 인터랙션 제작, “Fever(열기)”를 체험형 콘텐츠로 구현', // GetFever
      'Curriculum: 학과 2년 로드맵을 인포그래픽 애니메이션으로 구성하고 Intersection Observer로 단계별 노출 처리', // Curriculum
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['React', 'Three.js', 'GSAP', 'Next.js'],
    // 사이트
    site: 'http://www.digital-media.kr/degreeshow/2025',
    // 깃허브
    github: 'https://github.com/PivotTime/Pivot-web',
    // 코드리뷰 폴더
    review: 'PIVOTTIME',
    // 영상 (구글 드라이브 미리보기)
    video: 'https://drive.google.com/file/d/17hhWN7qUuHmA3TpdEq04hyNf1NhNdLyz/preview?usp=sharing&rm=minimal',
    // 썸네일 (나중에)
    image: projectImg('pivot-time.jpg'), // 썸네일 (public/projectImgs/pivot-time.jpg)
  // 1번 끝
  },
  // 2. The Line Goes Where I Go (웹)
  {
    // 제목
    title: 'The Line Goes Where I Go',
    // 기간
    period: '2025.09 - 2025.12',
    // 역할
    role: '1인 프로젝트',
    // 한 줄 소개
    summary: '3D 책을 펼쳐 계원예술대학교에서의 학교 생활을 그림과 글로 소개하는 인터랙티브 웹',
    // 주요 내용
    details: [
      'Three.js로 표지·속지·책등을 직접 구성하고, 스크롤 진행률에 따라 책 세우기 → 펼치기 → 줌인 → 닫기까지 이어지는 3D 모션 구현', // 3D 책
      '페이지마다 SVG 선 드로잉과 글 타이핑을 스크롤에 동기화하고, 페이지 내용을 JSON 데이터로 분리해 관리', // 드로잉·타이핑
      '붓으로 그림을 문지르면 실제 사진이 드러나는 지우기 인터랙션과 페이지 넘김·필기·배경음 사운드 연출', // 지우기·사운드
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['HTML', 'CSS', 'JavaScript', 'Three.js'],
    // 사이트
    site: 'https://rkyxung.github.io/TheLineGoesWhereIGo/',
    // 깃허브
    github: 'https://github.com/rkyxung/TheLineGoesWhereIGo',
    // 코드리뷰 폴더 (src/codeReview/THELINE)
    review: 'THELINE',
    // 영상 (구글 드라이브 미리보기)
    video: 'https://drive.google.com/file/d/1eoPHp0nQteCGlF17j9Vx6HVY_ykQGHN4/preview?usp=sharing&rm=minimal',
    // 썸네일
    image: projectImg('TheLineGoesWhereIGo.png'), // 썸네일 (public/projectImgs/TheLineGoesWhereIGo.png)
  // 2번 끝
  },
  // 3. Linker (웹)
  {
    // 제목
    title: 'Linker',
    // 기간
    period: '2025.09 - 2025.12',
    // 역할
    role: '1인 프로젝트',
    // 한 줄 소개
    summary: '학교 팀플부터 공모전까지, 함께할 팀원을 찾고 모을 수 있는 팀 매칭 커뮤니티 웹',
    // 주요 내용
    details: [
      'Express와 MongoDB로 회원가입·로그인, 캠퍼스/공모전 팀원 모집·팀 구하기, 커뮤니티 게시판의 작성·조회·수정·삭제 전체 구현', // CRUD
      '세션 기반 인증과 bcrypt 비밀번호 해싱으로 로그인 상태를 관리하고, 로그인하지 않은 사용자의 접근 차단', // 인증
      '스크랩·좋아요·폴더 저장과 스크랩 수 기반 인기글을 구성해, 관심 있는 모집글을 모아 보는 흐름 설계', // 스크랩·폴더
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'EJS', 'CSS'],
    // 사이트
    site: 'https://linker-dcuj.onrender.com/',
    // 깃허브
    github: 'https://github.com/rkyxung/linker',
    // 코드리뷰 폴더 (src/codeReview/LINKER)
    review: 'LINKER',
    // 영상 (구글 드라이브 미리보기)
    video: 'https://drive.google.com/file/d/17uXL4TjEtHjfsaMqVaTYJOyf-GMfv0GS/preview?usp=sharing&rm=minimal',
    // 썸네일
    image: projectImg('Linker.png'), // 썸네일 (public/projectImgs/Linker.png)
  // 3번 끝
  },
  // 4. CODE404 (웹)
  {
    // 제목
    title: 'CODE404: System.themepark',
    // 기간
    period: '2025.03 - 2025.06',
    // 역할
    role: '1인 프로젝트',
    // 한 줄 소개
    summary: '디지털 중독을 주제로, 가상 테마파크 시스템의 오류를 제한 시간 내 복구하며 탈출하는 1인칭 웹 방탈출 게임',
    // 주요 내용
    details: [
      '10분 제한 시간, 오답 패널티가 포함된 시간 구조 구현', // 타이머
      '드래그 앤 드롭 퍼즐, 오류 메시지, 난이도 상승 구조 등 단계별 퍼즐 메커니즘 설계', // 퍼즐
      '글리치/색상 왜곡/배경음 등 시청각 연출을 통해 몰입감 강화', // 연출
      '선택 결과에 따라 탈출/실패로 나뉘는 멀티 엔딩 구성', // 엔딩
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['HTML', 'CSS', 'JavaScript', 'Adobe Photoshop', 'Adobe Illustrator'],
    // 사이트
    site: 'https://rkyxung.github.io/CODE404-System.themapark/',
    // 깃허브
    github: 'https://github.com/rkyxung/CODE404-System.themapark',
    // 코드리뷰 폴더
    review: 'CODE404',
    // 영상
    video: 'https://drive.google.com/file/d/1fSotnI12Q4ZGIxZB41UE6N65BmTBqT9n/preview?usp=sharing&rm=minimal',
    // 썸네일 (나중에)
    image: projectImg('code404.jpg'), // 썸네일 (public/projectImgs/code404.jpg)
  // 4번 끝
  },
  // 5. Spikle (웹)
  {
    // 제목
    title: 'Spikle',
    // 기간
    period: '2025.03 - 2025.06',
    // 역할
    role: '3인 팀 · 프로그래밍 담당',
    // 한 줄 소개
    summary: "혈당 스파이크 관리와 건강 습관 형성을 돕는 모바일 앱 'Spikle'을 소개하는 웹",
    // 주요 내용
    details: [
      'Intersection Observer 기반으로 섹션 전환 트리거를 재정비해 스크롤 흐름 안정화', // 스크롤
      '호버/클릭 이벤트로 섹션 간 시각적 이동을 자연스럽게 연결', // 전환
      '앱의 핵심 기능, 사용자 여정, 디자인 시스템을 스크롤 중심 동선으로 풀어낸 정보 구조 구성', // 구조
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['HTML', 'CSS', 'JavaScript'],
    // 사이트
    site: 'https://rkyxung.github.io/SPIKLE/',
    // 깃허브
    github: 'https://github.com/rkyxung/SPIKLE',
    // 코드리뷰 폴더
    review: 'SPIKLE',
    // 영상
    video: 'https://drive.google.com/file/d/14CQCXaPZc7AHlMCq09ZX18qMufb3rzGy/preview?usp=sharing&rm=minimal',
    // 썸네일 (나중에)
    image: projectImg('spikle.jpg'), // 썸네일 (public/projectImgs/spikle.jpg)
  // 5번 끝
  },
  // 6. CLIMB ON (웹)
  {
    // 제목
    title: 'CLIMB ON',
    // 기간
    period: '2025.03 - 2025.06',
    // 역할
    role: '1인 프로젝트',
    // 한 줄 소개
    summary: '클라이밍 입문자와 애호가를 위한 정보 플랫폼',
    // 주요 내용
    details: [
      '랜덤 추천 기능: 배열 기반 루트 데이터 중 무작위 추천 구현', // 랜덤 추천
      '찜하기(LocalStorage) 기능으로 사용자가 관심 루트를 저장 및 관리', // 찜하기
      '사용자 영상 업로드 후 로컬 저장 기능 제공', // 영상 기록
      '카드 클릭, 탭 전환 등 UI 인터랙션 및 React Router 기반 페이지 전환 구성', // UI
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['HTML', 'CSS', 'React', 'Adobe Photoshop'],
    // 사이트
    site: 'https://rkyxung.github.io/CLIMB-ON/',
    // 깃허브
    github: 'https://github.com/rkyxung/CLIMB-ON',
    // 코드리뷰 폴더
    review: 'CLIMBON',
    // 영상
    video: 'https://drive.google.com/file/d/1KsrrmxYIgBFaK6VL87ct0W3CKy1JKL6b/preview?usp=sharing&rm=minimal',
    // 썸네일 (나중에)
    image: projectImg('climb-on.jpg'), // 썸네일 (public/projectImgs/climb-on.jpg)
  // 6번 끝
  },
  // 7. LUCY (웹)
  {
    // 제목
    title: 'LUCY',
    // 기간
    period: '2024.09 - 2024.12',
    // 역할
    role: '1인 프로젝트',
    // 한 줄 소개
    summary: '인디 밴드 ‘LUCY’를 소개하는 HTML/CSS 기반 팬 웹사이트',
    // 주요 내용
    details: [
      '순수 CSS 기반 아코디언으로 상세 정보 확장 기능 구현', // 아코디언
      '클릭 이벤트 기반 앨범/멤버 모달 팝업 제작', // 모달
      '갤러리 슬라이더·캐러셀로 콘텐츠 이동 구성', // 슬라이더
      '호버, 마퀴 등 CSS 시각 효과 적용', // 효과
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['HTML', 'CSS'],
    // 사이트
    site: 'https://rkyxung.github.io/LUCY/',
    // 깃허브
    github: 'https://github.com/rkyxung/LUCY',
    // 코드리뷰 폴더
    review: 'LUCY',
    // 영상
    video: 'https://drive.google.com/file/d/162dNeWC1dOtD2hzoHaGrcVEojubCLB3z/preview?usp=sharing&rm=minimal',
    // 썸네일 (나중에)
    image: projectImg('LUCY.png'), // 썸네일 (public/projectImgs/LUCY.png)
  // 7번 끝
  },
  // 8. 도시를 지켜라! (Unity)
  {
    // 제목
    title: '도시를 지켜라! 드론의 습격',
    // 기간
    period: '2025.05 - 2025.06',
    // 역할
    role: '1인 프로젝트',
    // 한 줄 소개
    summary: '도시를 침공한 드론을 물리치는 Unity 기반 슈팅 게임',
    // 주요 내용
    details: [
      '멀티 시점 전환 카메라 기능 구현', // 카메라
      'NavMesh 기반 적 AI 추적 시스템 구축', // 적 AI
      '보스 약점 패턴과 단계별 구조를 포함한 보스전 로직 설계', // 보스전
      '조건 달성 여부에 따라 스테이지 흐름 제어', // 게임 흐름
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['Unity', 'C#'],
    // 사이트 (없음)
    site: null,
    // 깃허브 (없음)
    github: null,
    // 코드리뷰 (없음)
    review: null,
    // 영상
    video: 'https://drive.google.com/file/d/1wASq-scSw8Kqxtght0Uwyj_8sBCPWvBQ/preview?usp=sharing&rm=minimal',
    // 썸네일 (나중에)
    image: projectImg('Defend the City.png'), // 썸네일 (public/projectImgs/Defend the City.png)
  // 8번 끝
  },
  // 9. gayoung's space (Unity)
  {
    // 제목
    title: "gayoung's space",
    // 기간
    period: '2024.05 - 2024.06',
    // 역할
    role: '1인 프로젝트',
    // 한 줄 소개
    summary: '우주·행성 테마로 구성된 Unity 기반 3D 포트폴리오 공간',
    // 주요 내용
    details: [
      '조건부 장면 전환 Flow 설계', // 장면 전환
      '미디어 플레이어 기반 영상/이미지 재생 기능 구현', // 미디어
      '3D 공간 내 콘텐츠 갤러리 배치', // 갤러리
      '오브젝트 애니메이션을 통한 시각 효과 구성', // 효과
    // 주요 내용 끝
    ],
    // 사용 기술
    stack: ['Unity', 'C#'],
    // 사이트 (없음)
    site: null,
    // 깃허브 (없음)
    github: null,
    // 코드리뷰 (없음)
    review: null,
    // 영상
    video: 'https://drive.google.com/file/d/1dvHx_ytMvkn5hrjRAgX_BiD5CiH1l4Ik/preview?usp=sharing&rm=minimal',
    // 썸네일 (나중에)
    image: projectImg("Gayoung's Space.png"), // 썸네일 (public/projectImgs/Gayoung's Space.png)
  // 9번 끝
  },
// 목록 끝
];

// 제목 → 경로 글씨 (소문자, 글자·숫자 외는 -)
const slugOf = (t) => t.toLowerCase().replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-|-$/g, '');

// 원통에 두를 카드 수 (프로젝트 9개, 반복 없이 한 바퀴)
const CARD_COUNT = DEV_PROJECTS.length;
// 카드 사이 각도 (360° ÷ 9 = 40°)
const STEP_DEG = 360 / CARD_COUNT;
// 카드 너비 (1920 기준 px, 카드는 1920×1080 비율 = 640×360, 정면 카드가 화면에 이 크기로 보임)
const CARD_W = 768;
// 카드 사이 간격 (1920 기준 px, 가운데 카드와 양옆 카드 사이가 넉넉하게)
const CARD_GAP = 100;
// 원통 반지름 (1920 기준 px): 카드 + 간격이 한 칸 각도에 맞도록
const RADIUS = (CARD_W + CARD_GAP) / (2 * Math.sin((STEP_DEG / 2) * (Math.PI / 180)));
// 저절로 도는 속도 (초당 각도, 레퍼런스처럼 천천히)
const AUTO_SPEED = 5;
// 원통을 위에서 내려다보는 기울기 (뒤쪽 카드가 위로 보이게)
const TILT = -5;

// 개발자 프로젝트 섹션 (레퍼런스: motionin.design Rotunda)
// 카드 8장(1920×1080 비율, 640×360)이 원통으로 둘러서 천천히 돌고, 드래그하면 같이 돌아감
// 카드를 누르면 그 카드가 정면으로 돌아온 뒤, 원통이 가라앉고 영상 모달 하나가 아래에서 올라옴
export default function ProjectsDeveloper() {
  // 열린 프로젝트 번호 (없으면 -1)
  const [open, setOpen] = useState(-1);
  // 원통 DOM (회전 값을 직접 넣음)
  const ringRef = useRef(null);
  // 무대 DOM (드래그 받기)
  const stageRef = useRef(null);
  // 영상 모달 DOM (아래에서 올라옴)
  const detailRef = useRef(null);
  // 뒤집히는 묶음 DOM (앞면 영상 · 뒷면 코드리뷰)
  const flipRef = useRef(null);
  // 뒷면(코드리뷰)이 보이는지
  const [flipped, setFlipped] = useState(false);
  // 코드리뷰 탭 목록 (null = 아직 안 불러옴)
  const [review, setReview] = useState(null);
  // 지금 보는 코드리뷰 탭 번호
  const [tab, setTab] = useState(0);
  // 앞면 code() 버튼 DOM (뒤집고 돌아오면 포커스)
  const codeBtnRef = useRef(null);
  // 뒷면 video() 버튼 DOM (뒤집히면 포커스)
  const videoBtnRef = useRef(null);
  // 스크롤되는 내용 칸 DOM (아래에 더 있는지 확인)
  const paneRef = useRef(null);
  // 아래에 내용이 더 있는지 (scroll ↓ 안내)
  const [more, setMore] = useState(false);
  // 닫기 버튼 DOM (열리면 키보드 포커스)
  const closeRef = useRef(null);
  // 회전 상태: 각도, 드래그 관성 속도, 드래그 중인지, 마지막 x, 움직인 거리
  const spin = useRef({ angle: 0, vel: 0, dragging: false, lastX: 0, moved: 0 });
  // 상세가 열려 있는지 (회전 루프에서 읽음)
  const openRef = useRef(-1);
  // 원통 묶음 DOM (상세가 열리면 물러남)
  const ringWrapRef = useRef(null);
  // 열기·닫기 애니메이션 중인지 (중복 클릭·Esc 무시)
  const busy = useRef(false);
  // 방금 열기를 시작했는지 (상세가 그려진 직후 올라오기 시작)
  const pendingOpen = useRef(false);
  // 처음 누른 카드 번호 (닫힌 뒤 그 카드에 포커스)
  const fromCard = useRef(-1);
  // 회전 루프: 매 프레임 각도를 바꾸고, 카드마다 앞쪽일수록 밝게
  useEffect(() => {
    // 원통 DOM
    const ring = ringRef.current;
    // 다음 프레임 예약 번호
    let raf = 0;
    // 지난 프레임 시각
    let last = performance.now();
    // 애니메이션 줄이기 설정인지
    const still = reduceMotion();
    // 한 프레임
    const tick = (now) => {
      // 지난 프레임 이후 흐른 초 (탭 전환 등으로 너무 길면 0.05초로 제한)
      const dt = Math.min(0.05, (now - last) / 1000);
      // 지금 시각 기억
      last = now;
      // 회전 상태
      const s = spin.current;
      // 드래그 중이 아니면
      if (!s.dragging) {
        // 관성 속도를 조금씩 줄임
        s.vel *= 0.94;
        // 관성 + 저절로 도는 속도 (상세가 열렸거나 애니메이션 줄이기면 멈춤)
        s.angle += s.vel + (openRef.current < 0 && !still ? AUTO_SPEED * dt : 0);
      // 조건 끝
      }
      // 1920 기준 px → 지금 화면 px 배율
      const k = window.innerWidth / 1920;
      // 원통: 반지름만큼 뒤로 물러나고, 기울이고, 회전
      ring.style.transform = `translateZ(${-RADIUS * k}px) rotateX(${TILT}deg) rotateY(${-s.angle}deg)`;
      // 카드들 (매 프레임 새로 찾음: 저장 중 코드가 바뀌어 카드가 늘어나도 새 카드까지 원통 위에 놓이도록)
      const cards = ring.querySelectorAll('.pr__card');
      // 카드마다
      cards.forEach((card, i) => {
        // 이 카드가 지금 앞에서 몇 도 떨어져 있는지 (-180 ~ 180)
        const rel = ((((i * STEP_DEG - s.angle) % 360) + 540) % 360) - 180;
        // 원통 위 자리 (각도 + 반지름)
        card.style.transform = `rotateY(${i * STEP_DEG}deg) translateZ(${RADIUS * k}px)`;
        // 앞쪽일수록 1, 뒤쪽일수록 0
        const front = (1 + Math.cos((rel * Math.PI) / 180)) / 2;
        // 뒤쪽 카드는 어둡게 (0.3 ~ 1)
        card.style.setProperty('--lit', (0.3 + 0.7 * front).toFixed(3));
        // 뒤쪽 반쪽 카드는 클릭 안 되게
        card.style.pointerEvents = front > 0.5 ? 'auto' : 'none';
      // 반복 끝
      });
      // 다음 프레임 예약
      raf = requestAnimationFrame(tick);
    // 한 프레임 끝
    };
    // 루프 시작
    raf = requestAnimationFrame(tick);
    // 사라질 때 루프 정지
    return () => cancelAnimationFrame(raf);
  // 처음 한 번만
  }, []);

  // 드래그로 원통 돌리기
  useEffect(() => {
    // 무대 DOM
    const stage = stageRef.current;
    // 손가락/마우스를 눌렀을 때
    const down = (e) => {
      // 상세가 열려 있으면 무시
      if (openRef.current >= 0) return;
      // 회전 상태
      const s = spin.current;
      // 드래그 시작
      s.dragging = true;
      // 시작 x
      s.lastX = e.clientX;
      // 움직인 거리 초기화 (클릭과 드래그 구분)
      s.moved = 0;
      // 관성 멈춤
      s.vel = 0;
      // 드래그 중 표시 (커서 모양)
      stage.classList.add('is-dragging');
    // 함수 끝
    };
    // 움직일 때
    const move = (e) => {
      // 회전 상태
      const s = spin.current;
      // 드래그 중이 아니면 무시
      if (!s.dragging) return;
      // 지난번보다 움직인 x
      const dx = e.clientX - s.lastX;
      // 지금 x 기억
      s.lastX = e.clientX;
      // 움직인 거리 누적
      s.moved += Math.abs(dx);
      // 왼쪽으로 끌면 원통이 왼쪽으로 돎 (화면 너비 기준 배율)
      const d = (-dx / window.innerWidth) * 120;
      // 각도에 반영
      s.angle += d;
      // 놓았을 때 관성으로 쓸 속도
      s.vel = d;
    // 함수 끝
    };
    // 놓았을 때
    const up = () => {
      // 드래그 끝
      spin.current.dragging = false;
      // 커서 모양 원래대로
      stage.classList.remove('is-dragging');
    // 함수 끝
    };
    // 누름 연결
    stage.addEventListener('pointerdown', down);
    // 움직임 연결 (무대 밖으로 나가도 이어지게 창에 연결)
    window.addEventListener('pointermove', move);
    // 놓음 연결
    window.addEventListener('pointerup', up);
    // 사라질 때 연결 해제
    return () => {
      // 누름 해제
      stage.removeEventListener('pointerdown', down);
      // 움직임 해제
      window.removeEventListener('pointermove', move);
      // 놓음 해제
      window.removeEventListener('pointerup', up);
    // 정리 끝
    };
  // 처음 한 번만
  }, []);

  // 열린 프로젝트가 바뀔 때: 회전 루프에 알리고, 열려 있는 동안 스크롤 잠금 (닫기 애니메이션이 끝나 -1이 되면 풀림)
  useEffect(() => {
    // 회전 루프에 알림 (-1이 되면 자동 회전 다시 시작)
    openRef.current = open;
    // 열려 있으면 페이지 스크롤 스냅 잠금 (휠로 섹션이 넘어가지 않게)
    if (open >= 0) document.documentElement.setAttribute('data-snap-lock', '');
    // 닫히면 잠금 해제
    else document.documentElement.removeAttribute('data-snap-lock');
    // 열려 있으면 body 스크롤도 잠금, 닫히면 해제
    document.body.style.overflow = open >= 0 ? 'hidden' : '';
  // 열린 프로젝트가 바뀔 때마다
  }, [open]);

  // 모달이 처음 그려진 직후 (화면에 보이기 전): 원통 가라앉기 + 누른 카드 숨기기 + 모달 올라오기 + 내용 순차 등장을 동시에 시작
  useLayoutEffect(() => {
    // 열기를 시작한 게 아니면 아무것도 안 함
    if (!pendingOpen.current || open < 0) return;
    // 한 번만
    pendingOpen.current = false;
    // 모달
    const sheet = detailRef.current;
    // 모달 안에서 차례로 나타날 요소들 (위 → 아래 순서)
    const sg = sheet.querySelectorAll('.sg');
    // 무대 높이 (모달이 이만큼 아래에서 올라옴, px)
    const h = stageRef.current.clientHeight;
    // 원통 가라앉기: 아래로 60px, 0.9배 (700ms, 열기 곡선)
    gsap.to(ringWrapRef.current, { y: 60, scale: 0.9, duration: ms(700), ease: EASE_OPEN, overwrite: 'auto' });
    // 원통 흐려지기: 투명도 0.25 (700ms, 기본 곡선)
    gsap.to(ringWrapRef.current, { opacity: 0.25, duration: ms(700), ease: EASE_FADE });
    // 누른 카드 숨김 (모달이 그 카드에서 나온 것처럼)
    gsap.set(ringRef.current.querySelectorAll('.pr__card')[open], { opacity: 0 });
    // 모달 올라오기: 무대 높이만큼 아래에서 제자리로 (750ms), 끝나면 닫기 버튼에 포커스하고 다시 받기
    gsap.fromTo(sheet, { y: h }, { y: 0, duration: ms(750), ease: EASE_OPEN, onComplete: () => {
      // 키보드로 바로 닫을 수 있게
      closeRef.current?.focus({ preventScroll: true });
      // 아래에 내용이 더 있는지 확인 (scroll ↓ 안내)
      checkMore();
      // 애니메이션 끝 (클릭·Esc 다시 받음)
      busy.current = false;
    // 완료 처리 끝
    } });
    // 내용 순차 등장: 아래에서 14px 떠오르며 차례로 (각 500ms, 380ms + 순서 × 55ms 뒤 시작)
    gsap.fromTo(sg, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: ms(500), delay: ms(380), stagger: ms(55), ease: EASE_OPEN });
  // 열린 프로젝트가 바뀔 때마다 확인
  }, [open]);

  // 모달 닫기 (× 버튼, Esc): 모달이 가속하며 내려가고 원통은 원래대로, 다 내려가면 정리
  const closeDetail = () => {
    // 애니메이션 중이거나 이미 닫혀 있으면 무시
    if (busy.current || openRef.current < 0) return;
    // 애니메이션 시작
    busy.current = true;
    // 모달
    const sheet = detailRef.current;
    // 원통 위치·크기 원래대로 (700ms)
    gsap.to(ringWrapRef.current, { y: 0, scale: 1, duration: ms(700), ease: EASE_OPEN, overwrite: 'auto' });
    // 원통 투명도 원래대로 (700ms, 끝나면 넣었던 값 지움)
    gsap.to(ringWrapRef.current, { opacity: 1, duration: ms(700), ease: EASE_FADE, onComplete: () => gsap.set(ringWrapRef.current, { clearProps: 'transform,opacity' }) });
    // 모달: 제자리에서 무대 높이만큼 아래로 (550ms, 가속, 내용은 같이 내려감)
    gsap.to(sheet, { y: stageRef.current.clientHeight, duration: ms(550), ease: EASE_CLOSE, onComplete: () => {
      // 남은 모달·내용 애니메이션 정리
      gsap.killTweensOf([sheet, ...sheet.querySelectorAll('.sg')]);
      // 원래 누른 카드
      const card = ringRef.current?.querySelectorAll('.pr__card')[fromCard.current];
      // 숨겼던 카드 다시 보이게
      if (card) gsap.set(card, { clearProps: 'opacity' });
      // 모달 숨김 (스크롤 잠금 해제는 open이 -1이 되면서 실행됨)
      setOpen(-1);
      // 안내 끔
      setMore(false);
      // 자동 회전 다시 시작
      openRef.current = -1;
      // 애니메이션 끝
      busy.current = false;
      // 원래 누른 카드에 포커스
      card?.focus({ preventScroll: true });
    // 완료 처리 끝
    } });
  // 함수 끝
  };

  // 모달이 열려 있을 때 키보드: Esc 닫기
  useEffect(() => {
    // 닫혀 있으면 아무것도 안 함
    if (open < 0) return;
    // 키를 눌렀을 때
    const onKey = (e) => {
      // 열기·닫기 애니메이션 중이면 키 무시
      if (busy.current) return;
      // Esc: 닫기
      if (e.key === 'Escape') closeDetail();
    // 함수 끝
    };
    // 키보드 연결
    window.addEventListener('keydown', onKey);
    // 닫히면 해제
    return () => window.removeEventListener('keydown', onKey);
  // 열린 프로젝트가 바뀔 때마다
  });

  // 사라질 때 스크롤 잠금이 남지 않게 정리
  useEffect(() => () => {
    // 스냅 잠금 해제
    document.documentElement.removeAttribute('data-snap-lock');
    // body 스크롤 잠금 해제
    document.body.style.overflow = '';
  // 정리 끝
  }, []);

  // 카드를 눌렀을 때: 드래그가 아니었으면 그 프로젝트 열기
  const openCard = (i) => {
    // 5px 넘게 끌었거나, 애니메이션 중이거나, 이미 열려 있으면 무시
    if (spin.current.moved > 5 || busy.current || openRef.current >= 0) return;
    // 애니메이션 시작
    busy.current = true;
    // 누른 카드 기억 (닫힌 뒤 포커스)
    fromCard.current = i;
    // 자동 회전 멈춤 (회전 루프가 바로 읽음)
    openRef.current = i;
    // 회전 상태
    const s = spin.current;
    // 관성 멈춤
    s.vel = 0;
    // 누른 카드까지 남은 각도 (가장 가까운 방향: -180 ~ 180 안으로 보정)
    const diff = ((((i * STEP_DEG - s.angle) % 360) + 540) % 360) - 180;
    // 1) 카드 정렬: 누른 카드가 정면에 오도록 550ms 동안 회전 → 다 돌면 모달 열기
    gsap.to(s, { angle: s.angle + diff, duration: ms(550), ease: EASE_ALIGN, overwrite: 'auto', onComplete: () => {
      // 모달 그리기 예약 (그려지면 바로 올라오기 시작)
      pendingOpen.current = true;
      // 앞면(영상)부터 보이게
      setFlipped(false);
      // 코드리뷰는 뒤집을 때 새로 불러옴
      setReview(null);
      // 첫 탭부터
      setTab(0);
      // 열기
      setOpen(i);
    // 정렬 끝
    } });
  // 함수 끝
  };

  // 내용 칸이 아래로 20px 넘게 더 남았는지 확인 (scroll ↓ 안내 켜고 끄기)
  const checkMore = () => {
    // 내용 칸
    const el = paneRef.current;
    // 칸이 없으면 끔, 있으면 남은 거리로 판단
    setMore(!!el && el.scrollHeight - el.clientHeight - el.scrollTop > 20);
  // 함수 끝
  };

  // code() / video() 버튼: 모달을 Y축으로 180° 뒤집어 코드리뷰 ↔ 영상 전환
  const toggleFlip = () => {
    // 애니메이션 중이거나 닫혀 있으면 무시
    if (busy.current || openRef.current < 0) return;
    // 뒤집힐 방향 (true = 코드리뷰 면)
    const next = !flipped;
    // 코드리뷰를 아직 안 불러왔으면 불러옴
    if (next && review === null) {
      // 지금 열린 프로젝트 번호 (불러오는 사이 다른 프로젝트가 열리면 무시)
      const id = openRef.current;
      // 폴더의 md 파일들 → 탭 목록 (폴더에 파일이 없으면 빈 목록 → coming soon)
      loadReview(DEV_PROJECTS[id].review).then((tabs) => { if (openRef.current === id) setReview(tabs); });
    // 조건 끝
    }
    // 애니메이션 시작
    busy.current = true;
    // 보이는 면 바꿈 (안 보이는 면은 키보드로 못 가게 inert)
    setFlipped(next);
    // 카드 뒤집기: 1200ms 동안 180° 회전 (뒤집기 곡선: 부드럽고 끝에서 살짝 쫀득), 끝나면 보이는 면의 버튼에 포커스
    gsap.to(flipRef.current, { rotationY: next ? 180 : 0, duration: ms(1200), ease: EASE_FLIP, onComplete: () => {
      // 애니메이션 끝 (클릭·Esc 다시 받음)
      busy.current = false;
      // 보이는 면의 전환 버튼에 포커스
      (next ? videoBtnRef : codeBtnRef).current?.focus({ preventScroll: true });
    // 완료 처리 끝
    } });
  // 함수 끝
  };

  // 방금 화살표로 프로젝트를 넘겼는지 (새 내용이 그려진 직후 스크롤 맨 위로)
  const pendingSwap = useRef(false);

  // 상단 ‹ › 화살표: 모달은 그대로 두고 이전(-1)·다음(1) 프로젝트로 내용만 바꿈 (끝에서 처음으로 돌아감)
  const goProject = (dir) => {
    // 애니메이션 중이거나 닫혀 있으면 무시
    if (busy.current || openRef.current < 0) return;
    // 지금 프로젝트 번호
    const cur = openRef.current;
    // 넘어갈 프로젝트 번호 (처음·끝에서 반대쪽 끝으로)
    const next = (cur + dir + CARD_COUNT) % CARD_COUNT;
    // 원통 카드들
    const cards = ringRef.current.querySelectorAll('.pr__card');
    // 지금 카드 다시 보이게 (모달 뒤에서 숨겨져 있던 카드)
    gsap.set(cards[cur], { clearProps: 'opacity' });
    // 넘어갈 카드는 숨김 (모달이 그 카드에서 나온 것처럼)
    gsap.set(cards[next], { opacity: 0 });
    // 회전 상태
    const s = spin.current;
    // 넘어갈 카드까지 남은 각도 (가장 가까운 방향: -180 ~ 180 안으로 보정)
    const diff = ((((next * STEP_DEG - s.angle) % 360) + 540) % 360) - 180;
    // 뒤의 원통도 그 카드가 정면에 오도록 돌림 (550ms, 카드 정렬 곡선)
    gsap.to(s, { angle: s.angle + diff, duration: ms(550), ease: EASE_ALIGN, overwrite: 'auto' });
    // 닫은 뒤 포커스할 카드도 바뀜
    fromCard.current = next;
    // 회전 루프에 알림
    openRef.current = next;
    // 코드리뷰 면이었으면 바로 앞면으로 (뒤집는 움직임 없이)
    gsap.set(flipRef.current, { rotationY: 0 });
    // 앞면(영상)이 보이게
    setFlipped(false);
    // 코드리뷰는 뒤집을 때 새로 불러옴
    setReview(null);
    // 첫 탭부터
    setTab(0);
    // 새 내용이 그려진 직후 스크롤 맨 위로 예약
    pendingSwap.current = true;
    // 프로젝트 바꿈 (움직임 없이 바로)
    setOpen(next);
  // 함수 끝
  };

  // 화살표로 넘긴 직후 (화면에 보이기 전): 스크롤 맨 위로 (움직임 없음)
  useLayoutEffect(() => {
    // 넘긴 게 아니면 아무것도 안 함
    if (!pendingSwap.current || open < 0) return;
    // 한 번만
    pendingSwap.current = false;
    // 내용 칸
    const pane = paneRef.current;
    // 스크롤 맨 위로
    if (pane) pane.scrollTop = 0;
    // 아래에 내용이 더 있는지 다시 확인 (scroll ↓ 안내)
    checkMore();
  // 열린 프로젝트가 바뀔 때마다 확인
  }, [open]);

  // 열린 프로젝트 정보
  const p = open >= 0 ? DEV_PROJECTS[open] : null;

  // 화면에 그릴 내용 반환
  return (
    // 섹션 전체 (화면 한 장)
    <section className={`pr${open >= 0 ? ' is-open' : ''}`}>
      {/* 무대 (드래그로 원통 회전) */}
      <div ref={stageRef} className="pr__stage">
        {/* 원통 묶음 (상세가 열리면 다가오며 흐려짐) */}
        <div ref={ringWrapRef} className="pr__ring-wrap">
          {/* 원통 (회전 값은 위 루프에서 직접 넣음) */}
          <div ref={ringRef} className="pr__ring">
            {/* 카드 8장 (프로젝트마다 한 장) */}
            {DEV_PROJECTS.map((item, i) => {
              // 카드 하나 반환
              return (
                // 카드 (누르면 상세 열림)
                <button
                  // 반복 키
                  key={i}
                  // 폼 제출 버튼이 아님
                  type="button"
                  // 스타일 클래스 (빈 자리면 is-empty)
                  className={`pr__card${item.placeholder ? ' is-empty' : ''}`}
                  // 누르면 열기
                  onClick={() => openCard(i)}
                  // 스크린리더용 이름
                  aria-label={`${item.title} 자세히 보기`}
                // 여는 태그 끝
                >
                  {/* 앞면: 1920×1080 비율 썸네일(없으면 회색)만 꽉 참 (글자 없음) */}
                  <span className="pr__face pr__face--front">
                    {/* 썸네일 자리 (이미지 → 없으면 영상 썸네일 → 그것도 없으면 회색) */}
                    <span className="pr__thumb">{thumbOf(item) && <img src={thumbOf(item)} alt="" loading="lazy" draggable="false" />}</span>
                  {/* 앞면 끝 */}
                  </span>
                  {/* 뒷면: 앞면과 똑같이 썸네일만 (원통 뒤쪽에서도 이미지가 보이게, 뒤집혀 보이지 않도록 따로 붙인 면) */}
                  <span className="pr__face pr__face--back" aria-hidden="true">
                    {/* 썸네일 자리 */}
                    <span className="pr__thumb">{thumbOf(item) && <img src={thumbOf(item)} alt="" loading="lazy" draggable="false" />}</span>
                  {/* 뒷면 끝 */}
                  </span>
                {/* 카드 끝 */}
                </button>
              // 반환 끝
              );
            // 반복 끝
            })}
          {/* 원통 끝 */}
          </div>
        {/* 원통 묶음 끝 */}
        </div>

        {/* 왼쪽 아래 안내 (상세가 열리면 사라짐) */}
        <p className="pr__hint">{'drag() & click()'}</p>

        {/* 상세 모달 (열렸을 때만, 영상 크기에 맞춘 너비) */}
        {p && (
          // 모달 (뒤집힐 때 원근감을 주는 틀)
          <div ref={detailRef} className="pr__modal" role="dialog" aria-modal="true" aria-label={`${p.title} 상세`}>
            {/* 뒤집히는 묶음 (GSAP이 rotationY 0 ↔ 180) */}
            <div ref={flipRef} className="pr__flip">
              {/* 앞면: 영상 + 소개 (뒷면이 보일 때는 키보드로 못 감) */}
              <div className="pr__side pr__side--front" inert={flipped}>
                {/* 위쪽 고정 바 (스크롤해도 그대로) */}
                <div className="pr__bar">
                  {/* 왼쪽: 코드리뷰로 뒤집기 (코드리뷰 폴더가 있는 프로젝트만, 없으면 빈 칸) */}
                  <div className="pr__bar-side">
                    {/* code() 버튼 */}
                    {p.review && <button ref={codeBtnRef} type="button" className="pr__flip-btn" onClick={toggleFlip}>{'code()'}</button>}
                  {/* 왼쪽 끝 */}
                  </div>
                  {/* 가운데: ‹ 프로젝트 이름 › (화살표로 이전·다음 프로젝트) */}
                  <div className="pr__nav">
                    {/* 이전 프로젝트 */}
                    <button type="button" className="pr__arrow" onClick={() => goProject(-1)} aria-label="이전 프로젝트">‹</button>
                    {/* 경로 글씨 (project() / 프로젝트 이름) */}
                    <span className="pr__crumb">{`project() / ${slugOf(p.title)}`}</span>
                    {/* 다음 프로젝트 */}
                    <button type="button" className="pr__arrow" onClick={() => goProject(1)} aria-label="다음 프로젝트">›</button>
                  {/* 가운데 끝 */}
                  </div>
                  {/* 오른쪽: 닫기 */}
                  <div className="pr__bar-side pr__bar-side--end">
                    {/* 닫기 버튼 × */}
                    <button ref={closeRef} type="button" className="pr__close" onClick={closeDetail} aria-label="닫기">×</button>
                  {/* 오른쪽 끝 */}
                  </div>
                {/* 바 끝 */}
                </div>
                {/* 스크롤되는 내용 칸 (휠이 이 칸 안에서 스크롤되도록 data-wheel-free) */}
                <div ref={paneRef} className="pr__pane" data-wheel-free="" tabIndex={0} aria-label="프로젝트 상세 내용" onScroll={checkMore}>
                  {/* 내용 안쪽 여백 */}
                  <div className="pr__page">
                    {/* 영상 (폭 꽉 채움 16:9, 차례로 등장) */}
                    <div className="pr__media sg">
                      {/* 영상이 있으면 구글 드라이브 영상, 없으면 안내 */}
                      {p.video ? (
                        // 구글 드라이브 영상
                        <iframe className="pr__video" src={p.video} title={`${p.title} 영상`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
                      // 영상이 없으면
                      ) : (
                        // 안내
                        <p className="pr__no-video">{'// video coming soon'}</p>
                      // 조건 끝
                      )}
                    {/* 영상 끝 */}
                    </div>
                    {/* 영상 아래 2단 (왼쪽 소개 · 오른쪽 정보) */}
                    <div className="pr__cols">
                      {/* 왼쪽: 제목, 설명, 스킬 */}
                      <div className="pr__intro">
                        {/* 제목 (긴 제목은 조금 작게) */}
                        <h3 className={`pr__title sg${p.title.length > 14 ? ' is-long' : ''}`}>{p.title}</h3>
                        {/* 한 줄 설명 (있을 때만) */}
                        {p.summary && <p className="pr__summary sg">{p.summary}</p>}
                        {/* 스킬 칩 (있을 때만) */}
                        {p.stack.length > 0 && (
                          // 칩 묶음
                          <div className="pr__chips sg">
                            {/* 스킬마다 칩 하나 */}
                            {p.stack.map((s) => <span key={s} className="pr__chip">{s}</span>)}
                          {/* 칩 묶음 끝 */}
                          </div>
                        // 조건 끝
                        )}
                      {/* 왼쪽 끝 */}
                      </div>
                      {/* 오른쪽: 기간·역할 표 + 링크 (차례로 등장) */}
                      <div className="pr__meta sg">
                        {/* 기간 줄 (없으면 —) */}
                        <div className="pr__meta-row"><span className="pr__meta-key">period</span><span>{p.period || '—'}</span></div>
                        {/* 역할 줄 (없으면 —) */}
                        <div className="pr__meta-row"><span className="pr__meta-key">role</span><span>{p.role || '—'}</span></div>
                        {/* 링크 (사이트·깃허브 중 하나라도 있을 때만) */}
                        {(p.site || p.github) && (
                          // 링크 묶음
                          <div className="pr__links">
                            {/* 깃허브 링크 (있을 때만, 새 탭, 얇은 테두리) */}
                            {p.github && <a className="pr__link" href={p.github} target="_blank" rel="noreferrer">github ↗</a>}
                            {/* 사이트 링크 (있을 때만, 새 탭, 파란 바탕) */}
                            {p.site && <a className="pr__link pr__link--main" href={p.site} target="_blank" rel="noreferrer">site ↗</a>}
                          {/* 링크 묶음 끝 */}
                          </div>
                        // 조건 끝
                        )}
                      {/* 오른쪽 끝 */}
                      </div>
                    {/* 2단 끝 */}
                    </div>
                    {/* 맨 아래: 만든 것 목록 */}
                    <div className="pr__built">
                      {/* 제목 (// what I built) */}
                      <p className="pr__built-label sg">{'// what I built'}</p>
                      {/* 상세 줄들 (없으면 추가 예정) */}
                      {p.details.length > 0 ? p.details.map((d, k) => (
                        // 한 줄 (› 기호 + 내용)
                        <div key={k} className="pr__detail sg"><span className="pr__detail-mark">›</span><span>{d}</span></div>
                      // 줄 끝
                      )) : <div className="pr__detail is-empty sg">{'// 추가 예정'}</div>}
                    {/* 만든 것 끝 */}
                    </div>
                  {/* 안쪽 여백 끝 */}
                  </div>
                {/* 내용 칸 끝 */}
                </div>
                {/* 아래에 내용이 더 있을 때 안내 (끝까지 내리면 사라짐) */}
                <p className={`pr__more${more ? ' is-on' : ''}`} aria-hidden="true">{'scroll ↓'}</p>
              {/* 앞면 끝 */}
              </div>
              {/* 뒷면: 코드리뷰 (앞면이 보일 때는 키보드로 못 감) */}
              <div className="pr__side pr__side--back" inert={!flipped}>
                {/* 위쪽 고정 바 */}
                <div className="pr__bar">
                  {/* 왼쪽: 영상으로 다시 뒤집기 */}
                  <div className="pr__bar-side">
                    {/* video() 버튼 */}
                    <button ref={videoBtnRef} type="button" className="pr__flip-btn" onClick={toggleFlip}>{'video()'}</button>
                  {/* 왼쪽 끝 */}
                  </div>
                  {/* 가운데: ‹ 프로젝트 이름 › (화살표로 이전·다음 프로젝트) */}
                  <div className="pr__nav">
                    {/* 이전 프로젝트 */}
                    <button type="button" className="pr__arrow" onClick={() => goProject(-1)} aria-label="이전 프로젝트">‹</button>
                    {/* 경로 글씨 (project() / 프로젝트 이름 / code) */}
                    <span className="pr__crumb">{`project() / ${slugOf(p.title)} / code`}</span>
                    {/* 다음 프로젝트 */}
                    <button type="button" className="pr__arrow" onClick={() => goProject(1)} aria-label="다음 프로젝트">›</button>
                  {/* 가운데 끝 */}
                  </div>
                  {/* 오른쪽: 닫기 */}
                  <div className="pr__bar-side pr__bar-side--end">
                    {/* 닫기 버튼 × */}
                    <button type="button" className="pr__close" onClick={closeDetail} aria-label="닫기">×</button>
                  {/* 오른쪽 끝 */}
                  </div>
                {/* 바 끝 */}
                </div>
                {/* 코드리뷰 내용 (불러오는 중 / 없음 / 탭 + 코드 + 설명) */}
                {review === null ? (
                  // 불러오는 중
                  <p className="pr__rv-empty">{'// loading...'}</p>
                // 폴더에 파일이 없으면
                ) : review.length === 0 ? (
                  // 나중에 추가
                  <p className="pr__rv-empty">{'// code review coming soon'}</p>
                // 있으면
                ) : (
                  // 탭 + 본문
                  <>
                    {/* 파일 탭 (Main, GetFever, …) */}
                    <div className="pr__tabs" role="tablist" aria-label="코드리뷰 파일">
                      {/* 탭마다 버튼 하나 */}
                      {review.map((t, k) => (
                        // 탭 버튼 (누르면 그 파일)
                        <button key={t.id} type="button" role="tab" aria-selected={k === tab} className={`pr__tab${k === tab ? ' is-on' : ''}`} onClick={() => setTab(k)}>{t.name}</button>
                      // 반복 끝
                      ))}
                    {/* 탭 끝 */}
                    </div>
                    {/* 본문: 왼쪽 코드 · 오른쪽 설명 (각자 스크롤, 탭이 바뀌면 key로 맨 위부터) */}
                    <div className="pr__rv">
                      {/* 코드 창 (휠이 이 칸 안에서 스크롤) */}
                      <div key={`c${tab}`} className="pr__rv-code" data-wheel-free="" tabIndex={0} aria-label="코드">
                        {/* 줄 번호 + 색 입힌 코드 */}
                        <CodeView code={review[tab].code} />
                      {/* 코드 창 끝 */}
                      </div>
                      {/* 설명 글 (휠이 이 칸 안에서 스크롤) */}
                      <div key={`d${tab}`} className="pr__rv-desc" data-wheel-free="" tabIndex={0} aria-label="설명">
                        {/* 제목·문단·목록 */}
                        <ReviewText text={review[tab].description} />
                      {/* 설명 끝 */}
                      </div>
                    {/* 본문 끝 */}
                    </div>
                  </>
                // 조건 끝
                )}
              {/* 뒷면 끝 */}
              </div>
            {/* 뒤집히는 묶음 끝 */}
            </div>
          {/* 모달 끝 */}
          </div>
        // 조건 끝
        )}
      {/* 무대 끝 */}
      </div>
    {/* 섹션 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
