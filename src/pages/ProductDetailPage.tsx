import React, { useState, useEffect } from 'react';
import { ProductWithVariants, ProductVariant, ComboPackage, ProductReview, ProductQuestion } from '../types/database';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { fetchCombos, fetchProductReviews, addProductReview, fetchProductQuestions, addProductQuestion, checkUserHasPurchasedProduct, answerProductQuestion } from '../lib/supabase';
import { I18N } from '../constants/i18n';
import { ArrowLeft, ShoppingBag, Check, ShieldCheck, Truck, Gift, RefreshCw, Sparkles, Star, Zap, MapPin, MessageSquare, HelpCircle, CheckCircle2, Lock, User, Send, CheckCircle } from 'lucide-react';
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

  // Reviews & Q&A States
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [activeTab, setActiveTab] = useState<'reviews' | 'questions'>('reviews');
  const [hasPurchased, setHasPurchased] = useState(false);

  // Review Form States
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  // Question Form States
  const [newQuestion, setNewQuestion] = useState('');
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const [questionMessage, setQuestionMessage] = useState<string | null>(null);

  // Admin inline answer state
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
      const purchased = checkUserHasPurchasedProduct(user.email, product.id);
      setHasPurchased(purchased);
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
    if (found) {
      setSelectedVariant(found);
    }
  }, [selectedAttrs, product]);

  const currentPrice = selectedVariant.price_override ?? product.base_price;
  const originalPrice = Math.round(currentPrice * 1.25);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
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
    setReviewMessage('Thank you! Your verified customer review has been published.');
    setTimeout(() => setReviewMessage(null), 4000);
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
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
    setQuestionMessage('Your question has been posted! Our admin team will answer shortly.');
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-pink-500/50 px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Store Catalog</span>
      </button>

      {/* MAIN PRODUCT DISPLAY GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-slate-900/90 border border-purple-500/30 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden border-glow">
        
        {/* LEFT: GALLERY */}
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 relative shadow-2xl group">
            <img
              src={selectedImage || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
            <div className="absolute top-4 left-4 bg-gradient-to-r from-red-600 to-pink-600 text-white text-xs font-black px-3.5 py-1 rounded-full shadow-lg flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>FLASH SALE OFFER</span>
            </div>
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    selectedImage === img
                      ? 'border-pink-500 scale-105 shadow-lg shadow-pink-500/30'
                      : 'border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Trust Guarantee Grid */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-800 text-xs font-semibold text-slate-300">
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-950 border border-slate-800">
              <Truck className="w-4 h-4 text-cyan-400" />
              <span>Express Delivery BD</span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-950 border border-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Cash on Delivery</span>
            </div>
          </div>
        </div>

        {/* RIGHT: DETAILS & ACTIONS */}
        <div className="flex flex-col justify-between space-y-6">
          
          <div className="space-y-4">
            
            {/* Category & Star Rating */}
            <div className="flex items-center justify-between">
              <span className="px-3.5 py-1 rounded-full bg-purple-950/80 border border-purple-500/30 text-purple-300 text-xs font-black uppercase tracking-wider">
                {product.category?.name || 'Fashion'}
              </span>

              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold bg-slate-950 px-3 py-1 rounded-full border border-slate-800">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{reviews.length > 0 ? `${avgRating} (${reviews.length} Reviews)` : 'New Product'}</span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* Pricing Banner */}
            <div className="p-5 rounded-3xl bg-slate-950 border border-slate-800 flex items-center justify-between shadow-xl">
              <div className="space-y-0.5">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Special Price</span>
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-black text-white text-gradient-neon">
                    {I18N.formatBDT(currentPrice * quantity)}
                  </span>
                  <span className="text-base font-semibold text-slate-500 line-through">
                    {I18N.formatBDT(originalPrice * quantity)}
                  </span>
                </div>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/40 text-red-300 font-black text-sm">
                25% OFF
              </div>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {product.description || 'Authentic premium craftsmanship designed for comfort and modern BD lifestyle elegance.'}
            </p>

            {/* Variants Selector */}
            {product.has_variants && attributeKeys.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-slate-800">
                {attributeKeys.map((key) => {
                  const uniqueValues = Array.from(
                    new Set(product.variants.map((v) => v.attributes[key]))
                  ).filter(Boolean);

                  return (
                    <div key={key} className="space-y-2">
                      <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                        <span>Select {key}:</span>
                        <span className="text-pink-400 font-black">{selectedAttrs[key]}</span>
                      </label>

                      <div className="flex flex-wrap gap-2.5">
                        {uniqueValues.map((val) => {
                          const isSelected = selectedAttrs[key] === val;
                          return (
                            <button
                              key={val}
                              onClick={() =>
                                setSelectedAttrs((prev) => ({
                                  ...prev,
                                  [key]: val,
                                }))
                              }
                              className={`px-5 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 border-pink-400 text-white shadow-lg animated-border-hover'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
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

            {/* Stock Status */}
            <div className="flex items-center justify-between text-xs font-bold pt-2">
              <span className="text-slate-400">Inventory Status:</span>
              {selectedVariant.stock_qty > 0 ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <Check className="w-4 h-4" /> In Stock ({selectedVariant.stock_qty} Available in BD Warehouse)
                </span>
              ) : (
                <span className="text-rose-400">Out of Stock</span>
              )}
            </div>

          </div>

          {/* DESKTOP ADD TO CART ACTION BAR */}
          <div className="pt-6 border-t border-slate-800 flex items-center gap-4">
            
            {/* Quantity selector */}
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-2xl p-1 shrink-0">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-11 h-11 flex items-center justify-center text-slate-400 hover:text-white font-bold text-lg cursor-pointer"
              >
                -
              </button>
              <span className="w-12 text-center text-base font-black text-white">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => Math.min(selectedVariant.stock_qty, q + 1))}
                className="w-11 h-11 flex items-center justify-center text-slate-400 hover:text-white font-bold text-lg cursor-pointer"
              >
                +
              </button>
            </div>

            {/* World-Class Add to Cart Button */}
            <Button
              variant="primary"
              size="lg"
              disabled={selectedVariant.stock_qty <= 0}
              onClick={() => addToCart(product, selectedVariant, quantity)}
              className="flex-1 shadow-2xl shadow-purple-600/40 cursor-pointer font-black"
            >
              <div className="flex items-center justify-between w-full gap-2">
                <span className="flex items-center gap-2 text-sm font-black">
                  <ShoppingBag className="w-5 h-5 text-cyan-300 animate-pulse" />
                  <span>Add {quantity} to Shopping Cart</span>
                </span>
                <span className="bg-white/20 text-white font-mono px-3 py-1 rounded-full text-xs font-black shadow-inner shrink-0">
                  {I18N.formatBDT(currentPrice * quantity)}
                </span>
              </div>
            </Button>

          </div>

        </div>

      </div>

      {/* CUSTOMER REVIEWS & Q&A SECTION */}
      <div className="bg-slate-900/90 border border-purple-500/30 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animated-border-hover">
        
        {/* Section Tabs Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'reviews'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-pink-600/20'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>Customer Reviews ({reviews.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('questions')}
              className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'questions'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-pink-600/20'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <HelpCircle className="w-4 h-4 text-cyan-400" />
              <span>Questions & Answers ({questions.length})</span>
            </button>
          </div>

          {/* Average Rating Breakdown */}
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-800">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-sm font-black text-white">{avgRating} / 5.0</span>
              <span className="text-xs text-slate-400">({reviews.length} Verified Reviews)</span>
            </div>
          )}
        </div>

        {/* TAB 1: CUSTOMER REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="space-y-8">
            
            {/* Review Submission Box / Verified Purchase Check */}
            <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-pink-400" />
                  <span>Write a Product Review</span>
                </h3>
                {hasPurchased ? (
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-slate-400 bg-slate-900 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-400" /> Purchase Required
                  </span>
                )}
              </div>

              {!user ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-xs text-slate-300">Please Sign In with your account to leave a verified review.</p>
                  <Button variant="primary" size="sm" onClick={openAuthModal}>
                    Sign In to Write Review
                  </Button>
                </div>
              ) : !hasPurchased ? (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs leading-relaxed flex items-start gap-3">
                  <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-black text-white">Verified Customer Review Guarantee:</strong>
                    Only customers who have previously ordered this product can write a review. Place an order for this item to unlock your review access!
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {reviewMessage && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>{reviewMessage}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <label className="text-xs font-bold text-slate-300">Your Rating *</label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="p-1 hover:scale-125 transition-transform"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= newRating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-700'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Review Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Excellent quality Jamdani Saree & fast delivery!"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Review Comment *</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Describe your experience with the product, fabric quality, size fit or performance..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 leading-relaxed font-sans"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="neon"
                      size="sm"
                      disabled={isSubmittingReview || !newComment.trim()}
                      type="submit"
                      className="shadow-lg font-black"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Verified Review</span>
                    </Button>
                  </div>
                </form>
              )}
            </div>

            {/* List of Published Reviews */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider">
                Published Reviews ({reviews.length})
              </h4>

              {reviews.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-950 border border-dashed border-slate-800 text-center text-xs text-slate-400">
                  ⭐ No customer reviews published for this product yet. Order this item to leave the first review!
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 p-0.5 flex items-center justify-center font-black text-xs text-white uppercase">
                            {rev.user_name.charAt(0)}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-white block">{rev.user_name}</span>
                            <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-800'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {rev.title && <h5 className="text-xs font-black text-white">{rev.title}</h5>}
                      <p className="text-xs text-slate-300 leading-relaxed">{rev.comment}</p>
                      <span className="text-[10px] text-slate-500 block text-right font-mono">
                        {new Date(rev.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: QUESTIONS & ANSWERS */}
        {activeTab === 'questions' && (
          <div className="space-y-8">
            
            {/* Ask Question Box */}
            <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-cyan-400" />
                  <span>Ask a Question about this Product</span>
                </h3>
                <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 rounded-full">
                  Admin Response Promised
                </span>
              </div>

              {!user ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-xs text-slate-300">Please Sign In to ask questions about this product.</p>
                  <Button variant="primary" size="sm" onClick={openAuthModal}>
                    Sign In to Ask Question
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleQuestionSubmit} className="space-y-4">
                  {questionMessage && (
                    <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold rounded-xl flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>{questionMessage}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Your Question *</label>
                    <textarea
                      required
                      rows={2}
                      placeholder="e.g. Is this Dhakai Jamdani 100% pure cotton? Does it come with a blouse piece?"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 leading-relaxed font-sans"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isSubmittingQuestion || !newQuestion.trim()}
                      type="submit"
                      className="shadow-lg font-black"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Post Question</span>
                    </Button>
                  </div>
                </form>
              )}
            </div>

            {/* List of Questions & Admin Answers */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider">
                Product Q&A Thread ({questions.length})
              </h4>

              {questions.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-950 border border-dashed border-slate-800 text-center text-xs text-slate-400">
                  ❓ No questions asked yet. Have a question about size, material or delivery? Ask above!
                </div>
              ) : (
                <div className="space-y-4">
                  {questions.map((q) => (
                    <div key={q.id} className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-xs text-cyan-400 shrink-0">
                            Q
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-400 block">{q.user_name} asked:</span>
                            <p className="text-xs font-black text-white leading-relaxed mt-0.5">{q.question}</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono shrink-0">
                          {new Date(q.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>

                      {/* Admin Answer Box */}
                      {q.answer ? (
                        <div className="ml-6 p-3.5 bg-gradient-to-r from-purple-950/60 to-pink-950/60 border border-purple-500/30 rounded-xl space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
                            <span className="text-[11px] font-black text-pink-300 uppercase tracking-wider">PichiPie Admin Answer:</span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed font-medium">{q.answer}</p>
                        </div>
                      ) : (
                        <div className="ml-6 p-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-[11px] text-slate-400 flex items-center justify-between">
                          <span>⏳ Awaiting Official Admin Answer...</span>

                          {/* Quick Admin Inline Answer (if user is admin) */}
                          {user?.role === 'admin' && (
                            <div className="flex items-center gap-2 w-full max-w-xs ml-4">
                              <input
                                type="text"
                                placeholder="Type admin answer..."
                                value={adminAnswerText[q.id] || ''}
                                onChange={(e) => setAdminAnswerText({ ...adminAnswerText, [q.id]: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none focus:border-pink-500"
                              />
                              <button
                                type="button"
                                onClick={() => handleAdminAnswerSubmit(q.id)}
                                className="px-2.5 py-1 bg-pink-600 hover:bg-pink-500 text-white font-bold text-[10px] rounded-lg shrink-0"
                              >
                                Answer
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

      {/* FREQUENTLY BOUGHT TOGETHER (Combos) */}
      {relatedCombos.length > 0 && (
        <div className="pt-12 border-t border-slate-800 space-y-6">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-pink-400" />
            <h2 className="text-2xl font-black text-white">Frequently Bought Together</h2>
          </div>
          <p className="text-xs text-slate-400">Bundle this product with matching items and save in BDT</p>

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

      {/* MOBILE STICKY ADD TO CART BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-slate-950/95 backdrop-blur-md border-t border-purple-500/30 z-40 flex items-center justify-between gap-4 shadow-2xl">
        <div>
          <span className="text-[10px] text-slate-400 font-bold block">Total Price</span>
          <span className="text-lg font-black text-white text-gradient-neon">
            {I18N.formatBDT(currentPrice * quantity)}
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          disabled={selectedVariant.stock_qty <= 0}
          onClick={() => addToCart(product, selectedVariant, quantity)}
          className="shadow-lg cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 text-cyan-300" />
          <span>Add to Cart ({I18N.formatBDT(currentPrice * quantity)})</span>
        </Button>
      </div>

    </div>
  );
};
