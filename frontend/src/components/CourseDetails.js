import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const tabs = [
  { id: 'about', label: 'About' },
  { id: 'outcomes', label: 'Outcomes' },
  { id: 'courses', label: 'Courses' },
  { id: 'reviews', label: 'Reviews' },
];

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (tabs.some(t => t.id === hash)) setActiveTab(hash);
  }, []);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await axios.get(`/courses/${id}`);
        if (res.data.success) setCourse(res.data.data);
        else toast.error('Course not found');
      } catch (e) {
        toast.error('Failed to load course');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  useEffect(() => {
    const fetchEnrollment = async () => {
      if (!user?.id) return;
      try {
        const resp = await axios.get(`/enrollments/my-courses/${user.id}`);
        const setIds = new Set((resp.data?.data || []).map((it) => it.course.id));
        setIsEnrolled(setIds.has(id));
      } catch (_) {}
    };
    fetchEnrollment();
  }, [id, user?.id]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('wishlist_course_ids') || '[]');
      setWishlisted(saved.includes(id));
    } catch {}
  }, [id]);

  const onSelectTab = (tabId) => {
    setActiveTab(tabId);
    navigate(`#${tabId}`, { replace: true });
  };

  const handleEnroll = async () => {
    if (!user?.id) {
      toast.error('Please log in to enroll');
      return;
    }
    try {
      const response = await axios.post('/enrollments', { userId: user.id, courseId: course.id });
      if (response.data.success) {
        toast.success('Enrolled successfully');
        setIsEnrolled(true);
      }
      else toast.error(response.data.message || 'Enrollment failed');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error enrolling');
    }
  };

  const toggleWishlist = () => {
    try {
      const list = JSON.parse(localStorage.getItem('wishlist_course_ids') || '[]');
      const exists = list.includes(id);
      const updated = exists ? list.filter((x) => x !== id) : Array.from(new Set([...list, id]));
      localStorage.setItem('wishlist_course_ids', JSON.stringify(updated));
      setWishlisted(!exists);
      toast.success(exists ? 'Removed from wishlist' : 'Added to wishlist');
    } catch {
      setWishlisted((v) => !v);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Course link copied');
    } catch {
      toast.info('Unable to copy link');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (!course) return null;

  const placeholderCover = 'https://images.unsplash.com/photo-1529101091764-c3526daf38fe?q=80&w=1200&auto=format&fit=crop';
  const coverSrc = course.imageUrl && course.imageUrl.length > 0 ? course.imageUrl : placeholderCover;

  return (
    <div className="bg-white">
      {/* Visual hero with teal gradient overlay */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-500 opacity-90"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 relative">
          <div className="h-44 sm:h-56 md:h-64 w-full rounded-xl overflow-hidden border border-teal-700/20 shadow-soft">
            <img
              src={coverSrc}
              alt={`${course.title} cover`}
              className="w-full h-full object-cover opacity-80 mix-blend-luminosity"
              onError={(e) => { e.currentTarget.src = placeholderCover; }}
            />
          </div>
        </div>
      </div>
      {/* Content */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            <p className="text-sm text-gray-600 mb-2">{course.partner}</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">{course.title}</h1>
            <div className="flex items-center gap-3 text-gray-700 mb-6">
              {course.rating ? (
                <span className="font-semibold">{course.rating.toFixed(1)}</span>
              ) : null}
              {course.numReviews ? (
                <span className="text-gray-500">({course.numReviews.toLocaleString()} reviews)</span>
              ) : null}
              <span className="text-gray-400">•</span>
              <span className="text-gray-700">{course.level}</span>
              <span className="text-gray-400">•</span>
              <span className="text-gray-700">{course.duration}</span>
              <span className="ml-auto"></span>
              <button onClick={toggleWishlist} className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${wishlisted ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-gray-700 border-gray-300 hover:text-rose-600'}`}>
                {wishlisted ? 'Wishlisted ❤' : 'Add to Wishlist ♡'}
              </button>
              <button onClick={copyLink} className="px-3 py-1.5 rounded-md text-sm font-medium border border-gray-300 bg-white text-gray-700 hover:text-teal-700">
                Share Link
              </button>
            </div>
            {/* Tabs */}
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex gap-6" aria-label="Tabs">
                {tabs.map(t => (
                  <button key={t.id} onClick={() => onSelectTab(t.id)} className={`whitespace-nowrap pb-3 border-b-2 text-sm font-medium transition-colors ${activeTab===t.id ? 'border-teal-600 text-teal-700' : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'}`}>
                    {t.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="py-6">
              {activeTab === 'about' && (
                <div className="max-w-none">
                  <p className="text-gray-700 leading-7 mb-6">{course.details?.about || course.description}</p>

                  {/* What you'll learn */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">What you'll learn</h3>
                  <div className="grid sm:grid-cols-2 gap-3 mb-8">
                    {(course.details?.outcomes || []).map((o, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-white hover:border-teal-300/60 hover:bg-teal-50 transition-colors">
                        <span className="mt-1 text-teal-600">✓</span>
                        <span className="text-gray-800">{o}</span>
                      </div>
                    ))}
                    {(!course.details?.outcomes || course.details.outcomes.length===0) && (
                      <p className="text-gray-600">Learning outcomes will be added soon.</p>
                    )}
                  </div>

                  {/* Skills you'll gain */}
                  {course.skills?.length ? (
                    <>
                      <h3 className="text-xl font-semibold text-gray-900 mb-3">Skills you'll gain</h3>
                      <div className="flex flex-wrap gap-2 mb-8">
                        {course.skills.map((s, i) => (
                          <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{s}</span>
                        ))}
                      </div>
                    </>
                  ) : null}

                  {/* Details to know */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Details to know</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-lg border border-gray-200 p-4 bg-white">
                      <div className="text-2xl mb-2">🔗</div>
                      <p className="font-medium text-gray-900">Shareable certificate</p>
                      <p className="text-sm text-gray-600">Add to your LinkedIn profile</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4 bg-white">
                      <div className="text-2xl mb-2">📝</div>
                      <p className="font-medium text-gray-900">Assessments</p>
                      <p className="text-sm text-gray-600">Quizzes and hands-on projects</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4 bg-white">
                      <div className="text-2xl mb-2">🌐</div>
                      <p className="font-medium text-gray-900">Taught in English</p>
                      <p className="text-sm text-gray-600">Subtitles available</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4 bg-white">
                      <div className="text-2xl mb-2">⏱️</div>
                      <p className="font-medium text-gray-900">Flexible schedule</p>
                      <p className="text-sm text-gray-600">Learn at your own pace</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'outcomes' && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Build your subject-matter expertise</h3>
                  <ul className="list-disc pl-6 space-y-2 mb-8 text-gray-800">
                    <li>Learn new concepts from industry experts</li>
                    <li>Gain a foundational understanding of a subject or tool</li>
                    <li>Develop job-relevant skills with hands-on projects</li>
                    <li>Earn a shareable career certificate</li>
                  </ul>

                  <h3 className="text-xl font-semibold text-gray-900 mb-2">There are {course.details?.courses?.length || 0} modules in this course</h3>
                  <p className="text-gray-700">{course.description}</p>
                </div>
              )}

              {activeTab === 'courses' && (
                <div className="space-y-4">
                  {(course.details?.courses || []).map((c, i) => (
                    <details key={i} className="border border-gray-200 rounded-lg p-4 group open:bg-teal-50">
                      <summary className="cursor-pointer flex items-center justify-between font-semibold text-gray-900 list-none">
                        <span>{c.title}</span>
                        <span className="text-sm text-gray-500">
                          {c.duration || ''}
                        </span>
                      </summary>
                      <p className="text-gray-700 mt-2">{c.description}</p>
                    </details>
                  ))}
                  {(!course.details?.courses || course.details.courses.length===0) && <p className="text-gray-600">Course list coming soon.</p>}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left: summary and distribution */}
                  <div className="lg:col-span-1">
                    <div className="rounded-xl border border-gray-200 p-5 bg-white">
                      <div className="flex items-center gap-2 text-2xl text-gray-900 mb-2">
                        <span className="text-teal-600">★</span>
                        <span className="font-semibold">{(course.rating || 4.6).toFixed(1)}</span>
                        <span className="text-gray-500 text-base">({(course.numReviews || 1000).toLocaleString()} reviews)</span>
                      </div>
                      {[5,4,3,2,1].map((star) => {
                        const ratio = Math.max(0, Math.min(1, (course.rating ? (star <= Math.round(course.rating) ? 0.2 + (star===5?0.5:star===4?0.2:0.05) : 0.05) : (star===5?0.72:star===4?0.21:star===3?0.04:star===2?0.02:0.01))));
                        return (
                          <div key={star} className="flex items-center gap-3 py-1">
                            <span className="w-10 text-sm text-gray-700">{star} {star===1?'star':'stars'}</span>
                            <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div className="bg-teal-600 h-2" style={{ width: `${ratio*100}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {/* Right: review cards */}
                  <div className="lg:col-span-2 space-y-4">
                    {(course.details?.testimonials || []).map((t, i) => (
                      <div key={i} className="rounded-xl border border-gray-200 p-5 bg-white hover:shadow-soft transition-shadow">
                        <div className="flex items-center gap-2 text-yellow-500 mb-1" aria-label="rating">
                          {'★★★★★'.slice(0, 4)}
                        </div>
                        <p className="text-gray-800">{t.quote}</p>
                        <p className="text-sm text-gray-600 mt-2">— {t.name}{t.role ? `, ${t.role}` : ''}</p>
                      </div>
                    ))}
                    {(!course.details?.testimonials || course.details.testimonials.length===0) && <p className="text-gray-600">No reviews yet.</p>}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right rail */}
          <aside className="lg:col-span-4">
            <div className="border border-gray-200 rounded-xl overflow-hidden sticky top-6">
              <div className="h-40 bg-gray-100 overflow-hidden">
                <img
                  src={coverSrc}
                  alt={course.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.src = placeholderCover; }}
                />
              </div>
              <div className="p-5 space-y-4">
                <button
                  onClick={handleEnroll}
                  disabled={isEnrolled}
                  className={`w-full rounded-md py-2.5 font-medium ${isEnrolled ? 'bg-gray-300 text-gray-700 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700 text-white'}`}
                >
                  {isEnrolled ? 'Enrolled' : 'Enroll'}
                </button>
                <div className="text-sm text-gray-700 space-y-2">
                  <div><span className="font-medium">Level:</span> {course.level}</div>
                  <div><span className="font-medium">Duration:</span> {course.duration}</div>
                  {course.skills?.length ? (
                    <div>
                      <span className="font-medium">Skills you'll gain:</span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {course.skills.map((s, i) => (
                          <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{s}</span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;


