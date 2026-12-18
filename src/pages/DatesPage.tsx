import { useParams } from 'react-router-dom';

import DatesTabSlot from '@src/slots/DatesTabSlot';
import CoursePageWrapper from './CoursePageWrapper';

// The dates route's page: the route params go to the tab's slot as props.
const DatesPage = () => {
  const { courseId } = useParams() as { courseId: string };
  return (
    <CoursePageWrapper courseId={courseId} tabSlug="dates">
      <DatesTabSlot courseId={courseId} />
    </CoursePageWrapper>
  );
};

export default DatesPage;
