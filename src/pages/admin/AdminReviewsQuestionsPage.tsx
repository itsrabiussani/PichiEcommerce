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
  HelpCircle,
  CheckCircle2,
  Trash2,
  Send,
  Search,
  RefreshCw,
  MessageCircle,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const AdminReviewsQuestionsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'questions' | 'reviews'>('questions');
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'answered'>('all');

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

  const handleAnswerSubmit = async (qId: string) => {
    const text = answerDrafts[qId];
    if (!text || !text.trim()) return;
    const updated = await answerProductQuestion(qId, text.trim());
    if (updated) {
      setQuestions(questions.map((q) => (q.id === qId ? updated : q)));
      setAnswerDrafts((prev) => ({ ...prev, [qId]: '' }));
      setActionSuccess('Answer published');
      setTimeout(() => setActionSuccess(null), 3500);
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (!confirm('Delete this customer question?')) return;
    const ok = await deleteProductQuestion(qId);
    if (ok) {
      setQuestions(questions.filter((q) => q.id !== qId));
      setActionSuccess('Question deleted');
      setTimeout(() => setActionSuccess(null), 3000);
    }
  };

  const handleReplySubmit = async (rId: string) => {
    const text = reviewReplyDrafts[rId];
    if (!text || !text.trim()) return;
    const updated = await replyToProductReview(rId, text.trim());
    if (updated) {
      setReviews(reviews.map((r) => (r.id === rId ? updated : r)));
      setReviewReplyDrafts((prev) => ({ ...prev, [rId]: '' }));
      setActionSuccess('Review reply published');
      setTimeout(() => setActionSuccess(null), 3500);
    }
  };

  const handleDeleteReview = async (rId: string) => {
    if (!confirm('Delete this customer review?')) return;
    const ok = await deleteProductReview(rId);
    if (ok) {
      setReviews(reviews.filter((r) => r.id !== rId));
      setActionSuccess('Review deleted');
      setTimeout(() => setActionSuccess(null), 3000);
    }
  };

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

  const filteredReviews = reviews.filter(
    (r) =>
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getProductName(r.product_id).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingQuestionsCount = questions.filter((q) => !q.answer).length;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#1A1A1A]/10 p-6 rounded-2xl">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
              Reviews &amp; Q&amp;A Moderation
            </h2>
            {pendingQuestionsCount > 0 && (
              <span className="bg-[#9E2A2B]/10 text-[#9E2A2B] border border-[#9E2A2B]/20 text-xs font-semibold px-2.5 py-0.5 rounded-full tabular-nums">
                {pendingQuestionsCount} pending
              </span>
            )}
          </div>
          <p className="text-[#767168] text-xs mt-1">
            Respond to pre-sale product inquiries and published customer reviews
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={loadData}
          icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
        >
          Refresh
        </Button>
      </div>

      {actionSuccess && (
        <div className="p-3.5 bg-[#EDF7F2] border border-[#1F6F50]/25 text-[#1F6F50] text-xs font-medium rounded-xl inline-flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#1A1A1A]/10">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-2 tabular-nums ${
              activeTab === 'questions'
                ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                : 'bg-[#FAF8F5] text-[#4A4742] border border-[#1A1A1A]/10 hover:text-[#1A1A1A]'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Questions ({questions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-2 tabular-nums ${
              activeTab === 'reviews'
                ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                : 'bg-[#FAF8F5] text-[#4A4742] border border-[#1A1A1A]/10 hover:text-[#1A1A1A]'
            }`}
          >
            <Star className="w-4 h-4 text-[#B58938] fill-[#B58938]" />
            <span>Reviews ({reviews.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'questions' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
            >
              <option value="all">All Questions</option>
              <option value="pending">Awaiting Answer ({pendingQuestionsCount})</option>
              <option value="answered">Answered</option>
            </select>
          )}

          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 text-[#767168] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder={`Search ${activeTab}`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
            />
          </div>
        </div>
      </div>

      {activeTab === 'questions' && (
        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="p-12 text-center bg-white border border-[#1A1A1A]/10 rounded-2xl space-y-2">
              <HelpCircle className="w-8 h-8 text-[#767168] mx-auto" />
              <h3 className="text-sm font-semibold text-[#1A1A1A]">No Questions Found</h3>
              <p className="text-xs text-[#767168]">No questions match your current filters.</p>
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="bg-white border border-[#1A1A1A]/10 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1A1A1A]/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#F3EFE8] border border-[#1A1A1A]/10 flex items-center justify-center font-semibold text-xs text-[#9E2A2B] shrink-0">
                      Q
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-[#1A1A1A] block">
                        {getProductName(q.product_id)}
                      </span>
                      <span className="text-[11px] text-[#767168]">
                        {q.user_name} ({q.user_email})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {q.answer ? (
                      <span className="bg-[#EDF7F2] border border-[#1F6F50]/20 text-[#1F6F50] text-[11px] font-medium px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Answered
                      </span>
                    ) : (
                      <span className="bg-[#FDF5EA] border border-[#B58938]/25 text-[#9A5B13] text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                        Needs Answer
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      aria-label="Delete question"
                      className="p-1.5 text-[#767168] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10 space-y-1">
                  <span className="text-[11px] font-medium text-[#767168] block">
                    Customer Question
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-[#1A1A1A]">{q.question}</p>
                </div>

                {q.answer ? (
                  <div className="p-4 bg-[#F3EFE8] border border-[#1A1A1A]/10 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#9E2A2B]">
                        Store Response
                      </span>
                      <span className="text-[10px] text-[#767168]">
                        {q.answered_at &&
                          new Date(q.answered_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                      </span>
                    </div>
                    <p className="text-xs text-[#1A1A1A] leading-relaxed">{q.answer}</p>
                  </div>
                ) : (
                  <div className="p-4 bg-[#FAF8F5] border border-[#1A1A1A]/10 rounded-xl space-y-3">
                    <label className="text-xs font-medium text-[#1A1A1A] block">
                      Write Store Answer
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Write a helpful product answer..."
                      value={answerDrafts[q.id] || ''}
                      onChange={(e) =>
                        setAnswerDrafts({ ...answerDrafts, [q.id]: e.target.value })
                      }
                      className="w-full bg-white border border-[#1A1A1A]/15 rounded-xl p-3 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
                    />
                    <div className="flex justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!answerDrafts[q.id]?.trim()}
                        onClick={() => handleAnswerSubmit(q.id)}
                        icon={<Send className="w-3.5 h-3.5" />}
                      >
                        Publish Answer
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {filteredReviews.length === 0 ? (
            <div className="p-12 text-center bg-white border border-[#1A1A1A]/10 rounded-2xl space-y-2">
              <Star className="w-8 h-8 text-[#767168] mx-auto" />
              <h3 className="text-sm font-semibold text-[#1A1A1A]">No Reviews Found</h3>
              <p className="text-xs text-[#767168]">No reviews match your search criteria.</p>
            </div>
          ) : (
            filteredReviews.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-[#1A1A1A]/10 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1A1A1A]/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1A1A1A] text-[#FAF8F5] flex items-center justify-center font-semibold text-xs uppercase shrink-0">
                      {r.user_name.charAt(0)}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-[#1A1A1A] block">
                        {getProductName(r.product_id)}
                      </span>
                      <span className="text-[11px] text-[#767168]">
                        {r.user_name} ({r.user_email})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-[#FAF8F5] px-2.5 py-1 rounded-full border border-[#1A1A1A]/10 tabular-nums">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= r.rating
                              ? 'text-[#B58938] fill-[#B58938]'
                              : 'text-[#D6CFC4]'
                          }`}
                        />
                      ))}
                      <span className="text-xs font-semibold text-[#1A1A1A] ml-1">
                        {r.rating}.0
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r.id)}
                      aria-label="Delete review"
                      className="p-1.5 text-[#767168] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10 space-y-1">
                  <h4 className="text-xs font-semibold text-[#1A1A1A]">{r.title}</h4>
                  <p className="text-xs text-[#4A4742] leading-relaxed">{r.comment}</p>
                </div>

                {r.admin_reply ? (
                  <div className="p-4 bg-[#F3EFE8] border border-[#1A1A1A]/10 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5" /> Store Reply
                      </span>
                      <span className="text-[10px] text-[#767168]">
                        {r.admin_reply_at &&
                          new Date(r.admin_reply_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                      </span>
                    </div>
                    <p className="text-xs text-[#1A1A1A] leading-relaxed">{r.admin_reply}</p>
                  </div>
                ) : (
                  <div className="p-4 bg-[#FAF8F5] border border-[#1A1A1A]/10 rounded-xl space-y-3">
                    <label className="text-xs font-medium text-[#1A1A1A] block">
                      Reply to Customer Review
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Write a reply..."
                      value={reviewReplyDrafts[r.id] || ''}
                      onChange={(e) =>
                        setReviewReplyDrafts({ ...reviewReplyDrafts, [r.id]: e.target.value })
                      }
                      className="w-full bg-white border border-[#1A1A1A]/15 rounded-xl p-3 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
                    />
                    <div className="flex justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!reviewReplyDrafts[r.id]?.trim()}
                        onClick={() => handleReplySubmit(r.id)}
                        icon={<Send className="w-3.5 h-3.5" />}
                      >
                        Post Reply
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
