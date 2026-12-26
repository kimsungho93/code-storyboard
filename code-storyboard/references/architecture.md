# 구조도 (`architecture`)

어떤 시스템이 있고 서로 어떻게 이어져 있는지 보여 준다.

## 쓰는 법

- `title`: 24자 이하. 답이나 질문을 쉬운 말로 쓴다.
- `systems`: 2~6개. 시스템 하나가 카드 하나다. 같은 `role`의 카드는 세로로 쌓이고 db와 external은 같은 열이다. 한 열에는 카드 2개, 두 카드의 항목을 합쳐 6개까지 들어간다. 넘치면 카드를 합치거나 항목을 줄인다. `role`은 user, screen, server, db, external 중 하나이고, 자리는 프로그램이 정한다. 클래스나 파일을 카드로 만들지 않는다.
- `items`: 카드마다 1~5개. `items`는 11자, 카드의 `name`은 7자 이하다. 화면은 메뉴 이름, 서버는 맡은 일, DB는 자료의 한글 이름을 쓴다. 전체에서 이름이 겹치면 안 된다.
- 정해진 때에 도는 작업(배치)은 주석이나 설정에서 실행 시각을 확인하고 쓴다. 매월 1일에 도는 작업을 "월말"이라고 쓰면 틀린 설명이다.
- `links`: 1~12개. `items`의 이름끼리 잇는다. 부탁하는 쪽이 `from`이다. 연결마다 근거가 필요하다.
- `steps`: 2~8개. 첫 단계는 `to`만 쓰고, 다음부터 `links`에 있는 연결을 하나씩 보여 준다. 연결을 모두 보여 줄 필요는 없다.
- `icon`은 빼도 된다. 쓸 수 있는 값: user, screen, server, db, doc, truck, check, stop, box, ask, back, stamp, mail, list, calc.

## 완성된 예시

가상의 코드로 만든 예시다. 내용을 베끼지 말고 형식만 따른다.

```json
{
 "question": "외주관리 시스템 구조를 보여 줘",
 "root": "src",
 "views": [
  {
   "template": "architecture",
   "title": "외주관리는 이렇게 생겼어요",
   "systems": [
    {"role": "screen", "name": "화면", "items": ["반출 현황", "반입 등록", "LOT 이력"]},
    {"role": "server", "name": "서버", "items": ["현황 담당", "반입 담당", "이력 담당"]},
    {"role": "db", "name": "DB", "items": ["반출 기록", "반입 기록", "이력 기록"]}
   ],
   "links": [
    {"from": "반출 현황", "to": "현황 담당", "src": {"file": "front/OutsourcingOutList.tsx", "code": "await api.get('/outsourcing/out/summary'"}},
    {"from": "반입 등록", "to": "반입 담당", "src": {"file": "front/OutsourcingInRegister.tsx", "code": "await api.post('/outsourcing/in'"}},
    {"from": "LOT 이력", "to": "이력 담당", "src": {"file": "front/LotHistory.tsx", "code": "const res = await api.get("}},
    {"from": "현황 담당", "to": "반출 기록", "src": {"file": "back/OutsourcingMapper.xml", "code": "FROM TB_OUT_LOT O"}},
    {"from": "반입 담당", "to": "반입 기록", "src": {"file": "back/OutsourcingMapper.xml", "code": "INSERT INTO TB_IN_LOT"}},
    {"from": "이력 담당", "to": "이력 기록", "src": {"file": "back/OutsourcingMapper.xml", "code": "FROM TB_LOT_HISTORY H"}}
   ],
   "steps": [
    {"to": "반입 등록", "say": "사람은 화면만 봐요"},
    {"from": "반입 등록", "to": "반입 담당", "say": "화면이 서버에 부탁해요"},
    {"from": "반입 담당", "to": "반입 기록", "icon": "box", "say": "서버가 DB에 적어 둬요"}
   ]
  }
 ]
}
```
