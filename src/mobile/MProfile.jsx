// React 기능 불러오기: useState(열린 줄·언어 기억)
import { useState } from 'react';
// 증명사진 (데스크톱과 같은 사진)
import photo from '../assets/images/profile.jpg';
// 프로필 줄 데이터 (데스크톱과 같은 내용: 디자이너 / 개발자 스킬만 다름)
import { ROWS, DEV_ROWS } from '../components/Profile/ProfileRows.jsx';
// 소개 글 (데스크톱과 같은 내용)
import { COPY } from '../pages/Profile.jsx';
// PC 영어 소개 인터랙션 (디자이너: 무작위 글자 타자 효과 / 개발자: 파란 블록이 걷히며 드러남)
import ScrambleText from '../components/Profile/ScrambleText.jsx';
// 개발자 영어 파란 블록 효과
import BlockRevealText from '../components/Profile/BlockRevealText.jsx';

// 줄 항목의 오른쪽 글자 (날짜 / 디자이너 스킬 배지 / 개발자는 // 주석)
const sideOf = (item, dev) => {
  // 날짜가 있으면
  if (item.date) return dev ? `// ${item.date}` : item.date;
  // 날짜가 없으면 비움 (아이콘·배지는 따로 그림)
  return '';
// 함수 끝
};

// 모바일 프로필 (사진·이름·아코디언) + 소개 (KO/EN)
export default function MProfile({ mode }) {
  // 개발자 모드인지
  const dev = mode === 'developer';
  // 열린 줄 번호 (-1이면 모두 닫힘)
  const [open, setOpen] = useState(-1);
  // 소개 언어 (ko / en)
  const [lang, setLang] = useState('ko');
  // 모드별 줄 데이터
  const rows = dev ? DEV_ROWS : ROWS;
  // 모드별 소개 글
  const copy = COPY[mode][lang];

  // 화면에 그릴 내용
  return (
    // 묶음 (섹션 두 개)
    <>
      {/* 프로필 섹션 (1) */}
      <section id="m-profile" data-sec="1" aria-label="프로필" className={`m-sec m-pf m-pf--${mode}`}>
        {/* 큰 글자 A (UI/UX / FRONTEND) */}
        <p className="m-pf__big m-pf__big--a" aria-hidden="true">{dev ? 'FRONTEND' : 'UI/UX'}</p>
        {/* 사진 라벨 */}
        <p className="m-pf__label">{dev ? '<img src="gayoung.jpg" alt="ZERO" />' : 'Frame / zero · 520 x 670'}</p>
        {/* 증명사진 */}
        <img className="m-pf__photo" src={photo} alt="김가영 증명사진" width="321" height="413" />
        {/* 이름 (디자이너) */}
        {!dev && (
          // 이름 묶음
          <div className="m-pf__name">
            {/* 한글 이름 */}
            <p className="m-pf__ko">김가영</p>
            {/* 영문 이름 */}
            <p className="m-pf__en">Kim gayoung</p>
          {/* 이름 묶음 끝 */}
          </div>
        )}
        {/* 이름 (개발자: 코드 한 줄) */}
        {dev && <p className="m-pf__name m-pf__code">const <span>name</span> = “김가영”;</p>}
        {/* 큰 글자 B (INTERACTIVE / {INTERACTIVE}) */}
        <p className="m-pf__big m-pf__big--b" aria-hidden="true">{dev ? '{INTERACTIVE}' : 'INTERACTIVE'}</p>
        {/* 아코디언 줄 */}
        <div className="m-pf__rows">
          {/* 줄마다 */}
          {rows.map((row, i) => (
            // 한 줄
            <div key={row.title} className={`m-pf__row${open === i ? ' is-open' : ''}`}>
              {/* 줄 제목 버튼 (누르면 열림/닫힘) */}
              <button type="button" className="m-pf__head" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {/* 제목 */}
                <span className="m-pf__title">{row.title} )</span>
                {/* 닫혀 있을 때: 첫 항목 미리보기 */}
                {open !== i && <span className="m-pf__preview">{row.items[0].name}</span>}
              {/* 버튼 끝 */}
              </button>
              {/* 열렸을 때: 항목 목록 */}
              {open === i && (
                // 목록
                <div className="m-pf__items">
                  {/* 항목마다 */}
                  {row.items.map((it, k) => (
                    // 항목 한 줄
                    <div key={k} className="m-pf__item">
                      {/* 이름 */}
                      <span>{it.name}</span>
                      {/* 날짜 / 배지 */}
                      {it.date && <span className="m-pf__date">{sideOf(it, dev)}</span>}
                      {/* 스킬 아이콘 이미지 (PC와 같은 피그마 아이콘) */}
                      {it.icon && <img className="m-pf__icon" src={it.icon} alt="" width="26" height="39" />}
                      {/* 아이콘 이미지가 없는 툴은 PC와 같은 색 배지 (Ai / Ps / Ae) */}
                      {it.badge && <span className={`m-pf__badge m-pf__badge--${it.badge.toLowerCase()}`} aria-hidden="true">{it.badge}</span>}
                    {/* 항목 끝 */}
                    </div>
                  ))}
                {/* 목록 끝 */}
                </div>
              )}
            {/* 한 줄 끝 */}
            </div>
          ))}
        {/* 줄 끝 */}
        </div>
      {/* 프로필 섹션 끝 */}
      </section>

      {/* 소개 섹션 (같은 1번) */}
      <section id="m-about" data-sec="1" aria-label="소개" className={`m-sec m-about m-about--${mode}`}>
        {/* 윗줄: 제목 + 언어 버튼 */}
        <div className="m-about__top">
          {/* 제목 */}
          <h2 className="m-about__head">ABOUT</h2>
          {/* 언어 버튼 묶음 */}
          <div className="m-about__langs" role="group" aria-label="소개 언어">
            {/* 한국어 / 영어 */}
            {['ko', 'en'].map((lg) => (
              // 언어 버튼 (지금 언어면 파랑)
              <button key={lg} type="button" aria-pressed={lang === lg} className={`m-about__lang${lang === lg ? ' is-on' : ''}`} onClick={() => setLang(lg)}>{dev ? lg : lg.toUpperCase()}</button>
            ))}
          {/* 버튼 묶음 끝 */}
          </div>
        {/* 윗줄 끝 */}
        </div>
        {/* 한국어 소개 (줄마다 한 문단, 그대로) */}
        {lang === 'ko' && (
          // 한국어 묶음
          <div className="m-about__text m-about__text--ko" lang="ko">
            {/* 문장마다 */}
            {copy.map((line) => <p key={line}>{line}</p>)}
          {/* 한국어 끝 */}
          </div>
        )}
        {/* 영어 소개 (PC와 같은 인터랙션: EN을 누르거나 화면에 들어올 때마다 다시 재생) */}
        {lang === 'en' && (dev
          // 개발자: 파란 블록이 덮였다 걷히며 드러남
          ? <BlockRevealText key={mode} lines={copy} className="m-about__text m-about__text--en" />
          // 디자이너: 무작위 글자가 섞이며 타자 치듯 드러남 (모바일은 왼쪽 → 오른쪽, 위 → 아래)
          : <ScrambleText key={mode} lines={copy} className="m-about__text m-about__text--en" ltr />)}
      {/* 소개 섹션 끝 */}
      </section>
    {/* 묶음 끝 */}
    </>
  );
// 컴포넌트 끝
}
