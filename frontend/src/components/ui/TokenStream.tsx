import type { ReactNode } from 'react';

export function TokenStream({ children }: { children: ReactNode }) {
  return <div className="token-stream">{children}</div>;
}
