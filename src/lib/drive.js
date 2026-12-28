// 구글 드라이브 영상 주소 → 영상 썸네일(첫 화면 미리보기 이미지) 주소
// 예: https://drive.google.com/file/d/파일ID/preview → https://drive.google.com/thumbnail?id=파일ID&sz=w1920
// 영상이 "링크가 있는 모든 사용자" 공유여야 보임
export const driveThumb = (url) => {
  // 주소에서 /d/파일ID/ 부분 찾기
  const id = url?.match(/\/d\/([^/?]+)/)?.[1];
  // 파일 ID가 있으면 썸네일 주소 (가로 1920px 크기), 없으면 null
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1920` : null;
// 함수 끝
};

// public/projectImgs 안 이미지 주소 (배포 경로 /zero/ 포함, 파일 이름의 공백은 주소용 %20으로 바꿈 / &는 그대로 둬야 서버가 찾음)
export const projectImg = (file) => `${import.meta.env.BASE_URL}projectImgs/${encodeURI(file)}`;

// 프로젝트 썸네일: 직접 넣은 이미지가 있으면 그걸, 없으면 영상 썸네일
export const thumbOf = (project) => project.image || driveThumb(project.video);
