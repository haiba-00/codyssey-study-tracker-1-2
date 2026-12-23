import { ActionLink, PageHeading } from '../components/UI';

export default function About() {
  return <><PageHeading eyebrow="ABOUT THE ROOM" title="책갈피 소개" description="나의 독서 기록실을 사용하는 방법입니다."/>
    <article className="panel detail-panel prose"><h2>책갈피는 무엇인가요?</h2>
      <p>책 제목과 저자, 독서 상태, 별점과 감상을 한곳에 기록하는 개인 독서 기록 서비스입니다.</p>
      <h3>기록 관리</h3><p>기록 추가에서 책을 등록하고 목록에서 검색하거나 상태별로 분류할 수 있습니다. 상세 화면에서 수정과 삭제가 가능합니다.</p>
      <h3>저장 방식</h3><p>Firebase 익명 인증으로 발급된 사용자 ID에 연결해 Cloud Firestore에 기록을 저장합니다. 브라우저 데이터를 지우거나 다른 기기를 사용하면 기존 기록에 접근할 수 없습니다.</p>
      <ActionLink to="/books" variant="secondary">기록 목록으로</ActionLink>
    </article></>;
}
