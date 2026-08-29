import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Upload, ArrowLeft } from 'lucide-react';

export default function ResourceUploadPage() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'PDF',
    course: '',
    fileUrl: '',
    downloadUrl: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch available courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses');
        setCourses(res.data);
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Validation
      if (!form.title.trim()) {
        throw new Error('Please enter a resource title');
      }
      if (!form.type) {
        throw new Error('Please select a resource type');
      }
      if (!form.course) {
        throw new Error('Please select a course');
      }
      if (!form.fileUrl && !form.downloadUrl) {
        throw new Error('Please provide a file URL or download link');
      }

      // Submit resource
      const response = await api.post('/resources', {
        title: form.title,
        description: form.description,
        type: form.type,
        course: form.course,
        fileUrl: form.fileUrl || form.downloadUrl,
        downloadUrl: form.downloadUrl || form.fileUrl,
      });

      setSuccess('Resource uploaded successfully!');
      setForm({
        title: '',
        description: '',
        type: 'PDF',
        course: '',
        fileUrl: '',
        downloadUrl: '',
      });

      // Navigate to resources page after 2 seconds
      setTimeout(() => {
        navigate('/resources');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.msg || err.message || 'Failed to upload resource');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div>Please log in to upload resources</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 flex items-center gap-2">
        <button
          onClick={() => navigate('/resources')}
          className="flex items-center gap-2 text-teal-600 hover:text-teal-700"
        >
          <ArrowLeft size={20} />
          Back to Resources
        </button>
      </div>

      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-950">
            <Upload size={28} className="text-teal-700" />
            Upload Resource
          </h1>
          <p className="mt-2 text-slate-600">Share your study materials with the EduShare community</p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-50 border border-green-200 p-4 text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Resource Title *
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Introduction to React Hooks"
              className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-teal-500"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your resource..."
              rows="4"
              className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-teal-500"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Resource Type *
            </label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-teal-500"
              required
            >
              <option value="PDF">PDF Document</option>
              <option value="Slides">Presentation Slides</option>
              <option value="Video">Video Tutorial</option>
              <option value="ZIP">ZIP Archive</option>
            </select>
          </div>

          {/* Course */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Course *
            </label>
            <select
              name="course"
              value={form.course}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-teal-500"
              required
            >
              <option value="">Select a course...</option>
              {courses.map(course => (
                <option key={course._id} value={course._id}>
                  {course.code} - {course.title}
                </option>
              ))}
            </select>
          </div>

          {/* File URL */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              File URL *
            </label>
            <input
              type="url"
              name="fileUrl"
              value={form.fileUrl}
              onChange={handleChange}
              placeholder="https://example.com/my-resource.pdf"
              className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-teal-500"
            />
          </div>

          {/* Download URL */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Download Link (optional)
            </label>
            <input
              type="url"
              name="downloadUrl"
              value={form.downloadUrl}
              onChange={handleChange}
              placeholder="https://example.com/download/resource"
              className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-teal-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-50 transition"
          >
            {loading ? 'Uploading...' : 'Upload Resource'}
          </button>
        </form>
      </div>
    </div>
  );
}
      setError(err.response?.data?.message || err.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-soft">
        <h1 className="text-3xl font-bold text-slate-900">Upload a resource</h1>
        <p className="mt-2 text-slate-600">The file is uploaded first, then the resource record is saved to MongoDB.</p>

        <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
          <input
            placeholder="Title"
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            className="min-h-32 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
          />
          <div className="grid gap-4 md:grid-cols-3">
            <input
              placeholder="Category"
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
            />
            <input
              placeholder="Faculty"
              value={form.faculty}
              onChange={(event) => setForm((current) => ({ ...current, faculty: event.target.value }))}
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
            />
            <input
              placeholder="Academic year"
              value={form.academicYear}
              onChange={(event) => setForm((current) => ({ ...current, academicYear: event.target.value }))}
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="number"
              placeholder="Price"
              value={form.price}
              onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
            />
            <input
              placeholder="Tags (comma separated)"
              value={form.tags}
              onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))}
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
            />
          </div>

          <input
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
            className="rounded-xl border border-slate-200 px-4 py-3"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button disabled={busy} className="rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {busy ? 'Uploading...' : 'Upload resource'}
          </button>
        </form>
      </div>
    </main>
  );
}
