import { useParams } from 'react-router-dom';

import ProgressTabSlot from '@src/slots/ProgressTabSlot';
import CoursePageWrapper from './CoursePageWrapper';

// The progress routes' page, with or without a learner to show: the route params go to the tab's slot as props.
const ProgressPage = () => {
  const { courseId, targetUserId } = useParams() as { courseId: string; targetUserId?: string };
  return (
    <CoursePageWrapper courseId={courseId} tabSlug="progress">
      <ProgressTabSlot courseId={courseId} targetUserId={targetUserId} />
    </CoursePageWrapper>
  );
};

export default ProgressPage;
