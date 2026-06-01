import React, { useState } from 'react';

const StarRating = ({ value, onChange, readonly = false, size = 'normal' }) => {
  const [hover, setHover] = useState(0);
  const display = hover || value || 0;

  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star${display >= star ? ' filled' : ''}${!readonly ? ' interactive' : ''}`}
          style={{ fontSize: size === 'large' ? '1.4rem' : '1.1rem' }}
          onClick={() => !readonly && onChange && onChange(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
        >
          ★
        </span>
      ))}
    </span>
  );
};

export default StarRating;
