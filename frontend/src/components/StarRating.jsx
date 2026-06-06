import React, { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * Reusable StarRating component.
 * Can be used as a static display (overall ratings) or as an interactive selector (to submit/update ratings).
 */
const StarRating = ({ rating = 0, onChange, interactive = false, size = 18 }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const activeRating = interactive ? (hoverRating || rating) : rating;

  const handleStarClick = (value) => {
    if (interactive && onChange) {
      onChange(value);
    }
  };

  return (
    <div 
      className={interactive ? 'stars-interactive' : 'stars-display'}
      onMouseLeave={() => interactive && setHoverRating(0)}
    >
      {[1, 2, 3, 4, 5].map((starValue) => {
        // If static display, we round the average rating to highlight closest integer of stars
        const isFilled = starValue <= (interactive ? activeRating : Math.round(activeRating));
        
        return (
          <button
            key={starValue}
            type="button"
            className={`star-btn ${isFilled ? 'filled' : ''}`}
            onClick={() => handleStarClick(starValue)}
            onMouseEnter={() => interactive && setHoverRating(starValue)}
            disabled={!interactive}
            aria-label={`Rate ${starValue} stars`}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
          >
            <Star 
              size={size} 
              fill={isFilled ? 'currentColor' : 'none'} 
              strokeWidth={1.5}
            />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
