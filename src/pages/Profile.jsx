// 프로필 스타일 불러오기
import '../../styles/profile.scss';
// 증명사진 (피그마 증명사진 1)
import photo from '../assets/images/profile.jpg';
// 오른쪽 표 (마우스 올리면 티커, 클릭하면 펼침)
import ProfileRows from '../components/Profile/ProfileRows.jsx';
// 영어 소개 글 (화면에 보이면 타자 치듯 드러남)
import ScrambleText from '../components/Profile/ScrambleText.jsx';
// 개발자 영어 소개 글 (파란 블록이 걷히며 드러남, tucciostudio 참고)
import BlockRevealText from '../components/Profile/BlockRevealText.jsx';

// 모드별 글 내용 (피그마 Profile_designer 108:7654 / Profile_developer 108:7768 그대로)
export const COPY = {
  // 디자이너
  designer: {
    // 한국어 소개 (줄마다)
    ko: [
      '보기 좋은 화면을 넘어, 기억에 남는 경험을 디자인하고 싶습니다.', // 소개 문장 한 줄
      '화면 앞에 선 사람이 무엇을 먼저 보고, 어디서 머물고, 무엇을 기억하게 될지. 저는 그 순간들을 설계하는 디자이너가 목표입니다.', // 소개 문장 한 줄
      '글자의 크기와 간격, 화면이 이어지는 순서처럼 사소한 디테일들이 모여 하나의 큰 경험이 된다는 걸 더 깊이 배우고자 합니다.', // 소개 문장 한 줄
      '그리고 누구나 편하게 읽고 쓸 수 있는 화면을 고민하고, 직접 코드로 구현할 수 있다는 점을 살려', // 소개 문장 한 줄
      '머릿속에 그린 경험이 실제 화면에서도 그대로 느껴지게 만들겠습니다.', // 소개 문장 한 줄
    // 한국어 끝
    ],
    // 영어 소개 (줄마다)
    en: [
      'Beyond screens that look good, I want to design experiences people remember.', // 소개 문장 한 줄
      'What someone sees first, where they pause, what they take away. My goal is to shape those moments.', // 소개 문장 한 줄
      'I aim to learn how small details, like type size and spacing or the flow between screens, add up to one larger experience.', // 소개 문장 한 줄
      "I'll think about screens anyone can read and use with ease, and by building them in code myself,", // 소개 문장 한 줄
      'make what I imagine feel the same on the actual screen.', // 소개 문장 한 줄
    // 영어 끝
    ],
  // 디자이너 끝
  },
  // 개발자
  developer: {
    // 한국어 소개 (줄마다)
    ko: [
      '보이는 화면을 넘어, 끝까지 작동하는 구조를 만듭니다.', // 소개 문장 한 줄
      '처음 만든 화면이 실제로 움직이는 걸 본 순간 디자인을 코드로 옮기는 일에 빠졌고,', // 소개 문장 한 줄
      '그때부터 사용자가 직접 체험하고 몰입할 수 있는 웹을 구현해 왔습니다.', // 소개 문장 한 줄
      '오류를 마주하면 지우고 넘어가기보다, 이유를 납득할 때까지 원리를 추적하며', // 소개 문장 한 줄
      '문제를 끝까지 파고드는 개발자로 성장하고 있습니다.', // 소개 문장 한 줄
    // 한국어 끝
    ],
    // 영어 소개 (줄마다)
    en: [
      "Beyond what's on screen, I build the structure that keeps things working.", // 소개 문장 한 줄
      'The moment I saw my first screen actually move, I fell for turning design into code,', // 소개 문장 한 줄
      "and since then I've been building web experiences people can try for themselves and get absorbed in.", // 소개 문장 한 줄
      "When something breaks, I don't just clear the error. I trace the cause until it makes sense.", // 소개 문장 한 줄
      "That's how I'm growing into a front-end developer who sees every problem through.", // 소개 문장 한 줄
    // 영어 끝
    ],
  // 개발자 끝
  },
// 글 끝
};

// 프로필 섹션 (0, 1)
// mode: 'designer' 또는 'developer' (App.jsx의 페이지 전체 모드)
export default function Profile({ mode = 'designer' }) {
  // 개발자 모드인지
  const dev = mode === 'developer';
  // 이 모드의 글
  const copy = COPY[mode];

  // 화면에 그릴 내용 반환
  return (
    // 프로필 섹션 전체 (메뉴 PROFILE 이동 위치, 화면 두 개 높이: 1 = 사진·표 / 2 = ABOUT)
    <section id="profile" className={`profile profile--${mode}`}>
      {/* 왼쪽 위 좌표 라벨은 화면에 고정된 components/Nav.jsx의 nav-coord가 보여줌 */}

      {/* 뒤에 깔린 큰 그라데이션 글자 두 개 (디자이너: UI/UX · INTERACTIVE / 개발자: FRONTEND · {INTERACTIVE}) */}
      <div className="profile__word profile__word--1" aria-hidden="true" />
      {/* 두 번째 큰 글자 */}
      <div className="profile__word profile__word--2" aria-hidden="true" />

      {/* 증명사진 + 위쪽 작은 라벨 */}
      <figure className="profile__photo">
        {/* 사진 위 라벨 (디자이너: 피그마 프레임 이름 / 개발자: img 태그) */}
        <figcaption className="profile__photo-label">{dev ? '<img src="gayoung.jpg" alt="ZERO" />' : 'Frame / zero ·  520 x 670'}</figcaption>
        {/* 사진 (321 × 413) */}
        <img src={photo} alt="김가영 증명사진" width="321" height="413" />
      {/* 사진 끝 */}
      </figure>

      {/* 이름표 (디자이너: 김가영 + Kim gayoung / 개발자: const name = "김가영";) */}
      {dev ? (
        // 개발자 이름표
        <p className="profile__name">
          {/* const */}
          {'const '}
          {/* 파란 변수 이름 */}
          <span className="profile__name-var">name</span>
          {/* 값 */}
          {' = “김가영”;'}
        {/* 이름표 끝 */}
        </p>
      // 디자이너 이름표
      ) : (
        // 한글 이름 + 영문 이름
        <>
          {/* 한글 이름 (배경 박스) */}
          <p className="profile__name">김가영</p>
          {/* 영문 이름 */}
          <p className="profile__name-en">Kim gayoung</p>
        {/* 묶음 끝 */}
        </>
      // 분기 끝
      )}

      {/* 오른쪽 표 */}
      <ProfileRows mode={mode} />

      {/* 두 번째 화면: ABOUT 소개 (피그마 Profile_designer2) */}
      <div className="profile__about">
        {/* ABOUT 제목 */}
        <h2 className="profile__about-title">ABOUT</h2>
        {/* 한국어 소개 (줄마다 줄바꿈) */}
        <p className="profile__about-ko">
          {/* 줄마다 */}
          {copy.ko.map((line, i) => (
            // 줄 하나
            <span key={i} className="profile__about-line">{line}</span>
          // 반복 끝
          ))}
        {/* 한국어 끝 */}
        </p>
        {/* 영어 소개 (개발자: 파란 블록 / 디자이너: 타자 효과, 모드가 바뀌면 새로 만들어서 다시 나옴) */}
        {dev
          // 개발자: 파란 블록이 걷히며 드러남
          ? <BlockRevealText key={mode} lines={copy.en} className="profile__about-en" />
          // 디자이너: 무작위 글자가 섞이며 타자 치듯 드러남
          : <ScrambleText key={mode} lines={copy.en} className="profile__about-en" />}
      {/* 소개 끝 */}
      </div>
    {/* 프로필 섹션 끝 */}
    </section>
  // 반환 끝
  );
// 컴포넌트 끝
}
