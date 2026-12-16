import { useParams } from 'react-router-dom';

import LiveTabSlot from '@src/slots/LiveTabSlot';
import CoursePageWrapper from './CoursePageWrapper';

// The live route's page: the route params go to the tab's slot as props.
const LivePage = () => {
  const { courseId } = useParams() as { courseId: string };
  return (
    <CoursePageWrapper courseId={courseId} tabSlug="lti_live">
      <LiveTabSlot courseId={courseId} />
    </CoursePageWrapper>
  );
};

export default LivePage;
