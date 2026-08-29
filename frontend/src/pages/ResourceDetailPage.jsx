import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Download, FileText, ArrowLeft, Trash2, Edit } from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';
import { getResourceImage } from '../utils/visuals';

export default function ResourceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchResource();
  }, [id]);

  const fetchResource = async () => {
    try {
      const res = await api.get(`/resources/${id}`);
      setResource(res.data);
    } catch (error) {
      console.error('Error fetching resource:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const res = await api.post(`/resources/${id}/download`);
      if (res.data.downloadUrl) {
        window.open(res.data.downloadUrl, '_blank');
      }
    } catch (error) {
      console.error('Error downloading resource:', error);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this resource?')) {
      return;
    }

    try {
      setDeleting(true);
      await api.delete(`/resources/${id}`);
      navigate('/resources');
    } catch (error) {
      console.error('Error deleting resource:', error);
      alert('Failed to delete resource');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-slate-500">Loading resource...</p>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">Resource not found</p>
        <button
          onClick={() => navigate('/resources')}
          className="text-teal-600 hover:text-teal-700"
        >
          Back to Resources
        </button>
      </div>
    );
  }

  const isOwner = user?._id === resource.uploadedBy?._id || user?.role === 'admin';

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/resources')}
        className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-6"
      >
        <ArrowLeft size={20} />
        Back to Resources
      </button>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="h-96 relative">
          <img
            src={getResourceImage(resource.title, resource.downloadsCount)}
            alt={resource.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <span className="inline-block rounded-lg bg-white/90 px-3 py-1 text-sm font-semibold text-slate-700 mb-3">
              {resource.type}
            </span>
            <h1 className="text-3xl font-bold text-white">{resource.title}</h1>
          </div>
        </div>

        <div className="p-8">
          {/* Description */}
          {resource.description && (
            <div className="mb-6">
              <p className="text-slate-700">{resource.description}</p>
            </div>
          )}

          {/* Resource Info */}
          <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-slate-50 rounded-lg">
            <div>
              <p className="text-sm text-slate-600">Course</p>
              <p className="font-semibold text-slate-900">{resource.course?.title || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Type</p>
              <p className="font-semibold text-slate-900">{resource.type}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Uploaded by</p>
              <p className="font-semibold text-slate-900">{resource.uploadedBy?.name || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Downloads</p>
              <p className="font-semibold text-slate-900">{resource.downloadsCount || 0}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700 transition"
            >
              <Download size={18} />
              Download
            </button>

            {isOwner && (
              <>
                <button
                  onClick={() => navigate(`/resources/edit/${id}`)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <Edit size={18} />
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center gap-2 rounded-xl border border-red-200 px-6 py-3 font-semibold text-red-600 hover:bg-red-50 transition disabled:opacity-50"
                >
                  <Trash2 size={18} />
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
  );
}
