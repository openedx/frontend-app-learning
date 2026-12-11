import { type ReactNode } from 'react';

import PageLoading from '../generic/PageLoading';
import { deriveView, type TabStatus } from './utils';

// The loading, error and access states of a tabbed page, shared by the course and the pathway pages. It knows nothing
// of what the page shows: the page hands it its queries and the content to render once they resolve.
export interface TabPageProps<TMetadata> {
  status: TabStatus<TMetadata>;
  // Tells whether the resolved metadata grants access. Pages without an access check omit it.
  hasAccess?: (metadata: TMetadata) => boolean;
  // The page shows itself to a learner denied access. Otherwise it renders nothing for them.
  showWhenDenied?: boolean;
  loadingMessage: string;
  // Shown when a query fails without a detail of its own.
  failureMessage: string;
  // Rendered once loaded, above the content.
  aboveContent?: ReactNode;
  children?: ReactNode;
}

const TabPage = <TMetadata,>({
  status,
  hasAccess,
  showWhenDenied = false,
  loadingMessage,
  failureMessage,
  aboveContent = null,
  children = null,
}: TabPageProps<TMetadata>) => {
  const {
    isPending, isError, isDenied, errorDetails,
  } = deriveView(status, hasAccess);

  if (isDenied && !showWhenDenied) {
    return null;
  }

  // The page renders once metadata resolves without error, and for a denied learner (a failed tab-data query
  // notwithstanding) when the page shows itself to them.
  const shouldRenderContent = !isPending && !isError;

  const renderError = () => {
    const errorMessages = errorDetails?.length ? errorDetails : [failureMessage];
    return (
      <div className="text-center py-5 mx-auto" style={{ maxWidth: '30em' }}>
        {errorMessages.map((errorMessage) => <p key={errorMessage}>{errorMessage}</p>)}
      </div>
    );
  };

  return (
    <>
      {shouldRenderContent && aboveContent}
      {isPending && <PageLoading srMessage={loadingMessage} />}
      {shouldRenderContent && children}
      {isError && renderError()}
    </>
  );
};

export default TabPage;
