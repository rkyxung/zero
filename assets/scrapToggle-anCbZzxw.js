var e=`# 스크랩 토글 & 인기글

## 개요
스크랩 버튼을 누르면, 이미 스크랩했는지에 따라 추가와 취소가 한 번의 DB 요청으로 처리되고 스크랩 수도 함께 갱신됩니다. 이 스크랩 수를 기준으로 캠퍼스·공모전 인기글을 보여 줍니다.

## 주요 코드
\`\`\`js
app.post("/campus/:id/scrap", requireAuth, asyncHandler(async (req, res) => {
  const userId = req.session.userId;

  const post = await RecruitmentPost.findOneAndUpdate(
    { _id: req.params.id },
    [
      {
        $set: {
          scrappedBy: {
            $cond: [
              { $in: [userId, "$scrappedBy"] },
              { $setDifference: ["$scrappedBy", [userId]] }, // 이미 있으면 제거
              { $concatArrays: ["$scrappedBy", [userId]] }   // 없으면 추가
            ]
          }
        }
      },
      { $set: { scraps: { $size: "$scrappedBy" } } } // 개수 동기화
    ],
    { new: true }
  );

  if (!post) return res.status(404).json({ success: false, message: "글을 찾을 수 없습니다." });

  const isScrapped = post.scrappedBy.some(id => id.toString() === userId);
  res.json({ success: true, scraps: post.scraps, isScrapped });
}));

// 인기글: 스크랩 2개 이상, 스크랩 → 조회수 → 최신순
const popularCampusRecruit = await RecruitmentPost.find({
  category: { $in: ["project", "study"] },
  scraps: { $gte: 2 }
})
  .populate("writer", "name nickname")
  .sort({ scraps: -1, views: -1, createdAt: -1 })
  .limit(8)
  .lean();
\`\`\`
- 업데이트 파이프라인: \`findOneAndUpdate\`에 집계 파이프라인을 넘겨 \`$in\`으로 스크랩 여부를 확인하고, \`$setDifference\` / \`$concatArrays\`로 제거·추가.
- 개수 동기화: 같은 파이프라인의 다음 단계에서 \`scraps\`를 \`$size: "$scrappedBy"\`로 다시 계산해, 배열과 숫자가 항상 일치.
- 비동기 응답: 결과를 JSON(\`scraps\`, \`isScrapped\`)으로 돌려줘, 새로고침 없이 버튼 상태와 숫자를 갱신.
- 인기글 조회: 스크랩 2개 이상인 글만 골라 스크랩 수 → 조회수 → 최신순으로 정렬하고, 모집글과 팀 구하기 글을 합쳐 표시.

## 기술적 특징
- **한 번에 처리**: 조회한 뒤 수정하는 두 단계가 아니라 하나의 업데이트로 처리해, 여러 사람이 동시에 눌러도 숫자가 어긋나지 않음.
- **병렬 조회**: 메인 화면의 내 글과 스크랩한 글을 \`Promise.all\`로 동시에 불러와 대기 시간 단축.
- **가벼운 조회**: 목록 조회에 \`.lean()\`을 적용해 Mongoose 문서 대신 일반 객체로 받아 렌더링 부담 감소.
`;export{e as default};