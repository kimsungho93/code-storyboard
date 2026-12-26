# 영향 범위 (`impact`)

고칠 곳에서 시작해서 함께 바뀌는 곳이 차례로 켜진다.

## 쓰는 법

- `title`: 24자 이하. 답이나 질문을 쉬운 말로 쓴다.
- `target`: 고칠 것이다. `name`은 11자 이하다. `keywords`에는 코드에서 쓰는 이름을 모두 쓴다. 예: DB 이름 `OUT_QTY`, 자바와 화면에서 쓰는 이름 `outQty`. 프로그램이 원본 전체에서 이 이름을 찾아, 도식에 빠진 파일을 알려 준다.
- `columns`: 1~3개. 가까운 것부터 "쿼리", "서버 기능", "화면"처럼 쓴다. `items`는 열마다 1~5개다. 열의 `name`은 7자, `items`는 11자 이하다. 관련이 있어 보이지만 영향이 없는 것도 넣으면 하얗게 남아 "여기는 안전하다"는 것을 보여 준다.
- `links`: 1~14개. `target`의 이름이나 `items`의 이름끼리 잇는다. 연결마다 근거가 필요하다. 코드로 확신할 수 없는 연결에는 `guess`에 이유를 60자 이하로 쓴다. 주황색 점선으로 나온다.
- 이름이 나오지만 영향이 없는 파일은 view에 `"ignore": [{"file": "경로", "why": "이유"}]`로 밝힌다.
- 장면의 문장과 개수는 프로그램이 쓴다. `steps`와 `say`를 쓰지 않는다.

## 완성된 예시

가상의 코드로 만든 예시다. 내용을 베끼지 말고 형식만 따른다.

```json
{
 "question": "반출 수량 컬럼을 바꾸면 어디까지 영향이 가?",
 "root": "src",
 "views": [
  {
   "template": "impact",
   "title": "반출 수량을 고치면?",
   "target": {"name": "반출 수량", "icon": "box", "keywords": ["OUT_QTY", "outQty", "getOutQty"]},
   "columns": [{"name": "쿼리", "items": ["반출 합계", "반출 LOT 찾기", "이력 찾기"]}, {"name": "화면", "items": ["반출 현황", "반입 등록", "LOT 이력"]}],
   "links": [
    {"from": "반출 수량", "to": "반출 합계", "src": {"file": "back/OutsourcingMapper.xml", "code": "SUM(O.OUT_QTY)  AS totalQty"}},
    {"from": "반출 수량", "to": "반출 LOT 찾기", "src": {"file": "back/OutsourcingMapper.xml", "code": "SELECT O.LOT_ID, O.OUT_QTY,"}},
    {"from": "반출 합계", "to": "반출 현황", "src": {"file": "front/OutsourcingOutList.tsx", "code": "await api.get('/outsourcing/out/summary'"}},
    {"from": "반출 LOT 찾기", "to": "반입 등록", "src": {"file": "back/OutsourcingService.java", "code": "int remain = lot.getOutQty() - lot.getInQtySum();"}},
    {"from": "이력 찾기", "to": "LOT 이력", "src": {"file": "front/LotHistory.tsx", "code": "const res = await api.get("}}
   ],
   "ignore": [{"file": "back/OutLot.java", "why": "값을 담기만 하는 파일"}]
  }
 ]
}
```
