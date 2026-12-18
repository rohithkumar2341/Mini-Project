import React from 'react';

export const PageShell = ({ eyebrow = 'KINETIQ', title, description, action, children }) => {
  return (
    <section className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
            {eyebrow}
          </span>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white mt-0.5">{title}</h1>
          {description && <p className="text-sm text-slate-400 mt-1">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  );
};

export default PageShell;
