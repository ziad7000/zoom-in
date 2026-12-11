import React from 'react';
import { Inbox } from 'lucide-react';

function EmptyState({ icon: Icon = Inbox, title, description, action = null }) {
  return (
    <div className="zi-empty-state">
      <div className="zi-empty-icon" aria-hidden="true">
        <Icon size={22} strokeWidth={1.75} />
      </div>
      <h3 className="zi-empty-title">{title}</h3>
      {description && <p className="zi-empty-desc">{description}</p>}
      {action && <div className="zi-empty-action">{action}</div>}
    </div>
  );
}

export default EmptyState;
