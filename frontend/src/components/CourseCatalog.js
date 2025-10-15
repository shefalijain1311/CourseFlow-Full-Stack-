import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import CourseCard from './CourseCard';

const CourseCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState(new Set());
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const { user } = useAuth();

  useEffect(() => {
    fetchCourses();
    if (user?.id) {
      fetchEnrolledCourses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // pick up navbar search query once when visiting catalog
  useEffect(() => {
    try {
      const q = sessionStorage.getItem('navbar_catalog_query');
      if (q) {
        setQuery(q);
        sessionStorage.removeItem('navbar_catalog_query');
      }
    } catch {}
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/courses');
      if (response.data.success) {
        setCourses(response.data.data);
      } else {
        toast.error('Failed to fetch courses');
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast.error('Error fetching courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledCourses = async () => {
    if (!user?.id) return;

    try {
      const response = await axios.get(`/enrollments/my-courses/${user.id}`);
      if (response.data.success) {
        const enrolledIds = new Set(
          response.data.data.map(item => item.course.id)
        );
        setEnrolledCourses(enrolledIds);
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
    }
  };

  const categories = useMemo(() => {
    const set = new Set();
    courses.forEach((c) => { if (c.category) set.add(c.category); });
    return Array.from(set).sort();
  }, [courses]);

  const filtered = useMemo(() => {
    let list = courses;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(c => (
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        (c.skills || []).some(s => s.toLowerCase().includes(q)) ||
        c.instructor?.toLowerCase().includes(q)
      ));
    }
    if (level) list = list.filter(c => (c.level || '').toLowerCase() === level.toLowerCase());
    if (category) list = list.filter(c => (c.category || '').toLowerCase() === category.toLowerCase());

    switch (sortBy) {
      case 'rating':
        list = [...list].sort((a,b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'reviews':
        list = [...list].sort((a,b) => (b.numReviews || 0) - (a.numReviews || 0));
        break;
      case 'newest':
        list = [...list]; // assuming API sorted by createdAt desc already
        break;
      default:
        break;
    }
    return list;
  }, [courses, query, level, category, sortBy]);

  // Enrollment now handled in details page CTA; catalog is browse-only

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 sticky top-16 z-10 bg-gray-50/90 backdrop-blur supports-[backdrop-filter]:bg-gray-50/60 rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="flex-1">
            <label htmlFor="course-search" className="sr-only">Search courses</label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"></span>
              <input
                id="course-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, skill, or instructor"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <select
                aria-label="Filter by level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="h-10 appearance-none pr-9 pl-3 rounded-lg border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="">All levels</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 pr-2 flex items-center text-gray-400">▾</span>
            </div>
            <div className="relative">
              <select
                aria-label="Filter by category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 appearance-none pr-9 pl-3 rounded-lg border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 pr-2 flex items-center text-gray-400">▾</span>
            </div>
            <div className="relative">
              <select
                aria-label="Sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 appearance-none pr-9 pl-3 rounded-lg border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="relevance">Relevance</option>
                <option value="rating">Top rated</option>
                <option value="reviews">Most reviews</option>
                <option value="newest">Newest</option>
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 pr-2 flex items-center text-gray-400">▾</span>
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No courses available
          </h3>
          <p className="text-gray-600">
            Try adjusting your filters or search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isEnrolled={enrolledCourses.has(course.id)}
              onEnroll={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseCatalog;