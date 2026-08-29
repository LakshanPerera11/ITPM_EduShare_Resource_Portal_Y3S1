import { useEffect, useMemo, useState } from 'react';
import { Download, FileText, PlayCircle, FolderOpen, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { getResourceImage } from '../utils/visuals';

const iconByType = {
  PDF: FileText,
  Slides: FileText,
  ZIP: Download,
  Video: PlayCircle,
};

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const res = await api.get('/resources');
      setResources(res.data);
    } catch (error) {
      console.error('Error fetching resources:', error);
    }
  };

  const handleDownload = async (resourceId, downloadUrl) => {
    try {
      // Track download on backend
      await api.post(`/resources/${resourceId}/download`);
      
      // Open download URL
      if (downloadUrl) {
        window.open(downloadUrl, '_blank');
      }
    } catch (error) {
      console.error('Error downloading resource:', error);
    }
  };

  const filtered = useMemo(() => {
    if (!query.trim()) return resources;
    return resources.filter((item) =>
      `${item.title} ${item.course?.title || ''}`.toLowerCase().includes(query.toLowerCase())
    );
  }, [resources, query]);

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
            <FolderOpen size={24} className="text-teal-700" />
            My Resources
          </h2>
          <p className="text-slate-600">Manage uploaded resources, downloads, and performance snapshots.</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500"
            placeholder="Search by title or course"
          />
          <button
            onClick={() => navigate('/resources/upload')}
            className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition"
          >
            <Plus size={18} />
            Upload
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen size={48} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-500">No resources found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((resource) => {
            const Icon = iconByType[resource.type] || FileText;
            return (
              <article key={resource._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="relative h-36">
                  <img src={getResourceImage(resource.title, resource.downloadsCount)} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 to-transparent" />
                  <span className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-2 py-1 text-xs font-semibold text-slate-700">{resource.type}</span>
                </div>
                <div className="p-5">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-100 text-teal-700">
                      <Icon size={18} />
                    </div>
                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">{resource.type}</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{resource.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{resource.course?.title || 'Unknown course'}</p>
                  {resource.description && <p className="mt-2 text-sm text-slate-500">{resource.description}</p>}

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm text-slate-500">{resource.downloadsCount || 0} downloads</span>
                    <button
                      onClick={() => handleDownload(resource._id, resource.downloadUrl || resource.fileUrl)}
                      className="flex items-center gap-1 rounded-lg bg-teal-100 px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-200 transition"
                    >
                      <Download size={16} />
                      Download
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Resources;
