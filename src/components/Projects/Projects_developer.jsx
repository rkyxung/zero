// React 기능 불러오기: useEffect(회전 루프·키보드), useRef(DOM·회전 값 기억), useState(열린 프로젝트 기억)
import { useEffect, useRef, useState } from 'react';
// GSAP 애니메이션 라이브러리 (상세 패널이 열리고 닫히는 움직임)
import { gsap } from 'gsap';
// 애니메이션 줄이기 확인 함수
import { reduceMotion } from '../../lib/motion.js';
// 코드리뷰 불러오기 (src/codeReview 폴더의 마크다운)
import { loadReview } from './codeReview.js';
// 코드리뷰 화면 조각 (코드 창, 설명 글)
import { CodeView, ReviewText } from './ReviewView.jsx';
// 썸네일 주소 (직접 넣은 이미지가 없으면 구글 드라이브 영상 썸네일)
import { thumbOf } from '../../lib/drive.js';

// 개발자 프로젝트 8개 (zero_2025 포트폴리오 내용 그대로)
// video: 구글 드라이브 영상 (상세를 열면 가운데 창에서 재생) / review: 코드리뷰 폴더 (src/codeReview/폴더이름)
// image: 카드 썸네일 (나중에 넣을 자리, 지금은 null → 회색) / site·github: 링크 (없으면 null)
// 8번은 빈 자리: 내용을 채우고 placeholder를 지우면 됨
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
    image: null,
  // 1번 끝
  },
  // 2. Spikle (웹)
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
    image: null,
  // 2번 끝
  },
  // 3. CODE404 (웹)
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
    image: null,
  // 3번 끝
  },
  // 4. CLIMB ON (웹)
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
    image: null,
  // 4번 끝
  },
  // 5. LUCY (웹)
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
    image: null,
  // 5번 끝
  },
  // 6. 도시를 지켜라! (Unity)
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
    image: null,
  // 6번 끝
  },
  // 7. gayoung's space (Unity)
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
    image: null,
  // 7번 끝
  },
  // 8. 빈 자리 (직접 채울 프로젝트)
  { title: 'TBD', period: '', role: '', summary: '추가 예정인 프로젝트', details: [], stack: [], site: null, github: null, review: null, video: null, image: null, placeholder: true },
// 목록 끝
];

// 원통에 두를 카드 수 (프로젝트 8개, 반복 없이 한 바퀴)
const CARD_COUNT = DEV_PROJECTS.length;
// 카드 사이 각도 (360° ÷ 8 = 45°)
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

// 두 자리 번호 (01, 02 …)
const pad = (n) => String(n).padStart(2, '0');

// 개발자 프로젝트 섹션 (레퍼런스: motionin.design Rotunda)
// 카드 8장(1920×1080 비율, 640×360)이 원통으로 둘러서 천천히 돌고, 드래그하면 같이 돌아감
// 카드를 누르면 원통이 다가오며 흐려지고 상세 패널 2장(1920×1080 비율 영상 · 설명)이 열림
// 코드리뷰가 있는 프로젝트는 video / code 버튼으로 영상 ↔ 코드리뷰(zero_2025와 같은 탭·코드·설명)를 바꿔 볼 수 있음
export default function ProjectsDeveloper() {
  // 열린 프로젝트 번호 (없으면 -1)
  const [open, setOpen] = useState(-1);
  // 원통 DOM (회전 값을 직접 넣음)
  const ringRef = useRef(null);
  // 무대 DOM (드래그 받기)
  const stageRef = useRef(null);
  // 상세 패널 DOM (열릴 때 애니메이션)
  const detailRef = useRef(null);
  // 닫기 버튼 DOM (열리면 키보드 포커스)
  const closeRef = useRef(null);
  // 회전 상태: 각도, 드래그 관성 속도, 드래그 중인지, 마지막 x, 움직인 거리
  const spin = useRef({ angle: 0, vel: 0, dragging: false, lastX: 0, moved: 0 });
  // 상세가 열려 있는지 (회전 루프에서 읽음)
  const openRef = useRef(-1);
  // 상세에서 보는 화면 ('video' = 영상, 'code' = 코드리뷰)
  const [view, setView] = useState('video');
  // 코드리뷰 탭 목록 (파일마다 하나)
  const [tabs, setTabs] = useState([]);
  // 지금 고른 탭 id
  const [tab, setTab] = useState(null);

  // 프로젝트가 바뀌거나 닫히면 영상 화면으로 되돌림 (zero_2025처럼)
  useEffect(() => {
    // 영상 화면으로
    setView('video');
    // 탭 비우기
    setTabs([]);
    // 고른 탭 비우기
    setTab(null);
  // 열린 프로젝트가 바뀔 때마다
  }, [open]);

  // 코드리뷰 화면이 되면 그 프로젝트의 코드리뷰 파일들을 불러옴
  useEffect(() => {
    // 코드리뷰 화면이 아니거나 닫혀 있으면 무시
    if (view !== 'code' || open < 0) return;
    // 도중에 프로젝트가 바뀌면 결과를 버리기 위한 표시
    let alive = true;
    // 불러오기
    loadReview(DEV_PROJECTS[open].review).then((list) => {
      // 이미 바뀌었으면 무시
      if (!alive) return;
      // 탭 목록 저장
      setTabs(list);
      // 첫 탭 고르기
      setTab(list[0]?.id ?? null);
    // 불러오기 끝
    });
    // 바뀌면 결과 버림
    return () => { alive = false; };
  // 화면이나 프로젝트가 바뀔 때마다
  }, [view, open]);

  // 회전 루프: 매 프레임 각도를 바꾸고, 카드마다 앞쪽일수록 밝게
  useEffect(() => {
    // 원통 DOM
    const ring = ringRef.current;
    // 카드들
    const cards = [...ring.querySelectorAll('.pr__card')];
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

  // 상세가 열리고 닫힐 때: 원통이 다가오며 흐려지고, 패널 2장이 차례로 떠오름
  useEffect(() => {
    // 회전 루프에 알림
    openRef.current = open;
    // 상세가 열려 있는 동안 페이지 스크롤 스냅 잠금 (휠로 섹션이 넘어가지 않게)
    if (open >= 0) document.documentElement.setAttribute('data-snap-lock', '');
    // 닫히면 잠금 해제
    else document.documentElement.removeAttribute('data-snap-lock');
    // 움직이는 시간 (애니메이션 줄이기면 0)
    const d = reduceMotion() ? 0 : 0.6;
    // 원통 묶음: 열리면 살짝 커지며(다가오는 느낌) 흐려짐, 닫히면 원래대로
    gsap.to(stageRef.current.querySelector('.pr__ring-wrap'), { scale: open >= 0 ? 1.12 : 1, opacity: open >= 0 ? 0.18 : 1, duration: d, ease: 'power3.inOut', overwrite: 'auto' });
    // 제목: 열리면 흐려짐
    gsap.to(stageRef.current.querySelector('.pr__head'), { opacity: open >= 0 ? 0 : 1, duration: d * 0.6, overwrite: 'auto' });
    // 열렸으면 패널 2장이 아래에서 차례로 떠오르고 닫기 버튼에 포커스
    if (open >= 0) {
      // 패널들
      gsap.fromTo(detailRef.current.querySelectorAll('.pr__panel, .pr__nav'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: d, stagger: 0.06, ease: 'power3.out', overwrite: 'auto' });
      // 키보드로 바로 닫을 수 있게
      closeRef.current?.focus({ preventScroll: true });
    // 조건 끝
    }
  // 열린 프로젝트가 바뀔 때마다
  }, [open]);

  // 상세가 열려 있을 때 키보드: Esc 닫기, ← → 이전/다음 프로젝트
  useEffect(() => {
    // 닫혀 있으면 아무것도 안 함
    if (open < 0) return;
    // 키를 눌렀을 때
    const onKey = (e) => {
      // Esc: 닫기
      if (e.key === 'Escape') setOpen(-1);
      // 왼쪽 화살표: 이전 프로젝트
      if (e.key === 'ArrowLeft') go(-1);
      // 오른쪽 화살표: 다음 프로젝트
      if (e.key === 'ArrowRight') go(1);
    // 함수 끝
    };
    // 키보드 연결
    window.addEventListener('keydown', onKey);
    // 닫히면 해제
    return () => window.removeEventListener('keydown', onKey);
  // 열린 프로젝트가 바뀔 때마다
  });

  // 사라질 때 스크롤 잠금이 남지 않게 정리
  useEffect(() => () => document.documentElement.removeAttribute('data-snap-lock'), []);

  // 카드를 눌렀을 때: 드래그가 아니었으면 그 프로젝트 열기
  const openCard = (i) => {
    // 5px 넘게 끌었으면 드래그로 보고 무시
    if (spin.current.moved > 5) return;
    // 열기
    setOpen(i);
  // 함수 끝
  };

  // 이전(-1) / 다음(+1) 프로젝트로 (처음·끝은 반대편으로 이어짐)
  const go = (dir) => setOpen((o) => (o + dir + DEV_PROJECTS.length) % DEV_PROJECTS.length);

  // 열린 프로젝트 정보
  const p = open >= 0 ? DEV_PROJECTS[open] : null;
  // 지금 고른 코드리뷰 탭 (없으면 첫 탭)
  const activeTab = tabs.find((t) => t.id === tab) || tabs[0];
  // 코드리뷰 화면인지
  const isCode = view === 'code' && !!p?.review;

  // 화면에 그릴 내용 반환
  return (
    // 섹션 전체 (화면 한 장)
    <section className={`pr${open >= 0 ? ' is-open' : ''}`}>
      {/* 무대 (드래그로 원통 회전) */}
      <div ref={stageRef} className="pr__stage">
        {/* 가운데 위 제목 */}
        <div className="pr__head">
          {/* 큰 제목 */}
          <h2 className="pr__title"><span className="pr__brace">{'{'}</span>MY PROJECTS<span className="pr__brace">{'}'}</span></h2>
        {/* 제목 끝 */}
        </div>

        {/* 원통 묶음 (상세가 열리면 다가오며 흐려짐) */}
        <div className="pr__ring-wrap">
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
                  {/* 앞면: 1920×1080 비율 썸네일(없으면 회색)이 꽉 차고, 아래에 번호·제목·기술이 겹쳐 보임 */}
                  <span className="pr__face pr__face--front">
                    {/* 썸네일 자리 (이미지 → 없으면 영상 썸네일 → 그것도 없으면 회색) */}
                    <span className="pr__thumb">{thumbOf(item) && <img src={thumbOf(item)} alt="" loading="lazy" draggable="false" />}</span>
                    {/* 글자 묶음 (썸네일 아래쪽 위에 겹침) */}
                    <span className="pr__caption">
                      {/* 번호 */}
                      <span className="pr__num">{`// ${pad(i + 1)}`}</span>
                      {/* 제목 */}
                      <span className="pr__name">{item.title}</span>
                      {/* 기술 (한 줄) */}
                      <span className="pr__stack">{item.stack.join(' · ') || 'coming soon'}</span>
                    {/* 글자 묶음 끝 */}
                    </span>
                  {/* 앞면 끝 */}
                  </span>
                  {/* 뒷면: 앞면과 똑같이 썸네일 + 글자 (원통 뒤쪽에서도 이미지가 보이게, 뒤집혀 보이지 않도록 따로 붙인 면) */}
                  <span className="pr__face pr__face--back" aria-hidden="true">
                    {/* 썸네일 자리 */}
                    <span className="pr__thumb">{thumbOf(item) && <img src={thumbOf(item)} alt="" loading="lazy" draggable="false" />}</span>
                    {/* 글자 묶음 */}
                    <span className="pr__caption">
                      {/* 번호 */}
                      <span className="pr__num">{`// ${pad(i + 1)}`}</span>
                      {/* 제목 */}
                      <span className="pr__name">{item.title}</span>
                      {/* 기술 (한 줄) */}
                      <span className="pr__stack">{item.stack.join(' · ') || 'coming soon'}</span>
                    {/* 글자 묶음 끝 */}
                    </span>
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

        {/* 왼쪽 아래 안내 (레퍼런스 SCROLL) */}
        <p className="pr__hint">{'drag() · click()'}</p>

        {/* 상세 패널 (열렸을 때만) */}
        {p && (
          // 상세 전체
          <div ref={detailRef} className="pr__detail" role="dialog" aria-modal="true" aria-label={`${p.title} 상세`}>
            {/* 영상 / 코드리뷰 바꾸기 버튼 (코드리뷰가 있는 프로젝트만) */}
            {p.review && (
              // 버튼 묶음
              <div className="pr__view" role="group" aria-label="보기 방식">
                {/* 영상 보기 */}
                <button type="button" className={view === 'video' ? 'is-on' : ''} aria-pressed={view === 'video'} onClick={() => setView('video')}>video()</button>
                {/* 코드리뷰 보기 */}
                <button type="button" className={view === 'code' ? 'is-on' : ''} aria-pressed={view === 'code'} onClick={() => setView('code')}>code()</button>
              {/* 버튼 묶음 끝 */}
              </div>
            // 조건 끝
            )}

            {/* 왼쪽 패널: 영상(구글 드라이브) 또는 코드리뷰 코드 (1920×1080 비율) */}
            <div className={`pr__panel pr__panel--shot${isCode ? ' is-code' : ''}`}>
              {/* 코드리뷰 화면이면 */}
              {isCode ? (
                // 코드 편집기 모양
                <div className="pr__editor">
                  {/* 위쪽 탭 줄 (파일마다 탭 하나) */}
                  <div className="pr__tabs" role="tablist">
                    {/* 탭마다 버튼 */}
                    {tabs.length ? tabs.map((t) => (
                      // 탭 버튼
                      <button key={t.id} type="button" role="tab" aria-selected={activeTab?.id === t.id} className={activeTab?.id === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)}>{t.name}</button>
                    // 반복 끝 (불러오는 중이면 안내)
                    )) : <span className="pr__tabs-wait">loading…</span>}
                  {/* 탭 줄 끝 */}
                  </div>
                  {/* 코드 창 (안에서 휠 스크롤) */}
                  <div className="pr__code-scroll" data-wheel-free>
                    {/* 색 입힌 코드 */}
                    {activeTab && <CodeView code={activeTab.code} />}
                  {/* 코드 창 끝 */}
                  </div>
                {/* 편집기 끝 */}
                </div>
              // 영상 화면이면
              ) : p.video ? (
                // 구글 드라이브 영상 (프로젝트가 바뀌면 새로 불러와서 이전 영상이 멈춤)
                <iframe key={p.video} className="pr__video" src={p.video} title={`${p.title} 영상`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
              // 영상이 없으면
              ) : (
                // 안내
                <p className="pr__no-video">{'// video coming soon'}</p>
              // 조건 끝
              )}
            {/* 왼쪽 패널 끝 */}
            </div>

            {/* 오른쪽 패널: 제목·소개·내용·링크 (코드리뷰 화면이면 그 탭의 설명 글) */}
            <div className="pr__panel pr__panel--text" data-wheel-free>
              {/* 닫기 버튼 */}
              <button ref={closeRef} type="button" className="pr__close" onClick={() => setOpen(-1)} aria-label="닫기">×</button>
              {/* 코드리뷰 화면이면 설명 글만 */}
              {isCode ? (
                // 설명 묶음
                <>
                  {/* 머리말: 프로젝트 / 파일 이름 */}
                  <p className="pr__label">{`${p.review.toLowerCase()} / ${activeTab?.name ?? '…'}`}</p>
                  {/* 설명 글 */}
                  {activeTab && <ReviewText text={activeTab.description} />}
                {/* 설명 묶음 끝 */}
                </>
              // 영상 화면이면 프로젝트 정보
              ) : (
              <>
              {/* 몇 번째 프로젝트인지 */}
              <p className="pr__label">{`project ${pad(open + 1)} / ${pad(DEV_PROJECTS.length)}`}</p>
              {/* 제목 */}
              <h3 className="pr__d-title">{p.title}</h3>
              {/* 한 줄 소개 */}
              <p className="pr__d-summary">{p.summary}</p>
              {/* 기간·역할 */}
              <dl className="pr__meta">
                {/* 기간 이름 */}
                <dt>period</dt>
                {/* 기간 값 */}
                <dd>{p.period || '—'}</dd>
                {/* 역할 이름 */}
                <dt>role</dt>
                {/* 역할 값 */}
                <dd>{p.role || '—'}</dd>
              {/* 기간·역할 끝 */}
              </dl>
              {/* 기술 태그 */}
              <ul className="pr__tags">
                {/* 기술마다 태그 하나 */}
                {p.stack.length ? p.stack.map((t) => <li key={t}>{t}</li>) : <li>—</li>}
              {/* 태그 끝 */}
              </ul>
              {/* 주요 내용 */}
              <ul className="pr__d-list">
                {/* 내용마다 한 줄 */}
                {p.details.map((t) => <li key={t}>{t}</li>)}
              {/* 내용 끝 */}
              </ul>
              {/* 링크들 (있는 것만) */}
              <p className="pr__links">
                {/* 사이트 */}
                {p.site && <a href={p.site} target="_blank" rel="noreferrer">site ↗</a>}
                {/* 깃허브 */}
                {p.github && <a href={p.github} target="_blank" rel="noreferrer">github ↗</a>}
              {/* 링크 끝 */}
              </p>
              {/* 프로젝트 정보 끝 */}
              </>
              // 조건 끝
              )}
            {/* 오른쪽 패널 끝 */}
            </div>

            {/* 아래 이전/다음 버튼 */}
            <div className="pr__nav">
              {/* 이전 */}
              <button type="button" onClick={() => go(-1)} aria-label="이전 프로젝트">←</button>
              {/* 다음 */}
              <button type="button" onClick={() => go(1)} aria-label="다음 프로젝트">→</button>
            {/* 버튼 끝 */}
            </div>
          {/* 상세 끝 */}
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
