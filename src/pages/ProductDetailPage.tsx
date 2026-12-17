import React, { useState, useEffect } from 'react';
import {
  ProductWithVariants,
  ProductVariant,
  ComboPackage,
  ProductReview,
  ProductQuestion,
} from '../types/database';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  fetchCombos,
  fetchProductReviews,
  addProductReview,
  fetchProductQuestions,
  addProductQuestion,
  checkUserHasPurchasedProduct,
  answerProductQuestion,
} from '../lib/supabase';
import { optimizeImageUrl } from '../lib/image';
import { I18N } from '../constants/i18n';
import {
  ArrowLeft,
  ShoppingBag,
  Check,
  ShieldCheck,
  Truck,
  Gift,
  Star,
  MessageSquare,
  HelpCircle,
  CheckCircle2,
  Lock,
  Send,
  CheckCircle,
} from 'lucide-react';
import { ComboPackageCard } from '../components/ComboPackageCard';
import { Button } from '../components/ui/Button';

interface ProductDetailPageProps {
  product: ProductWithVariants;
  onBack: () => void;
  onViewComboDetail?: (combo: ComboPackage) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onBack,
  onViewComboDetail,
}) => {
  const { addToCart, addComboToCart } = useCart();
  const { user, openAuthModal } = useAuth();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || {
      id: 'def',
      product_id: product.id,
      sku: `${product.name}-DEF`,
      attributes: {},
      price_override: null,
      stock_qty: 50,
      created_at: new Date().toISOString(),
    }
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(
    product.images && product.images.length > 0 ? product.images[0] : ''
  );

  const [relatedCombos, setRelatedCombos] = useState<ComboPackage[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [activeTab, setActiveTab] = useState<'reviews' | 'questions'>('reviews');
  const [hasPurchased, setHasPurchased] = useState(false);

  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  const [newQuestion, setNewQuestion] = useState('');
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const [questionMessage, setQuestionMessage] = useState<string | null>(null);
  const [adminAnswerText, setAdminAnswerText] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchCombos().then((combos) => {
      const filtered = combos.filter((c) =>
        c.items?.some((item) => item.variant?.product_id === product.id)
      );
      setRelatedCombos(filtered.length > 0 ? filtered : combos.slice(0, 2));
    });

    async function loadReviewsAndQuestions() {
      const [revs, qas] = await Promise.all([
        fetchProductReviews(product.id),
        fetchProductQuestions(product.id),
      ]);
      setReviews(revs);
      setQuestions(qas);
    }
    loadReviewsAndQuestions();
  }, [product]);

  useEffect(() => {
    if (user?.email) {
      setHasPurchased(checkUserHasPurchasedProduct(user.email, product.id));
    } else {
      setHasPurchased(false);
    }
  }, [user, product]);

  const attributeKeys = Array.from(
    new Set(product.variants.flatMap((v) => Object.keys(v.attributes)))
  );

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>(() => {
    return selectedVariant.attributes || {};
  });

  useEffect(() => {
    if (!product.has_variants) return;
    const found = product.variants.find((v) =>
      Object.entries(selectedAttrs).every(([key, val]) => v.attributes[key] === val)
    );
    if (found) setSelectedVariant(found);
  }, [selectedAttrs, product]);

  const currentPrice = selectedVariant.price_override ?? product.base_price;
  const originalPrice = Math.round(currentPrice * 1.25);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('signin');
      return;
    }
    if (!hasPurchased) {
      alert('Only customers who have ordered this product can submit a review.');
      return;
    }
    if (!newComment.trim()) return;

    setIsSubmittingReview(true);
    const added = await addProductReview({
      product_id: product.id,
      user_email: user.email,
      user_name: user.name,
      rating: newRating,
      title: newTitle || 'Verified Customer Review',
      comment: newComment,
      verified_purchase: true,
    });
    setReviews([added, ...reviews]);
    setNewTitle('');
    setNewComment('');
    setIsSubmittingReview(false);
    setReviewMessage('Your verified review has been published.');
    setTimeout(() => setReviewMessage(null), 4000);
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('signin');
      return;
    }
    if (!newQuestion.trim()) return;

    setIsSubmittingQuestion(true);
    const added = await addProductQuestion({
      product_id: product.id,
      user_email: user.email,
      user_name: user.name,
      question: newQuestion,
    });
    setQuestions([added, ...questions]);
    setNewQuestion('');
    setIsSubmittingQuestion(false);
    setQuestionMessage('Your question has been posted.');
    setTimeout(() => setQuestionMessage(null), 4000);
  };

  const handleAdminAnswerSubmit = async (qId: string) => {
    const text = adminAnswerText[qId];
    if (!text || !text.trim()) return;
    const updated = await answerProductQuestion(qId, text);
    if (updated) {
      setQuestions(questions.map((q) => (q.id === qId ? updated : q)));
      setAdminAnswerText((prev) => ({ ...prev, [qId]: '' }));
    }
  };

  const totalRatingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
  const avgRating = reviews.length > 0 ? (totalRatingSum / reviews.length).toFixed(1) : '0';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 pb-28 lg:pb-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1A1A] bg-white border border-[#1A1A1A]/15 hover:border-[#1A1A1A]/35 px-4 py-2 rounded-xl transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Catalog</span>
      </button>

      {/* Main Product Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white border border-[#1A1A1A]/10 rounded-3xl p-6 sm:p-10">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-[#F3EFE8] border border-[#1A1A1A]/10 relative">
            <img
              src={optimizeImageUrl(selectedImage, 800, 80)}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border transition-all shrink-0 cursor-pointer ${
                    selectedImage === img
                      ? 'border-[#9E2A2B] ring-1 ring-[#9E2A2B]'
                      : 'border-[#1A1A1A]/12 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={optimizeImageUrl(img, 160, 75)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#1A1A1A]/10 text-xs font-medium text-[#4A4742]">
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/10">
              <Truck className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
              <span>64-District Delivery</span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/10">
              <ShieldCheck className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
              <span>Cash on Delivery</span>
            </div>
          </div>
        </div>

        {/* Details & Purchase Actions */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-md bg-[#F3EFE8] border border-[#1A1A1A]/10 text-[#4A4742] text-xs font-medium">
                {product.category?.name || 'Collection'}
              </span>

              <div className="inline-flex items-center gap-1.5 text-[#1A1A1A] text-xs font-medium tabular-nums">
                <Star className="w-4 h-4 text-[#B58938] fill-[#B58938]" aria-hidden="true" />
                <span>
                  {reviews.length > 0 ? `${avgRating} (${reviews.length} reviews)` : 'New arrival'}
                </span>
              </div>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1A1A] leading-tight">
              {product.name}
            </h1>

            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#1A1A1A]/10 flex items-center justify-between">
              <div className="space-y-0.5 tabular-nums">
                <span className="text-xs text-[#767168] block">Price</span>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-semibold text-[#1A1A1A]">
                    {I18N.formatBDT(currentPrice * quantity)}
                  </span>
                  <span className="text-sm text-[#767168] line-through">
                    {I18N.formatBDT(originalPrice * quantity)}
                  </span>
                </div>
              </div>

              <span className="px-3 py-1.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/20 text-[#9E2A2B] font-semibold text-xs tabular-nums">
                25% OFF
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#4A4742] leading-relaxed">
              {product.description ||
                'Authentic craftsmanship curated for comfort and everyday elegance across Bangladesh.'}
            </p>

            {product.has_variants && attributeKeys.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-[#1A1A1A]/10">
                {attributeKeys.map((key) => {
                  const uniqueValues = Array.from(
                    new Set(product.variants.map((v) => v.attributes[key]))
                  ).filter(Boolean);

                  return (
                    <div key={key} className="space-y-2">
                      <div className="text-xs font-medium text-[#1A1A1A] flex items-center justify-between capitalize">
                        <span>Select {key}</span>
                        <span className="text-[#9E2A2B] font-semibold">{selectedAttrs[key]}</span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {uniqueValues.map((val) => {
                          const isSelected = selectedAttrs[key] === val;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() =>
                                setSelectedAttrs((prev) => ({
                                  ...prev,
                                  [key]: val,
                                }))
                              }
                              className={`px-4 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#FAF8F5]'
                                  : 'bg-[#FAF8F5] border-[#1A1A1A]/15 text-[#4A4742] hover:border-[#1A1A1A]/35'
                              }`}
                            >
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between text-xs pt-2">
              <span className="text-[#767168]">Stock status</span>
              {selectedVariant.stock_qty > 0 ? (
                <span className="text-[#1F6F50] font-medium inline-flex items-center gap-1 tabular-nums">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>In stock ({selectedVariant.stock_qty} available)</span>
                </span>
              ) : (
                <span className="text-[#B91C1C] font-medium">Out of stock</span>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-[#1A1A1A]/10 flex items-center gap-4">
            <div className="flex items-center bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl p-1 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 flex items-center justify-center text-[#4A4742] hover:text-[#1A1A1A] font-semibold cursor-pointer"
              >
                -
              </button>
              <span className="w-10 text-center text-sm font-semibold text-[#1A1A1A] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(selectedVariant.stock_qty, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-10 flex items-center justify-center text-[#4A4742] hover:text-[#1A1A1A] font-semibold cursor-pointer"
              >
                +
              </button>
            </div>

            <Button
              variant="primary"
              size="lg"
              disabled={selectedVariant.stock_qty <= 0}
              onClick={() => addToCart(product, selectedVariant, quantity)}
              className="flex-1"
            >
              <span className="inline-flex items-center justify-between w-full gap-3">
                <span className="inline-flex items-center gap-2 text-xs sm:text-sm">
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Add {quantity} to Bag</span>
                </span>
                <span className="text-xs font-semibold tabular-nums">
                  {I18N.formatBDT(currentPrice * quantity)}
                </span>
              </span>
            </Button>
          </div>
        </div>
      </div>

      {/* Reviews & Q&A */}
      <div className="bg-white border border-[#1A1A1A]/10 rounded-3xl p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A1A1A]/10 pb-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2 tabular-nums ${
                activeTab === 'reviews'
                  ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                  : 'bg-[#FAF8F5] text-[#4A4742] hover:text-[#1A1A1A] border border-[#1A1A1A]/10'
              }`}
            >
              <Star className="w-4 h-4 text-[#B58938] fill-[#B58938]" aria-hidden="true" />
              <span>Reviews ({reviews.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2 tabular-nums ${
                activeTab === 'questions'
                  ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                  : 'bg-[#FAF8F5] text-[#4A4742] hover:text-[#1A1A1A] border border-[#1A1A1A]/10'
              }`}
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>Q&amp;A ({questions.length})</span>
            </button>
          </div>

          {reviews.length > 0 && (
            <div className="inline-flex items-center gap-2 text-xs text-[#4A4742] tabular-nums">
              <Star className="w-4 h-4 text-[#B58938] fill-[#B58938]" aria-hidden="true" />
              <span className="font-semibold text-[#1A1A1A]">{avgRating} / 5.0</span>
              <span>({reviews.length} verified)</span>
            </div>
          )}
        </div>

        {activeTab === 'reviews' && (
          <div className="space-y-8">
            <div className="p-6 bg-[#FAF8F5] rounded-2xl border border-[#1A1A1A]/10 space-y-4">
              <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
                <h3 className="text-sm font-semibold text-[#1A1A1A] inline-flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                  <span>Write a Review</span>
                </h3>
                {hasPurchased ? (
                  <span className="text-[11px] font-medium text-[#1F6F50] bg-[#EDF7F2] border border-[#1F6F50]/20 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-[#767168] bg-white border border-[#1A1A1A]/10 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Purchase Required
                  </span>
                )}
              </div>

              {!user ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-xs text-[#4A4742]">
                    Sign in to submit a verified customer review.
                  </p>
                  <Button variant="primary" size="sm" onClick={() => openAuthModal('signin')}>
                    Sign In
                  </Button>
                </div>
              ) : !hasPurchased ? (
                <div className="p-4 rounded-xl bg-[#FDF5EA] border border-[#B58938]/25 text-[#4A4742] text-xs leading-relaxed flex items-start gap-3">
                  <Lock className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <strong className="block font-semibold text-[#1A1A1A]">
                      Verified Purchase Requirement
                    </strong>
                    Only customers who have ordered this item can publish a review.
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {reviewMessage && (
                    <div className="p-3 bg-[#EDF7F2] border border-[#1F6F50]/25 text-[#1F6F50] text-xs font-medium rounded-xl inline-flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>{reviewMessage}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <label className="text-xs font-medium text-[#1A1A1A]">Rating</label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= newRating
                                ? 'text-[#B58938] fill-[#B58938]'
                                : 'text-[#D6CFC4]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                      Review Title
                    </label>
                    <input
                      type="text"
                      placeholder="Summary of your experience"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-white border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                      Comment
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Share details on fabric quality, fit, or delivery"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full bg-white border border-[#1A1A1A]/15 rounded-xl p-3 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B] leading-relaxed"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isSubmittingReview || !newComment.trim()}
                      type="submit"
                      icon={<Send className="w-3.5 h-3.5" />}
                    >
                      Submit Review
                    </Button>
                  </div>
                </form>
              )}
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-[#4A4742]">
                Published Reviews ({reviews.length})
              </h4>

              {reviews.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FAF8F5] border border-dashed border-[#1A1A1A]/15 text-center text-xs text-[#767168]">
                  No reviews yet. Purchase this item to leave the first verified review.
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#1A1A1A] text-[#FAF8F5] flex items-center justify-center font-semibold text-xs uppercase">
                            {rev.user_name.charAt(0)}
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-[#1A1A1A] block">
                              {rev.user_name}
                            </span>
                            <span className="text-[10px] font-medium text-[#1F6F50] inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= rev.rating
                                  ? 'text-[#B58938] fill-[#B58938]'
                                  : 'text-[#D6CFC4]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {rev.title && (
                        <h5 className="text-xs font-semibold text-[#1A1A1A]">{rev.title}</h5>
                      )}
                      <p className="text-xs text-[#4A4742] leading-relaxed">{rev.comment}</p>
                      <span className="text-[10px] text-[#767168] block text-right">
                        {new Date(rev.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'questions' && (
          <div className="space-y-8">
            <div className="p-6 bg-[#FAF8F5] rounded-2xl border border-[#1A1A1A]/10 space-y-4">
              <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
                <h3 className="text-sm font-semibold text-[#1A1A1A] inline-flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                  <span>Ask a Question</span>
                </h3>
                <span className="text-[11px] font-medium text-[#4A4742]">
                  Answered by PichiPie Team
                </span>
              </div>

              {!user ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-xs text-[#4A4742]">
                    Sign in to ask a question about this product.
                  </p>
                  <Button variant="primary" size="sm" onClick={() => openAuthModal('signin')}>
                    Sign In
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleQuestionSubmit} className="space-y-4">
                  {questionMessage && (
                    <div className="p-3 bg-[#EDF7F2] border border-[#1F6F50]/25 text-[#1F6F50] text-xs font-medium rounded-xl inline-flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>{questionMessage}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                      Your Question
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Ask about material, dimensions, or delivery time"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      className="w-full bg-white border border-[#1A1A1A]/15 rounded-xl p-3 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B] leading-relaxed"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isSubmittingQuestion || !newQuestion.trim()}
                      type="submit"
                      icon={<Send className="w-3.5 h-3.5" />}
                    >
                      Post Question
                    </Button>
                  </div>
                </form>
              )}
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-[#4A4742]">
                Q&amp;A Thread ({questions.length})
              </h4>

              {questions.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FAF8F5] border border-dashed border-[#1A1A1A]/15 text-center text-xs text-[#767168]">
                  No questions asked yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {questions.map((q) => (
                    <div
                      key={q.id}
                      className="p-5 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-white border border-[#1A1A1A]/12 flex items-center justify-center font-semibold text-xs text-[#9E2A2B] shrink-0">
                            Q
                          </div>
                          <div>
                            <span className="text-xs text-[#767168] block">
                              {q.user_name} asked
                            </span>
                            <p className="text-xs font-semibold text-[#1A1A1A] leading-relaxed mt-0.5">
                              {q.question}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#767168] shrink-0">
                          {new Date(q.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>

                      {q.answer ? (
                        <div className="ml-6 p-3.5 bg-white border border-[#1A1A1A]/10 rounded-xl space-y-1">
                          <span className="text-[11px] font-semibold text-[#9E2A2B] block">
                            PichiPie Team Response
                          </span>
                          <p className="text-xs text-[#1A1A1A] leading-relaxed">{q.answer}</p>
                        </div>
                      ) : (
                        <div className="ml-6 p-2.5 bg-white border border-[#1A1A1A]/10 rounded-xl text-[11px] text-[#767168] flex items-center justify-between gap-3">
                          <span>Awaiting store response</span>

                          {user?.role === 'admin' && (
                            <div className="flex items-center gap-2 w-full max-w-xs">
                              <input
                                type="text"
                                placeholder="Type answer..."
                                value={adminAnswerText[q.id] || ''}
                                onChange={(e) =>
                                  setAdminAnswerText({ ...adminAnswerText, [q.id]: e.target.value })
                                }
                                className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-lg px-2 py-1 text-[11px] text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                              />
                              <button
                                type="button"
                                onClick={() => handleAdminAnswerSubmit(q.id)}
                                className="px-2.5 py-1 bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] font-semibold text-[10px] rounded-lg shrink-0 cursor-pointer"
                              >
                                Reply
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Frequently Bought Together */}
      {relatedCombos.length > 0 && (
        <div className="pt-8 border-t border-[#1A1A1A]/10 space-y-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E2A2B]">
              <Gift className="w-4 h-4" aria-hidden="true" />
              <span>Bundle &amp; Save</span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
              Frequently Bought Together
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedCombos.map((combo) => (
              <ComboPackageCard
                key={combo.id}
                combo={combo}
                onAddComboToCart={addComboToCart}
                onViewComboDetail={onViewComboDetail}
              />
            ))}
          </div>
        </div>
      )}

      {/* Mobile Sticky Purchase Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-[#FAF8F5]/95 border-t border-[#1A1A1A]/15 z-40 flex items-center justify-between gap-4">
        <div className="tabular-nums">
          <span className="text-[10px] text-[#767168] block">Total</span>
          <span className="text-base font-semibold text-[#1A1A1A]">
            {I18N.formatBDT(currentPrice * quantity)}
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          disabled={selectedVariant.stock_qty <= 0}
          onClick={() => addToCart(product, selectedVariant, quantity)}
          icon={<ShoppingBag className="w-4 h-4" />}
        >
          Add to Bag
        </Button>
      </div>
    </div>
  );
};
