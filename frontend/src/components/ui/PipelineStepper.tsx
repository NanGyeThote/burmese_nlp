import { Fragment, type ReactNode } from 'react';
import { Home, Layers3 } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { stageIdForPath } from '../../constants/stageLoader';
import { usePipeline } from '../../context/usePipeline';
import { stages } from '../../constants/stages';

export function PipelineStepper() {
  const { pathname } = useLocation();
  const { transition, beginStageTransition } = usePipeline();
  const activeStageIndex = stages.findIndex((stage) => stage.path === pathname);
  const sourceStageId = stageIdForPath(pathname);

  function stepButtonId(path: string) {
    return `stepper:${path}`;
  }

  function stepLoading(path: string) {
    return transition?.loadingButtonId === stepButtonId(path);
  }

  function handleStepClick(path: string) {
    beginStageTransition(sourceStageId, stageIdForPath(path), stepButtonId(path));
  }

  return (
    <nav className="stepper" aria-label="NLP pipeline stages">
      <StepNavLink
        to="/"
        label="Overview"
        icon={<Home size={12} />}
        loading={stepLoading('/')}
        onClick={() => handleStepClick('/')}
        className=""
      />
      <StepNavLink
        to="/pipeline"
        label="Pipeline"
        icon={<Layers3 size={12} />}
        loading={stepLoading('/pipeline')}
        onClick={() => handleStepClick('/pipeline')}
        className=""
      />
      {stages.map((stage, index) => (
        <Fragment key={stage.path}>
          {index > 0 && <span className={`step-connector${activeStageIndex >= index ? ' complete' : ''}`} aria-hidden="true" />}
          <StepNavLink
            to={stage.path}
            label={stage.short}
            index={index}
            loading={stepLoading(stage.path)}
            onClick={() => handleStepClick(stage.path)}
            className={`stage-step${index < activeStageIndex ? ' complete' : ''}`}
          />
        </Fragment>
      ))}
    </nav>
  );
}

interface StepNavLinkProps {
  to: string;
  label: string;
  icon?: ReactNode;
  index?: number;
  loading: boolean;
  onClick: () => void;
  className: string;
}

function StepNavLink({ to, label, icon, index, loading, onClick, className }: StepNavLinkProps) {
  return (
    <NavLink
      className={({ isActive }) => `step-link${className ? ` ${className}` : ''}${isActive ? ' active' : ''}${loading ? ' btn-stage-loading' : ''}`}
      to={to}
      onClick={onClick}
    >
      {loading
        ? <span className="spinner spinner-sm" />
        : index !== undefined
          ? <span className="step-number">{index + 1}</span>
          : <span className="step-number">{icon}</span>}
      <span>{label}</span>
      {index !== undefined && <span className="sr-only">Stage {index + 1}</span>}
      {loading && <span className="loading-sweep" aria-hidden="true" />}
    </NavLink>
  );
}
