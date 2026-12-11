import React from 'react';

function CategoryBadge({ category, emphasis = false }) {
  const label = category || 'Other';
  return (
    <span className={`zi-cat-badge${emphasis ? ' zi-cat-accent' : ''}`}>
      {label}
    </span>
  );
}

export default CategoryBadge;
