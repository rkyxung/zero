// React 기능 불러오기: useEffect(코드리뷰 불러오기), useRef(요소·값 기억), useState(상태 기억)
import { useEffect, useRef, useState } from 'react';
// 디자이너 프로젝트 목록 (데스크톱과 같은 데이터)
import { DESIGN_PROJECTS } from '../components/Projects/Projects_designer.jsx';
// 개발자 프로젝트 목록 (데스크톱과 같은 데이터·순서)
import { DEV_PROJECTS } from '../components/Projects/Projects_developer.jsx';
// 코드리뷰 파일 불러오기 (src/codeReview/폴더)
import { loadReview } from '../components/Projects/codeReview.js';
// 코드 색칠 보기 / 설명 글 보기 (데스크톱과 같은 부품)
import { CodeView, ReviewText } from '../components/Projects/ReviewView.jsx';
// 썸네일 주소 (이미지가 없으면 영상 썸네일)
import { thumbOf } from '../lib/drive.js';

// 제목 → 주소용 이름 (데스크톱과 같은 규칙)
const slugOf = (t) => t.toLowerCase().replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-|-$/g, '');
// 가로 목록에서 카드 한 칸 간격 (카드 너비 + 사이 여백, px)
const stepOf = (list) => {
  // 첫 카드와 둘째 카드
  const [a, b] = list.children;
  // 둘 사이 거리 (카드가 하나면 너비)
  return b ? b.offsetLeft - a.offsetLeft : a?.offsetWidth || 1;
// 함수 끝
};

// 디자이너 프로젝트: 옆으로 넘기는 카드 + 선택 틀 + 정보
function Designer() {
  // 지금 가운데 카드 번호
  const [idx, setIdx] = useState(0);
  // 재생 중인 카드 번호 (-1이면 없음)
  const [playing, setPlaying] = useState(-1);
  // 지금 프로젝트
  const cur = DESIGN_PROJECTS[idx];

  // 옆으로 넘길 때: 가장 가까운 카드를 지금 카드로
  const onScroll = (e) => {
    // 목록 요소
    const list = e.currentTarget;
    // 가까운 카드 번호 (범위 안으로)
    const i = Math.max(0, Math.min(DESIGN_PROJECTS.length - 1, Math.round(list.scrollLeft / stepOf(list))));
    // 바뀌었으면 갱신 + 재생 멈춤
    if (i !== idx) { setIdx(i); setPlaying(-1); }
  // 함수 끝
  };

  // 화면에 그릴 내용
  return (
    // 묶음
    <>
      {/* 제목 (MY / PROJECTS 오른쪽 정렬) */}
      <h2 className="m-pj__title">MY<span>PROJECTS</span></h2>
      {/* 카드 가로 목록 */}
      <div className="m-pj__list m-snap" onScroll={onScroll}>
        {/* 카드마다 */}
        {DESIGN_PROJECTS.map((p, i) => (
          // 카드 (지금 카드가 아니면 작고 흐리게)
          <div key={p.title} className={`m-pj__card${i === idx ? ' is-on' : ''}${p.empty ? ' is-empty' : ''}`}>
            {/* 썸네일 */}
            {thumbOf(p) && <img src={thumbOf(p)} alt={p.title} />}
            {/* 재생 중이면 영상 (구글 드라이브) */}
            {playing === i && p.video && <iframe className="m-pj__video" src={p.video} title={`${p.title} 영상`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
            {/* 재생 전이면 재생 버튼 */}
            {!p.empty && playing !== i && (
              // 재생 버튼 (지금 카드만 누를 수 있음)
              <button type="button" className="m-pj__play" aria-label={`${p.title} 영상 재생`} disabled={i !== idx} onClick={() => setPlaying(i)}>
                {/* 삼각형 */}
                <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M2 1l13 8-13 8z" /></svg>
              {/* 버튼 끝 */}
              </button>
            )}
            {/* 빈 프로젝트: 데스크톱처럼 파란 선택 틀 + 가운데 + */}
            {p.empty && (
              // 장식 묶음
              <span className="m-pj__next" aria-hidden="true">
                {/* 네 모서리 네모 */}
                <i className="m-pj__h m-pj__h--tl" /><i className="m-pj__h m-pj__h--tr" /><i className="m-pj__h m-pj__h--bl" /><i className="m-pj__h m-pj__h--br" />
                {/* 가운데 + */}
                <i className="m-pj__plus" />
              {/* 장식 끝 */}
              </span>
            )}
            {/* 지금 카드(빈 카드 제외): 피그마 선택 틀 + 크기 태그 */}
            {i === idx && !p.empty && (
              // 선택 틀
              <span className="m-pj__frame" aria-hidden="true">
                {/* 네 모서리 네모 */}
                <i className="m-pj__h m-pj__h--tl" /><i className="m-pj__h m-pj__h--tr" /><i className="m-pj__h m-pj__h--bl" /><i className="m-pj__h m-pj__h--br" />
              {/* 선택 틀 끝 */}
              </span>
            )}
          {/* 카드 끝 */}
          </div>
        ))}
      {/* 목록 끝 */}
      </div>
      {/* 지금 프로젝트 정보 */}
      <div className="m-pj__info">
        {/* 제목 */}
        <h3 className="m-pj__name">{cur.title}</h3>
        {/* 한 줄 소개 */}
        <p className="m-pj__sum">{cur.summary}</p>
        {/* 사용 툴 (사이에 / ) */}
        <p className="m-pj__tools">{cur.tools.join(' / ')}</p>
        {/* 기간 */}
        {cur.period && <p className="m-pj__period">{cur.period}</p>}
      {/* 정보 끝 */}
      </div>
      {/* 아래 점 표시 (지금 카드만 파랑) */}
      <div className="m-pj__dots" aria-hidden="true">{DESIGN_PROJECTS.map((p, i) => <span key={p.title} className={i === idx ? 'is-on' : ''} />)}</div>
    {/* 묶음 끝 */}
    </>
  );
// 디자이너 끝
}

// 개발자 프로젝트: 기울어지는 카드 목록 + 아래에서 올라오는 상세 시트
function Developer() {
  // 가로 스크롤 위치를 카드 단위로 나눈 값 (기울기 계산용)
  const [f, setF] = useState(0);
  // 시트가 열렸는지
  const [open, setOpen] = useState(false);
  // 시트에 보이는 프로젝트 번호
  const [sIdx, setSIdx] = useState(0);
  // 시트 보기 (v 영상 / c 코드)
  const [view, setView] = useState('v');
  // 고른 코드 탭 번호
  const [tab, setTab] = useState(0);
  // 시트 영상이 재생 중인지
  const [play, setPlay] = useState(false);
  // 코드리뷰 탭 목록 (null이면 불러오는 중)
  const [review, setReview] = useState(null);
  // 카드 목록 요소
  const listRef = useRef(null);
  // 시트 본문 요소 (프로젝트를 넘기면 맨 위로)
  const bodyRef = useRef(null);
  // 스크롤 계산을 한 프레임에 한 번만 하기 위한 번호
  const raf = useRef(0);
  // 시트 닫기 타이머
  const closeTimer = useRef(0);
  // 불러온 코드리뷰 보관 (폴더 이름 → 탭 목록)
  const cache = useRef({});
  // 가운데 카드 번호
  const vIdx = Math.max(0, Math.min(DEV_PROJECTS.length - 1, Math.round(f)));
  // 가운데 프로젝트
  const vCur = DEV_PROJECTS[vIdx];
  // 시트 프로젝트
  const sp = DEV_PROJECTS[sIdx];

  // 시트 프로젝트가 바뀌면 코드리뷰 불러오기
  useEffect(() => {
    // 코드리뷰 폴더
    const folder = sp.review;
    // 폴더가 없으면 빈 목록
    if (!folder) { setReview([]); return undefined; }
    // 이미 불러왔으면 그대로
    if (cache.current[folder]) { setReview(cache.current[folder]); return undefined; }
    // 불러오는 중 표시
    setReview(null);
    // 늦게 온 결과 무시용
    let alive = true;
    // 불러오기
    loadReview(folder).then((tabs) => {
      // 보관
      cache.current[folder] = tabs;
      // 아직 같은 프로젝트면 반영
      if (alive) setReview(tabs);
    // 불러오기 끝
    });
    // 정리: 결과 무시
    return () => { alive = false; };
  // 시트 프로젝트가 바뀔 때만
  }, [sp.review]);

  // 정리: 닫기 타이머 취소
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // 카드 목록을 넘길 때: 한 프레임에 한 번만 위치 반영
  const onScroll = (e) => {
    // 목록 요소
    const list = e.currentTarget;
    // 이미 예약됐으면 넘어감
    if (raf.current) return;
    // 다음 프레임에 계산
    raf.current = requestAnimationFrame(() => {
      // 예약 해제
      raf.current = 0;
      // 카드 단위 위치
      setF(list.scrollLeft / stepOf(list));
    // 예약 끝
    });
  // 함수 끝
  };

  // 시트 열기
  const openSheet = (i) => {
    // 이미 열렸으면 무시
    if (open) return;
    // 닫기 타이머 취소
    clearTimeout(closeTimer.current);
    // 프로젝트·보기 초기화
    setSIdx(i); setView('v'); setTab(0); setPlay(false);
    // 열기
    setOpen(true);
  // 함수 끝
  };

  // 시트 닫기 (내려간 뒤 영상 정지)
  const closeSheet = () => {
    // 닫기
    setOpen(false);
    // 내려가는 시간 뒤 영상 정지
    closeTimer.current = setTimeout(() => setPlay(false), 620);
  // 함수 끝
  };

  // 시트 안에서 이전/다음 프로젝트 (끝에서 반대쪽으로 이어짐, 데스크톱처럼 모션 없음)
  const go = (dir) => {
    // 프로젝트 수
    const n = DEV_PROJECTS.length;
    // 다음 번호
    const next = (sIdx + dir + n) % n;
    // 프로젝트·보기 초기화
    setSIdx(next); setView('v'); setTab(0); setPlay(false);
    // 시트 본문 맨 위로
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    // 뒤 카드 목록도 그 카드로 (닫으면 그 카드가 가운데)
    const list = listRef.current;
    // 바로 이동
    if (list) list.scrollLeft = next * stepOf(list);
  // 함수 끝
  };

  // 보기 바꾸기 (영상 ↔ 코드)
  const toggleView = () => {
    // 보기 전환
    setView((v) => (v === 'v' ? 'c' : 'v'));
    // 영상 정지
    setPlay(false);
    // 본문 맨 위로
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  // 함수 끝
  };

  // 지금 코드 탭
  const rv = review && review[tab];
  // 코드 보기인지
  const code = view === 'c';

  // 화면에 그릴 내용
  return (
    // 묶음
    <>
      {/* 시트가 열리면 뒤로 물러나는 목록 영역 */}
      <div className={`m-dv__wrap${open ? ' is-back' : ''}`}>
        {/* 제목 */}
        <h2 className="m-dv__title"><span>{'{'}</span>MY PROJECTS<span>{'}'}</span></h2>
        {/* 카드 가로 목록 (원근) */}
        <div ref={listRef} className="m-dv__list m-snap" onScroll={onScroll}>
          {/* 카드마다 */}
          {DEV_PROJECTS.map((p, i) => {
            // 가운데와의 거리
            const d = i - f;
            // 거리 크기 (최대 2)
            const a = Math.min(Math.abs(d), 2);
            // 카드 버튼 (가운데에서 멀수록 돌아가고 작고 흐려짐)
            return (
              // 카드 버튼
              <button key={p.title} type="button" className="m-dv__card" aria-label={`${p.title} 자세히 보기`} onClick={() => openSheet(i)} style={{ transform: `rotateY(${(Math.max(-2, Math.min(2, d)) * -32).toFixed(1)}deg) scale(${(1 - a * 0.12).toFixed(3)})`, opacity: (1 - a * 0.35).toFixed(2) }}>
                {/* 썸네일 */}
                {thumbOf(p) && <img src={thumbOf(p)} alt="" />}
              {/* 카드 끝 */}
              </button>
            );
          // 반복 끝
          })}
        {/* 목록 끝 */}
        </div>
        {/* 가운데 프로젝트 정보 (데스크톱처럼 번호 없음) */}
        <div className="m-dv__info">
          {/* 제목 */}
          <p className="m-dv__name">{vCur.title}</p>
          {/* 사용 기술 */}
          <p className="m-dv__stack">{vCur.stack.join(' · ')}</p>
          {/* 열기 버튼 */}
          <button type="button" className="m-dv__open" onClick={() => openSheet(vIdx)}>open() →</button>
        {/* 정보 끝 */}
        </div>
        {/* 안내 (데스크톱처럼 위 선 없음, 시트가 열리면 숨김) */}
        <p className="m-dv__hint">swipe() &amp; tap()</p>
      {/* 목록 영역 끝 */}
      </div>

      {/* 상세 시트 (아래에서 올라옴) */}
      <div role="dialog" aria-label={`${sp.title} 상세`} aria-hidden={!open} className={`m-sheet${open ? ' is-open' : ''}`}>
        {/* 윗줄: 왼쪽 코드/영상 버튼 · 가운데 ‹ 이름 › · 오른쪽 닫기 (데스크톱 배치) */}
        <div className="m-sheet__bar">
          {/* 왼쪽 칸 */}
          <div className="m-sheet__side">
            {/* 코드리뷰가 있을 때만 보기 전환 버튼 */}
            {sp.review && <button type="button" className="m-sheet__view" onClick={toggleView}>{code ? 'video()' : 'code()'}</button>}
          {/* 왼쪽 칸 끝 */}
          </div>
          {/* 가운데: 이전 · 경로 · 다음 */}
          <div className="m-sheet__nav">
            {/* 이전 */}
            <button type="button" className="m-sheet__arrow" aria-label="이전 프로젝트" onClick={() => go(-1)}>‹</button>
            {/* 경로 */}
            <span className="m-sheet__crumb">{`project() / ${slugOf(sp.title)}${code ? ' / code' : ''}`}</span>
            {/* 다음 */}
            <button type="button" className="m-sheet__arrow" aria-label="다음 프로젝트" onClick={() => go(1)}>›</button>
          {/* 가운데 끝 */}
          </div>
          {/* 오른쪽 칸: 닫기 */}
          <div className="m-sheet__side m-sheet__side--end">
            {/* 닫기 */}
            <button type="button" className="m-sheet__close" aria-label="닫기" onClick={closeSheet}>×</button>
          {/* 오른쪽 칸 끝 */}
          </div>
        {/* 윗줄 끝 */}
        </div>
        {/* 본문 (세로 스크롤, 스크롤바 숨김) */}
        <div ref={bodyRef} className="m-sheet__body">
          {/* 영상 보기 */}
          {!code && (
            // 영상 칸 (16:9)
            <div className="m-sheet__media">
              {/* 재생 중이면 영상 */}
              {play && sp.video && <iframe src={sp.video} title={`${sp.title} 영상`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
              {/* 재생 전이면 썸네일 + 재생 버튼 */}
              {!play && (
                // 묶음
                <>
                  {/* 썸네일 */}
                  {thumbOf(sp) && <img src={thumbOf(sp)} alt={`${sp.title} 썸네일`} />}
                  {/* 재생 버튼 */}
                  {sp.video && <button type="button" className="m-sheet__play" aria-label="영상 재생" onClick={() => setPlay(true)}><svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M2 1l13 8-13 8z" /></svg></button>}
                {/* 묶음 끝 */}
                </>
              )}
            {/* 영상 칸 끝 */}
            </div>
          )}
          {/* 코드 보기 */}
          {code && (
            // 코드 칸
            <div className="m-sheet__code">
              {/* 불러오는 중 */}
              {review === null && <p className="m-sheet__empty">{'// loading...'}</p>}
              {/* 코드리뷰가 없음 */}
              {review && review.length === 0 && <p className="m-sheet__empty">{'// code review coming soon'}</p>}
              {/* 코드리뷰가 있음 */}
              {rv && (
                // 묶음
                <>
                  {/* 파일 탭 (옆으로 넘김) */}
                  <div className="m-sheet__tabs m-snap" role="tablist" aria-label="코드리뷰 파일">
                    {/* 탭마다 */}
                    {review.map((t, k) => <button key={t.id} type="button" role="tab" aria-selected={k === tab} className={`m-sheet__tab${k === tab ? ' is-on' : ''}`} onClick={() => setTab(k)}>{t.name}</button>)}
                  {/* 탭 끝 */}
                  </div>
                  {/* 코드 (옆으로 스크롤) */}
                  <div className="m-sheet__src"><CodeView code={rv.code} /></div>
                  {/* 설명 */}
                  <div className="m-sheet__desc"><ReviewText text={rv.description} /></div>
                {/* 묶음 끝 */}
                </>
              )}
            {/* 코드 칸 끝 */}
            </div>
          )}
          {/* 프로젝트 설명 (코드리뷰 보기에서는 PC처럼 숨기고 코드리뷰만) */}
          {!code && (
            // 설명 묶음
            <>
            {/* 제목 */}
            <h3 className="m-sheet__title">{sp.title}</h3>
            {/* 한 줄 소개 */}
            <p className="m-sheet__sum">{sp.summary}</p>
            {/* 사용 기술 칩 */}
            <div className="m-sheet__chips">{sp.stack.map((s) => <span key={s}>{s}</span>)}</div>
            {/* 기간·역할 */}
            <div className="m-sheet__meta">
              {/* 기간 */}
              <div><span>period</span><span>{sp.period}</span></div>
              {/* 역할 */}
              <div><span>role</span><span className="m-kr">{sp.role}</span></div>
            {/* 기간·역할 끝 */}
            </div>
            {/* 링크 (데스크톱처럼 github 먼저 얇은 선, site 파랑) */}
            {(sp.github || sp.site) && (
              // 링크 묶음
              <div className="m-sheet__links">
                {/* 깃허브 */}
                {sp.github && <a className="m-sheet__link" href={sp.github} target="_blank" rel="noreferrer">github ↗</a>}
                {/* 사이트 */}
                {sp.site && <a className="m-sheet__link m-sheet__link--main" href={sp.site} target="_blank" rel="noreferrer">site ↗</a>}
              {/* 링크 끝 */}
              </div>
            )}
            {/* 주요 내용 제목 */}
            <p className="m-sheet__built">{'// what I built'}</p>
            {/* 주요 내용 목록 */}
            {(sp.details?.length ? sp.details : ['// 추가 예정']).map((t) => (
              // 한 줄
              <div key={t} className="m-sheet__row"><span>›</span><span>{t}</span></div>
            ))}
            {/* 설명 묶음 끝 */}
            </>
          )}
        {/* 본문 끝 */}
        </div>
      {/* 시트 끝 */}
      </div>
    {/* 묶음 끝 */}
    </>
  );
// 개발자 끝
}

// 모바일 프로젝트 섹션 (2)
export default function MProjects({ mode }) {
  // 화면에 그릴 내용
  return (
    // 섹션
    <section id="m-projects" data-sec="2" aria-label="프로젝트" className={`m-sec m-pj m-pj--${mode}`}>
      {/* 모드별 내용 (모드가 바뀌면 처음 상태로) */}
      {mode === 'developer' ? <Developer /> : <Designer />}
    {/* 섹션 끝 */}
    </section>
  );
// 컴포넌트 끝
}
