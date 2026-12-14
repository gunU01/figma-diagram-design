# figma-diagram-design

Figma 파일 안에 편집 가능한 도식을 만드는 에이전트 스킬입니다. Plugin API(`use_figma`)로 작업합니다.

## 구성

| 파일 | 내용 |
|---|---|
| `SKILL.md` | 작업 규칙: 계획, 복잡도 상한, 색과 레이아웃, 연결선, 시안, 확인, 원본 비교 |
| `scripts/helpers.js` | 번호 배지, 화살표, 연결선(점선), 선 위 라벨, 도넛 코드 조각 |
| `scripts/audit.js` | 글자 겹침, 프레임 이탈, 잘림, 하단 경계, 작은 글씨, 글자 대비 점검(읽기 전용) |

## 설치

Claude Code에서 쓰려면 스킬 폴더에 클론합니다.

```bash
git clone https://github.com/gunU01/figma-diagram-design ~/.claude/skills/figma-diagram-design
```

Figma MCP 서버가 연결되어 있어야 합니다.

## 점검 범위

`audit.js`는 경계 상자와 추정한 배경색으로 판단합니다. 결과는 확인할 후보로 보세요. 연결선 경로, 문구, 사실 여부, 한두 글자만 넘어간 줄은 점검하지 않습니다. 점검을 통과해도 원본보다 낫다는 뜻은 아닙니다.

## 참고

[cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)(MIT)의 접근에서 아이디어를 얻었습니다. 그 저장소는 HTML/SVG 도식용입니다. 이 저장소의 문서와 코드는 Figma용으로 새로 썼습니다.
