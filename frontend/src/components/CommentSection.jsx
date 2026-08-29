export default function CommentSection({ comments = [] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-900">Comments</h2>
      <div className="mt-4 space-y-3">
        {comments.length ? comments.map((comment) => (
          <div key={comment._id || comment.id} className="rounded-xl border border-slate-100 p-4">
            <p className="text-sm text-slate-700">{comment.message || comment.text}</p>
          </div>
        )) : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No comments yet.</p>}
      </div>
    </section>
  );
}
