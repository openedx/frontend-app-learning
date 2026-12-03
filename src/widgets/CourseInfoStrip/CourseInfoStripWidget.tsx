import { useParams } from 'react-router-dom';

import { useCourseHomeMeta } from '@src/course-home/data/apiHooks';
import CourseInfoStripSlot from '@src/slots/CourseInfoStripSlot';

const CourseInfoStripWidget = () => {
  const { courseId } = useParams();
  const { data } = useCourseHomeMeta(courseId, { enabled: false });

  if (!data?.courseAccess?.hasAccess) {
    return null;
  }

  return <CourseInfoStripSlot courseId={courseId} />;
};

export default CourseInfoStripWidget;
