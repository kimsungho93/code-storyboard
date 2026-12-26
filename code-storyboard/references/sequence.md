# 시퀀스 (`sequence`)

버튼을 누른 뒤 누가 누구에게 무엇을 부탁하고 답하는지, 일어난 순서대로 보여 준다.

## 쓰는 법

- `title`: 24자 이하. 답이나 질문을 쉬운 말로 쓴다.
- `actors`: 2~5명. `name`은 7자 이하다. `role`은 user, screen, server, db, external(다른 시스템) 중 하나다. 서버 안의 클래스는 나누지 말고 "서버" 하나로 쓴다.
- `steps`: 3~10개. 앞 단계의 `to`가 다음 단계의 `from`이 된다. 화면에서 시작해 화면으로 돌아오면 이해하기 쉽다.
- `word`: 말풍선이다. 12자 이하의 대화체로 쓴다. 부탁은 "~해 줘", 대답은 "~했어요".
- `src`: 부탁하는 단계에 넣는다. 되돌아오는 대답에는 없어도 된다.
- `icon`은 빼도 된다. 쓸 수 있는 값: user, screen, server, db, doc, truck, check, stop, box, ask, back, stamp, mail, list, calc.

## 완성된 예시

가상의 코드로 만든 예시다. 내용을 베끼지 말고 형식만 따른다.

```json
{
 "question": "반출 현황에서 조회 누르면 어떻게 돌아가?",
 "root": "src",
 "views": [
  {
   "template": "sequence",
   "title": "조회 버튼을 누르면",
   "actors": [{"role": "user", "name": "사용자"}, {"role": "screen", "name": "화면"}, {"role": "server", "name": "서버"}, {"role": "db", "name": "DB"}],
   "steps": [
    {
     "from": "사용자",
     "to": "화면",
     "word": "12월 것 보여 줘",
     "say": "사용자가 조회 버튼을 눌러요",
     "src": {"file": "front/OutsourcingOutList.tsx", "code": "<button onClick={handleSearch}>조회</button>"}
    },
    {
     "from": "화면",
     "to": "서버",
     "word": "12월 것 주세요",
     "say": "화면이 서버에 부탁해요",
     "src": {"file": "front/OutsourcingOutList.tsx", "code": "await api.get('/outsourcing/out/summary'"}
    },
    {
     "from": "서버",
     "to": "DB",
     "word": "12월 것 찾아 줘",
     "say": "서버가 DB에 물어봐요",
     "src": {"file": "back/OutsourcingService.java", "code": "return mapper.selectOutSummary(fromDate, status);"}
    },
    {"from": "DB", "to": "서버", "word": "여기 두 곳이에요", "say": "DB가 찾아서 건네줘요"},
    {"from": "서버", "to": "화면", "word": "찾았어요", "say": "서버가 화면에 전달해요"},
    {"from": "화면", "to": "사용자", "word": "표로 보여 줄게요", "say": "화면에 표가 나타나요"}
   ]
  }
 ]
}
```
