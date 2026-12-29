var e=`# 폴더 저장 기능

## 개요
스크랩하거나 좋아요한 글을 내가 만든 폴더에 나눠 담을 수 있습니다. 폴더는 사용자 문서 안에 하위 문서로 저장하고, 저장하기 전에 중복 여부와 스크랩·좋아요 여부를 확인합니다.

## 주요 코드
\`\`\`js
// models/userModel.js
folders: [{
  name: { type: String, required: true, trim: true },
  posts: [{
    postId: { type: mongoose.Schema.Types.ObjectId, required: true },
    postType: { type: String, enum: ['recruit', 'seeking', 'community'], required: true },
    addedAt: { type: Date, default: Date.now },
  }],
}],

// app.js
app.post("/folders/:folderId/posts", requireAuth, asyncHandler(async (req, res) => {
  const userId = req.session.userId;
  const { postId, postType } = req.body;

  if (!['recruit', 'seeking', 'community'].includes(postType)) {
    return res.status(400).json({ success: false, message: "올바른 글 타입이 아닙니다." });
  }

  const user = await User.findById(userId);
  const folder = user.folders.id(req.params.folderId);

  const exists = folder.posts.find(p => p.postId.toString() === postId && p.postType === postType);
  if (exists) {
    return res.status(400).json({ success: false, message: "이미 폴더에 추가된 글입니다." });
  }

  // 스크랩(모집·팀 구하기) 또는 좋아요(커뮤니티)한 글만 추가 가능
  let canAdd = false;
  if (postType === 'recruit') {
    const post = await RecruitmentPost.findById(postId);
    canAdd = post?.scrappedBy.some(id => id.toString() === userId);
  } else if (postType === 'community') {
    const post = await CommunityPost.findById(postId);
    canAdd = post?.likedBy.some(id => id.toString() === userId);
  }
  if (!canAdd) {
    return res.status(400).json({ success: false, message: "스크랩한 글만 폴더에 추가할 수 있습니다." });
  }

  folder.posts.push({ postId, postType, addedAt: new Date() });
  await user.save();
  res.json({ success: true, folder: folder.toObject() });
}));
\`\`\`
- 스키마 설계: User 모델에 \`folders\` 배열을 두고, 폴더마다 \`postId\`·\`postType\`·\`addedAt\`을 가진 \`posts\` 배열을 하위 문서로 정의.
- 입력 검증: \`postType\`을 recruit / seeking / community 세 가지로 제한하고, 잘못된 값이면 400 응답.
- 중복 방지: 같은 \`postId\`와 \`postType\` 조합이 이미 폴더에 있으면 추가하지 않음.
- 저장 조건: 모집·팀 구하기 글은 스크랩한 경우에만, 커뮤니티 글은 좋아요한 경우에만 폴더에 추가 가능.

## 기술적 특징
- **하위 문서 접근**: \`user.folders.id(folderId)\`로 폴더를 바로 찾아 수정하고 \`user.save()\`로 저장.
- **게시글 타입 통합**: \`postType\` 값으로 서로 다른 세 컬렉션의 글을 하나의 폴더에서 함께 관리.
- **상황별 응답**: 실패 이유마다 상태 코드와 메시지를 나눠, 화면에서 사용자에게 이유를 그대로 안내.
`;export{e as default};