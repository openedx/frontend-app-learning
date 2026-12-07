import { Slot } from '@openedx/frontend-base';
import { breakpoints, useWindowSize } from '@openedx/paragon';

import CertificateStatus from '@src/course-home/progress-tab/certificate-status/CertificateStatus';

export const progressTabCertificateStatusSidePanelSlotId = 'org.openedx.frontend.slot.learning.progressTabCertificateStatusSidePanel.v1';

export interface ProgressTabCertificateStatusSidePanelSlotProps {
  courseId: string;
  /**
   * The user ID from the `progress/:targetUserId` route, which course staff use to view one learner's progress.
   * Undefined on the `progress` route.
   */
  targetUserId?: string;
}

const ProgressTabCertificateStatusSidePanelSlot = ({ courseId, targetUserId }: ProgressTabCertificateStatusSidePanelSlotProps) => {
  const windowWidth = useWindowSize().width;
  const wideScreen = (windowWidth ?? 0) >= (breakpoints.large.minWidth ?? 0);
  return (
    <Slot id={progressTabCertificateStatusSidePanelSlotId} courseId={courseId} targetUserId={targetUserId}>
      {windowWidth && wideScreen && <CertificateStatus />}
    </Slot>
  );
};

export default ProgressTabCertificateStatusSidePanelSlot;
