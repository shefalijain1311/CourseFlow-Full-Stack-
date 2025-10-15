import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) {
      fetchEnrolledCourses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const fetchEnrolledCourses = async () => {
    if (!user?.id) return;

    try {
      const response = await axios.get(`/enrollments/my-courses/${user.id}`);
      if (response.data.success) {
        setEnrolledCourses(response.data.data);
      } else {
        toast.error('Failed to fetch enrolled courses');
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      toast.error('Error fetching enrolled courses');
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (courseId, progress) => {
    if (!user?.id) return;
    const clamped = Math.max(0, Math.min(100, Number(progress)));
    try {
      await axios.patch(`/enrollments/${user.id}/${courseId}`, { progress: clamped });
      setEnrolledCourses((prev) => prev.map((it) => it.course.id === courseId ? { ...it, enrollment: { ...it.enrollment, progress: clamped } } : it));
    } catch (e) {
      toast.error('Failed to update progress');
    }
  };

  const updateStatus = async (courseId, status) => {
    if (!user?.id) return;
    try {
      await axios.patch(`/enrollments/${user.id}/${courseId}`, { status });
      setEnrolledCourses((prev) => prev.map((it) => it.course.id === courseId ? { ...it, enrollment: { ...it.enrollment, status } } : it));
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const filtered = useMemo(() => {
    let list = enrolledCourses;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((i) => (
        i.course.title?.toLowerCase().includes(q) ||
        i.course.instructor?.toLowerCase().includes(q) ||
        (i.course.skills || []).some((s) => s.toLowerCase().includes(q))
      ));
    }
    if (statusFilter !== 'all') list = list.filter((i) => i.enrollment.status === statusFilter);
    switch (sortBy) {
      case 'progress':
        return [...list].sort((a, b) => (b.enrollment.progress || 0) - (a.enrollment.progress || 0));
      case 'alpha':
        return [...list].sort((a, b) => a.course.title.localeCompare(b.course.title));
      case 'recent':
      default:
        return [...list];
    }
  }, [enrolledCourses, query, statusFilter, sortBy]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'enrolled':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'dropped':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          My Learning Dashboard
        </h1>
        <p className="text-gray-600">
          Welcome back, {user?.name}! Here are your enrolled courses.
        </p>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Total Enrolled
          </h3>
          <p className="text-3xl font-bold text-blue-600">
            {enrolledCourses.length}
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            In Progress
          </h3>
          <p className="text-3xl font-bold text-yellow-600">
            {enrolledCourses.filter(item => item.enrollment.status === 'enrolled').length}
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Completed
          </h3>
          <p className="text-3xl font-bold text-green-600">
            {enrolledCourses.filter(item => item.enrollment.status === 'completed').length}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-6 sticky top-16 z-10 bg-gray-50/90 backdrop-blur supports-[backdrop-filter]:bg-gray-50/60 rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="flex-1">
            <label htmlFor="dashboard-search" className="sr-only">Search enrolled</label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"></span>
              <input
                id="dashboard-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by course title, instructor, or skill"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 appearance-none pr-9 pl-3 rounded-lg border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="all">All statuses</option>
                <option value="enrolled">In Progress</option>
                <option value="completed">Completed</option>
                <option value="dropped">Dropped</option>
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
                <option value="recent">Most recent</option>
                <option value="progress">Highest progress</option>
                <option value="alpha">A–Z</option>
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 pr-2 flex items-center text-gray-400">▾</span>
            </div>
          </div>
        </div>
      </div>

      {/* Enrolled Courses Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            My Enrolled Courses
          </h2>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No enrolled courses yet
            </h3>
            <p className="text-gray-600 mb-4">
              Start your learning journey by enrolling in courses from our catalog.
            </p>
            <a
              href="/courses"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Browse Courses
            </a>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filtered.map((item, index) => (
              <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-medium text-gray-900">
                    {item.course.title}
                  </h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.enrollment.status)}`}>
                    {item.enrollment.status.charAt(0).toUpperCase() + item.enrollment.status.slice(1)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Instructor</p>
                    <p className="font-medium">{item.course.instructor}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="font-medium">{item.course.duration}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Enrolled Date</p>
                    <p className="font-medium">{formatDate(item.enrollment.enrolledAt)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Progress</p>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={item.enrollment.progress}
                        onChange={(e) => updateProgress(item.course.id, e.target.value)}
                        className="flex-1 accent-blue-600"
                      />
                      <span className="text-sm font-medium w-12 text-right">{item.enrollment.progress}%</span>
                    </div>
                  </div>
                </div>

                {item.course.description && (
                  <p className="text-gray-700 text-sm mb-4">
                    {item.course.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 justify-between items-center">
                  <div className="text-sm text-gray-500">Course ID: {item.course.id}</div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Update status"
                      value={item.enrollment.status}
                      onChange={(e) => updateStatus(item.course.id, e.target.value)}
                      className="rounded-md border-gray-300 text-sm focus:ring-blue-600 focus:border-blue-600"
                    >
                      <option value="enrolled">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="dropped">Dropped</option>
                    </select>
                    <a href={`/courses/${item.course.id}`} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                      Continue Learning
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;