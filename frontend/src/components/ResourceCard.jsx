import { Link } from 'react-router-dom';
import { Download, FileText, ShoppingCart } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { getResourceImage } from '../utils/visuals';

export default function ResourceCard({ resource }) {
  const { addToCart } = useCart();
  const price = Number(resource.price || 0);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <img src={resource.thumbnail || getResourceImage(resource.title, resource.downloads)} alt="" className="h-40 w-full object-cover" />
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700">
            {resource.type || resource.fileType || 'PDF'}
          </span>
          <span className="text-sm font-bold text-slate-900">{price === 0 ? 'Free' : `LKR ${price.toFixed(2)}`}</span>
        </div>
        <h2 className="line-clamp-2 text-lg font-extrabold text-slate-950">{resource.title}</h2>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
          {resource.description || resource.course?.title || 'Academic study resource'}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5"><Download size={15} />{resource.downloads || 0}</span>
          <span className="inline-flex items-center gap-1.5"><FileText size={15} />{resource.size || resource.fileSize || 'Resource'}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link to={`/resource/${resource._id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50">
            View
          </Link>
          <button type="button" onClick={() => addToCart(resource)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            <ShoppingCart size={15} />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
