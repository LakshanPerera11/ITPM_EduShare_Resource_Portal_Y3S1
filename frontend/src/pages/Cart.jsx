import { ShoppingCart, CreditCard, PackageCheck, Trash2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getResourceImage, imageLibrary } from '../utils/visuals';
import { useCart } from '../contexts/CartContext';

const Cart = () => {
  const navigate = useNavigate();
  const { items, totalPrice, removeFromCart, clearCart } = useCart();

  const handleCheckout = () => {
    if (items.length > 0) {
      // Navigate to checkout page (we'll create this later)
      navigate('/checkout');
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
          <ShoppingCart size={24} className="text-teal-700" />
          Shopping Cart
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Review selected resources and continue to secure checkout.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {items.length ? (
            <>
              {items.map((item) => (
                <article key={item._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="grid gap-4 p-4 sm:grid-cols-[8rem_1fr]">
                    <img
                      src={getResourceImage(item.title, item.downloadsCount)}
                      alt={item.title}
                      className="h-28 w-full rounded-xl object-cover sm:h-full"
                    />
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                        <p className="text-sm text-slate-600">Course: {item.course?.title || 'Unknown'}</p>
                        <p className="text-sm text-slate-600">Type: {item.type}</p>
                        <p className="text-sm text-slate-600">Uploader: {item.uploadedBy?.name || 'Unknown'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-teal-700">${item.price ? Number(item.price).toFixed(2) : '0.00'}</p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item._id)}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-600"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
              {items.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-sm font-semibold text-slate-600 hover:text-slate-900"
                >
                  Clear Cart
                </button>
              )}
            </>
          ) : (
            <article className="overflow-hidden rounded-2xl border border-dashed border-slate-200 bg-white text-center text-slate-700">
              <img src={imageLibrary.emptyCart} alt="" className="h-48 w-full object-cover" />
              <p className="p-8 font-semibold">Your cart is currently empty.</p>
              <button
                onClick={() => navigate('/resources')}
                className="mb-6 inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold"
              >
                <ArrowLeft size={16} />
                Continue Shopping
              </button>
            </article>
          )}
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
          <h3 className="text-lg font-black text-slate-950">Order Summary</h3>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Items</span>
              <span>{items.length}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Subtotal</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            disabled={!items.length}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CreditCard size={16} />
            Proceed to Checkout
          </button>
          <p className="mt-3 flex items-center justify-center gap-1 text-xs text-slate-500">
            <PackageCheck size={14} />
            Secure payment and instant access after purchase
          </p>
        </aside>
      </div>
    </section>
  );
};

export default Cart;
