import React, { useState, useEffect } from 'react';
import { ProductReview, ProductQuestion, ProductWithVariants } from '../../types/database';
import {
  fetchAllProductReviews,
  fetchAllProductQuestions,
  fetchProducts,
  answerProductQuestion,
  replyToProductReview,
  deleteProductReview,
  deleteProductQuestion,
} from '../../lib/supabase';
import {
  Star,
  MessageSquare,
  HelpCircle,
  CheckCircle2,
  Trash2,
  Send,
  Search,
  Filter,
  RefreshCw,
  User,
  ShoppingBag,
  Sparkles,
  AlertCircle,
  MessageCircle,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const AdminReviewsQuestionsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'questions' | 'reviews'>('questions');
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'answered'>('all');

  // Input states for Admin Answers & Replies
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [reviewReplyDrafts, setReviewReplyDrafts] = useState<Record<string, string>>({});
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [qList, rList, pList] = await Promise.all([
        fetchAllProductQuestions(),
        fetchAllProductReviews(),
        fetchProducts(),
      ]);
      setQuestions(qList);
      setReviews(rList);
      setProducts(pList);
    } catch (e) {
      console.error('Error loading reviews & questions:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getProductName = (productId: string) => {
    const found = products.find((p) => p.id === productId);
    return found ? found.name : `Product (${productId})`;
  };

  // Handlers for Questions
  const handleAnswerSubmit = async (qId: string) => {
    const text = answerDrafts[qId];
    if (!text || !text.trim()) return;
    const updated = await answerProductQuestion(qId, text.trim());
    if (updated) {
      setQuestions(questions.map((q) => (q.id === qId ? updated : q)));
      setAnswerDrafts((prev) => ({ ...prev, [qId]: '' }));
      setActionSuccess('Official Admin Answer successfully published!');
      setTimeout(() => setActionSuccess(null), 3500);
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (!confirm('Are you sure you want to delete this customer question?')) return;
    const ok = await deleteProductQuestion(qId);
    if (ok) {
      setQuestions(questions.filter((q) => q.id !== qId));
      setActionSuccess('Question deleted.');
      setTimeout(() => setActionSuccess(null), 3000);
    }
  };

  // Handlers for Reviews
  const handleReplySubmit = async (rId: string) => {
    const text = reviewReplyDrafts[rId];
    if (!text || !text.trim()) return;
    const updated = await replyToProductReview(rId, text.trim());
    if (updated) {
      setReviews(reviews.map((r) => (r.id === rId ? updated : r)));
      setReviewReplyDrafts((prev) => ({ ...prev, [rId]: '' }));
      setActionSuccess('Official Admin Response to review published!');
      setTimeout(() => setActionSuccess(null), 3500);
    }
  };

  const handleDeleteReview = async (rId: string) => {
    if (!confirm('Are you sure you want to delete this customer review?')) return;
    const ok = await deleteProductReview(rId);
    if (ok) {
      setReviews(reviews.filter((r) => r.id !== rId));
      setActionSuccess('Review deleted.');
      setTimeout(() => setActionSuccess(null), 3000);
    }
  };

  // Filtered lists
  const filteredQuestions = questions.filter((q) => {
    const matchesSearch =
      q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getProductName(q.product_id).toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'pending') return matchesSearch && !q.answer;
    if (statusFilter === 'answered') return matchesSearch && Boolean(q.answer);
    return matchesSearch;
  });

  const filteredReviews = reviews.filter((r) => {
    return (
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getProductName(r.product_id).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const pendingQuestionsCount = questions.filter((q) => !q.answer).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Customer Reviews & Q&A Management
            </h1>
            {pendingQuestionsCount > 0 && (
              <span className="bg-rose-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full animate-pulse">
                {pendingQuestionsCount} Pending Questions
              </span>
            )}
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Answer customer pre-sale inquiries and post official store responses to customer reviews in real time.
          </p>
        </div>

        <button
          onClick={loadData}
          className="self-start sm:self-center px-4 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-700 rounded-2xl text-xs font-bold text-slate-300 hover:text-white flex items-center gap-2 transition-all cursor-pointer shadow-md"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold rounded-2xl flex items-center gap-2 shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Tabs & Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950 p-4 rounded-3xl border border-slate-800 shadow-lg">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('questions')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'questions'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-pink-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span>Customer Questions ({questions.length})</span>
            {pendingQuestionsCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'reviews'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-pink-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>Customer Reviews ({reviews.length})</span>
          </button>
        </div>

        {/* Search & Status Filter */}
        <div className="flex items-center gap-3">
          {activeTab === 'questions' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-300 focus:outline-none focus:border-pink-500"
            >
              <option value="all">All Questions</option>
              <option value="pending">⏳ Awaiting Answer ({pendingQuestionsCount})</option>
              <option value="answered">✔ Answered</option>
            </select>
          )}

          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
            />
          </div>
        </div>

      </div>

      {/* TAB 1: CUSTOMER QUESTIONS MANAGEMENT */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-3xl space-y-3">
              <HelpCircle className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-sm font-black text-white">No Customer Questions Found</h3>
              <p className="text-xs text-slate-400">There are no questions matching your current filters.</p>
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 hover:border-slate-700 transition-all"
              >
                {/* Product & User Details */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center font-black text-xs text-cyan-400 shrink-0">
                      Q
                    </div>
                    <div>
                      <span className="text-xs font-black text-white block">{getProductName(q.product_id)}</span>
                      <span className="text-[11px] text-slate-400">
                        Asked by <strong className="text-slate-200">{q.user_name}</strong> ({q.user_email})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {q.answer ? (
                      <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-black px-3 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Answered
                      </span>
                    ) : (
                      <span className="bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-black px-3 py-1 rounded-full flex items-center gap-1 animate-pulse">
                        ⏳ Needs Answer
                      </span>
                    )}

                    <button
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                      title="Delete Question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Question Body */}
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Customer Question:</span>
                  <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed">{q.question}</p>
                </div>

                {/* Existing Answer or Reply Form */}
                {q.answer ? (
                  <div className="p-4 bg-gradient-to-r from-purple-950/60 to-pink-950/60 border border-purple-500/30 rounded-2xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-pink-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Official Admin Answer:
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {q.answered_at && new Date(q.answered_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed font-medium">{q.answer}</p>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-950/70 border border-purple-500/30 rounded-2xl space-y-3">
                    <label className="text-xs font-black text-pink-400 block">
                      Write Official Admin Answer:
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Type official store response (e.g., 'Yes, this Dhakai Jamdani comes with a matching unstitched blouse piece...')"
                      value={answerDrafts[q.id] || ''}
                      onChange={(e) => setAnswerDrafts({ ...answerDrafts, [q.id]: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 leading-relaxed font-sans"
                    />
                    <div className="flex justify-end">
                      <Button
                        variant="neon"
                        size="sm"
                        disabled={!answerDrafts[q.id]?.trim()}
                        onClick={() => handleAnswerSubmit(q.id)}
                        className="shadow-md font-black"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Publish Answer</span>
                      </Button>
                    </div>
                  </div>
                )}

              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: CUSTOMER REVIEWS MANAGEMENT */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {filteredReviews.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-3xl space-y-3">
              <Star className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-sm font-black text-white">No Customer Reviews Found</h3>
              <p className="text-xs text-slate-400">There are no reviews matching your search criteria.</p>
            </div>
          ) : (
            filteredReviews.map((r) => (
              <div
                key={r.id}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 hover:border-slate-700 transition-all"
              >
                {/* Review Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 p-0.5 flex items-center justify-center font-black text-xs text-white uppercase shrink-0">
                      {r.user_name.charAt(0)}
                    </div>
                    <div>
                      <span className="text-xs font-black text-white block">{getProductName(r.product_id)}</span>
                      <span className="text-[11px] text-slate-400">
                        By <strong className="text-slate-200">{r.user_name}</strong> ({r.user_email})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-slate-950 px-3 py-1 rounded-full border border-slate-800">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-800'
                          }`}
                        />
                      ))}
                      <span className="text-xs font-black text-white ml-1.5">{r.rating}.0</span>
                    </div>

                    <button
                      onClick={() => handleDeleteReview(r.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                      title="Delete Review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Review Content */}
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-1.5">
                  <h4 className="text-xs font-black text-white">{r.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{r.comment}</p>
                </div>

                {/* Admin Reply Section */}
                {r.admin_reply ? (
                  <div className="p-4 bg-gradient-to-r from-purple-950/60 to-pink-950/60 border border-purple-500/30 rounded-2xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-pink-300 uppercase tracking-wider flex items-center gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5 text-pink-400" /> Official Admin Reply:
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {r.admin_reply_at && new Date(r.admin_reply_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed font-medium">{r.admin_reply}</p>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                    <label className="text-xs font-black text-pink-400 block">
                      Reply to Customer Review:
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Type admin response (e.g., 'Thank you for your wonderful review! We are delighted that you love the product...')"
                      value={reviewReplyDrafts[r.id] || ''}
                      onChange={(e) => setReviewReplyDrafts({ ...reviewReplyDrafts, [r.id]: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 leading-relaxed font-sans"
                    />
                    <div className="flex justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!reviewReplyDrafts[r.id]?.trim()}
                        onClick={() => handleReplySubmit(r.id)}
                        className="shadow-md font-black"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Post Admin Reply</span>
                      </Button>
                    </div>
                  </div>
                )}

              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
};
