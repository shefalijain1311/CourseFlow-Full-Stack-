import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const CourseCard = ({ course, isEnrolled, onEnroll }) => {
  const navigate = useNavigate();
  const [isWishlisted, setIsWishlisted] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('wishlist_course_ids') || '[]');
      return saved.includes(course.id);
    } catch {
      return false;
    }
  });
  const getLevelColor = (level) => {
    switch (level) {
      case 'Beginner':
        return 'bg-green-100 text-green-800';
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'Advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const placeholderCover = 'https://images.unsplash.com/photo-1529101091764-c3526daf38fe?q=80&w=1200&auto=format&fit=crop';
  const techCovers = {
    react: 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200&auto=format&fit=crop',
    python: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1200&auto=format&fit=crop',
    data: 'https://images.unsplash.com/photo-1519337265831-281ec6cc8514?q=80&w=1200&auto=format&fit=crop',
    marketing: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?q=80&w=1200&auto=format&fit=crop',
    web: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop',
    ai: 'https://images.unsplash.com/photo-1508341591423-4347099e1f19?q=80&w=1200&auto=format&fit=crop',
    cloud: 'https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=1200&auto=format&fit=crop',
    security: 'https://images.unsplash.com/photo-1556157381-36ea5d0d3d18?q=80&w=1200&auto=format&fit=crop',
    mobile: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1200&auto=format&fit=crop',
    design: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop',
    ux: 'https://images.unsplash.com/photo-1559027615-5a1d0a5d0b2b?q=80&w=1200&auto=format&fit=crop',
    aws: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?q=80&w=1200&auto=format&fit=crop'
  };

  const autoCoverForCourse = (c) => {
    const text = `${c.title} ${c.category || ''}`.toLowerCase();
    if (text.includes('react')) return techCovers.react;
    if (text.includes('python')) return techCovers.python;
    if (text.includes('data')) return techCovers.data;
    if (text.includes('marketing')) return techCovers.marketing;
    if (text.includes('web')) return techCovers.web;
    if (text.includes('ai') || text.includes('machine')) return techCovers.ai;
    if (text.includes('cloud') || text.includes('aws')) return techCovers.cloud;
    if (text.includes('security') || text.includes('cyber')) return techCovers.security;
    if (text.includes('mobile') || text.includes('app')) return techCovers.mobile;
    if (text.includes('design') || text.includes('ux')) return techCovers.ux;
    return placeholderCover;
  };

  const coverSrc = course.imageUrl && course.imageUrl.length > 0 ? course.imageUrl : autoCoverForCourse(course);

  const stars = useMemo(() => {
    const rating = Math.max(0, Math.min(5, Number(course.rating || 0)));
    const full = Math.floor(rating);
    const half = rating - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return {
      full: Array.from({ length: full }),
      half: Array.from({ length: half }),
      empty: Array.from({ length: empty })
    };
  }, [course.rating]);

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted((prev) => {
      const next = !prev;
      try {
        const list = JSON.parse(localStorage.getItem('wishlist_course_ids') || '[]');
        const updated = next ? Array.from(new Set([...list, course.id])) : list.filter((id) => id !== course.id);
        localStorage.setItem('wishlist_course_ids', JSON.stringify(updated));
      } catch {}
      return next;
    });
  };

  const goToDetails = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/courses/${course.id}`);
  };

  return (
    <Link
      to={`/courses/${course.id}`}
      className="group block bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      aria-label={`View details for ${course.title}`}
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={coverSrc}
          alt={course.title}
          className="h-full w-full object-cover transform group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { e.currentTarget.src = placeholderCover; }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-black/0 to-black/0 group-hover:from-black/20 group-hover:via-black/[0.06] group-hover:to-black/[0.10] transition-colors"></div>
        {course.badgeText ? (
          <span className="absolute top-3 right-3 bg-white/95 text-gray-900 text-xs font-semibold px-2 py-1 rounded">
            {course.badgeText}
          </span>
        ) : null}
        {isEnrolled ? (
          <span className="absolute bottom-3 left-3 bg-emerald-600 text-white text-xs font-semibold px-2 py-1 rounded">
            Enrolled
          </span>
        ) : null}
        <button
          onClick={toggleWishlist}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 left-3 rounded-full p-2 transition-colors ${isWishlisted ? 'bg-rose-600 text-white' : 'bg-white/95 text-gray-700 hover:text-rose-600'}`}
        >
          <span role="img" aria-hidden>
            {isWishlisted ? '❤' : '♡'}
          </span>
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="pointer-events-auto flex gap-2 justify-end">
            <button
              onClick={goToDetails}
              className="bg-white/95 hover:bg-white text-gray-900 text-xs font-medium px-3 py-1.5 rounded shadow-sm"
            >
              View details
            </button>
            {!isEnrolled && (
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (onEnroll) onEnroll(course); navigate(`/courses/${course.id}`); }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded shadow-sm"
              >
                Enroll
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="p-4">
        {course.partner && (
          <p className="text-xs text-gray-600 mb-1">{course.partner}</p>
        )}
        <h3 className="text-[17px] leading-6 font-semibold text-gray-900 line-clamp-2 mb-1">{course.title}</h3>
        {course.skills && course.skills.length > 0 && (
          <p className="text-sm text-gray-500 line-clamp-1 mb-3">{course.skills.slice(0,3).join(' • ')}</p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-gray-600 gap-2">
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelColor(course.level)}`}>{course.level}</span>
            <span>• {course.duration}</span>
          </div>
          {typeof course.rating === 'number' && course.rating > 0 && (
            <div className="text-sm text-gray-700 flex items-center gap-1">
              <span className="font-semibold">{Number(course.rating).toFixed(1)}</span>
              <div className="flex items-center text-yellow-500" aria-hidden>
                {stars.full.map((_, i) => (<span key={`f-${i}`}>★</span>))}
                {stars.half.map((_, i) => (<span key={`h-${i}`}>☆</span>))}
                {stars.empty.map((_, i) => (<span key={`e-${i}`}>☆</span>))}
              </div>
              {course.numReviews ? <span className="text-gray-500"> ({Number(course.numReviews).toLocaleString()})</span> : null}
            </div>
          )}
        </div>
        {course.details?.outcomes && course.details.outcomes.length > 0 && (
          <div className="mt-3 hidden md:flex flex-wrap gap-1">
            {course.details.outcomes.slice(0, 3).map((o, idx) => (
              <span key={idx} className="text-[11px] text-gray-600 bg-gray-100 rounded px-2 py-0.5">{o}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
};

export default CourseCard;