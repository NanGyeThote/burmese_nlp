import type { ReactNode } from 'react';
import { Link, type LinkProps, useLocation } from 'react-router-dom';
import { stageIdForPath } from '../../constants/stageLoader';
import { usePipeline } from '../../context/usePipeline';

interface LoadingLinkProps extends Omit<LinkProps, 'children'> {
  children: ReactNode;
  loadingId?: string;
}

/**
 * A react-router Link that marks itself `.btn-stage-loading` and shows a
 * progress sweep while the stage transition it triggered is active. The
 * transition state lives in PipelineContext so the indicator is tied to the
 * exact clicked control (`loadingId`) rather than every link to the target.
 */
export function LoadingLink({ children, onClick, to, loadingId, className, ...rest }: LoadingLinkProps) {
  const { transition, beginStageTransition } = usePipeline();
  const { pathname } = useLocation();
  const target = typeof to === 'string' ? to : '';
  const buttonId = loadingId ?? `link:${target}`;
  const loading = transition?.loadingButtonId === buttonId;

  return (
    <Link
      {...rest}
      to={to}
      className={`${className ?? ''}${loading ? ' btn-stage-loading' : ''}`.trim()}
      onClick={(event) => {
        beginStageTransition(stageIdForPath(pathname), stageIdForPath(target), buttonId);
        onClick?.(event);
      }}
    >
      {children}
      {loading && <span className="loading-sweep" aria-hidden="true" />}
    </Link>
  );
}
