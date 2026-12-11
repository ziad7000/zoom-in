import React from 'react';
import { X } from 'lucide-react';

function SkillChip({ skill, matched = false, onRemove = null }) {
  return (
    <span className={`zi-skill-tag${matched ? ' zi-skill-tag-matched' : ''}`}>
      <span>{skill}</span>
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(skill)}
          aria-label={`Remove ${skill}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            background: 'transparent',
            color: 'inherit',
            cursor: 'pointer',
            padding: 0,
            marginLeft: 2
          }}
        >
          <X size={12} strokeWidth={2} />
        </button>
      )}
    </span>
  );
}

export default SkillChip;
