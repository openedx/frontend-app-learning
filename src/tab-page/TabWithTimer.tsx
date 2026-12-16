import { OuterExamTimer } from '@edx/frontend-lib-special-exams';

import SpecialExamsProvider from '@src/generic/special-exams/SpecialExamsProvider';

import CourseTabPage, { type CourseTabPageProps } from './CourseTabPage';

const TabWithTimer = ({ courseId, children, ...rest }: CourseTabPageProps) => (
  <CourseTabPage courseId={courseId} {...rest}>
    {courseId && (
      <SpecialExamsProvider>
        <OuterExamTimer courseId={courseId} />
      </SpecialExamsProvider>
    )}
    {children}
  </CourseTabPage>
);

export default TabWithTimer;
