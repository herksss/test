# 우리산업개발 홈페이지 (고객 협업 프로젝트)

이 폴더는 **고객 계정**으로 배포/푸시한다. 개인 계정(herks82@gmail.com / herkss)의 리소스에 배포하지 말 것.

- GitHub: `git@github.com:herksss/test.git` (main). 로컬 커밋 작성자는 herksss로 설정됨(`.git/config`). 푸시는 SSH 키(herkss, herksss 레포 협업자)로 수행.
- Cloudflare Pages: 프로젝트 `woori-test` → https://woori-test.pages.dev, herks@naver.com 계정.
  계정 ID는 `.env`의 `CLOUDFLARE_ACCOUNT_ID` (gitignore됨). `.env.example` 참고.
- 정적 파일은 `public/`에 둔다.

## 배포 + 커밋 + 푸시 (사용자가 "배포해줘" 하면 확인 없이 진행)
```bash
git add -A && git commit -m "<변경 요약>" && git push
./deploy.sh
```
