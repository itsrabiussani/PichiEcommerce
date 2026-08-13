import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProductWithVariants, Category } from '../types/database';
import { fetchProducts, fetchCategories } from '../lib/supabase';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { I18N } from '../constants/i18n';
import { Search, Filter, ArrowUpDown, X, SlidersHorizontal, Grid3X3, LayoutGrid, Sparkles, CheckCircle2 } from 'lucide-react';

interface ProductListingPageProps {
  onSelectProduct: (product: ProductWithVariants) => void;
  initialCategorySlug?: string;
}

export const ProductListingPage: React.FC<ProductListingPageProps> = ({
  onSelectProduct,
  initialCategorySlug,
}) => {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Layout View State (3 Columns vs 4 Columns)
  const [gridCols, setGridCols] = useState<3 | 4>(3);

  // Filter States
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Pagination State
  const [visibleCount, setVisibleCount] = useState<number>(12);

  const { addToCart } = useCart();

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [prods, cats] = await Promise.all([fetchProducts(), fetchCategories()]);
      setProducts(prods);
      setCategories(cats);

      if (initialCategorySlug) {
        const found = cats.find((c) => c.slug === initialCategorySlug);
        if (found) setSelectedCatId(found.id);
      }
      setLoading(false);
    }
    loadData();
  }, [initialCategorySlug]);

  const parentCategories = categories.filter((c) => c.parent_category === null);
  const selectedCatObj = categories.find((c) => c.id === selectedCatId || c.slug === selectedCatId);
  const activeParentId = selectedCatObj
    ? (selectedCatObj.parent_category || selectedCatObj.id)
    : null;
  const activeSubCategories = activeParentId
    ? categories.filter((c) => c.parent_category === activeParentId)
    : [];

  const filteredProducts = products.filter((p) => {
    let matchesCategory = selectedCatId === 'all';
    if (!matchesCategory) {
      if (selectedCatObj) {
        if (selectedCatObj.parent_category === null) {
          // Parent Category chosen: include all products under its subcategories
          const childCatIds = categories.filter((c) => c.parent_category === selectedCatObj.id).map((c) => c.id);
          matchesCategory =
            p.category_id === selectedCatObj.id ||
            (Boolean(p.category_id) && childCatIds.includes(p.category_id!)) ||
            p.category?.parent_category === selectedCatObj.id;
        } else {
          // Subcategory chosen: match exact subcategory
          matchesCategory = p.category_id === selectedCatObj.id || p.category?.slug === selectedCatObj.slug;
        }
      } else {
        matchesCategory = p.category_id === selectedCatId || p.category?.parent_category === selectedCatId;
      }
    }

    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(search.toLowerCase()));

    const matchesPrice = p.base_price >= minPrice && p.base_price <= maxPrice;

    const totalStock = p.variants.reduce((acc, v) => acc + v.stock_qty, 0);
    const matchesStock = !inStockOnly || totalStock > 0;

    const matchesSize =
      selectedSize === 'all' ||
      p.variants.some((v) => v.attributes.size === selectedSize);

    return matchesCategory && matchesSearch && matchesPrice && matchesStock && matchesSize;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.base_price - b.base_price;
    if (sortBy === 'price-desc') return b.base_price - a.base_price;
    return 0;
  });

  const displayedProducts = sortedProducts.slice(0, visibleCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* World-Class Header Banner */}
      <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-slate-900 via-purple-950/70 to-slate-950 border border-purple-500/30 shadow-2xl relative overflow-hidden space-y-6">
        
        <div className="absolute top-0 right-0 w-80 h-80 bg-pink-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black text-pink-300 bg-pink-950/80 border border-pink-500/40 mb-3 shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>SHOP ALL PRODUCTS • BANGLADESH STORE</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {selectedCatObj ? selectedCatObj.name : 'Full BD Lifestyle Catalog'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
              Explore Dhakai Jamdani sarees, 24-piece glass churi bangles, velvet lipsticks, organic linen shirts & 65W fast chargers in BDT.
            </p>
          </div>

          {/* Quick Active Items Count */}
          <div className="bg-slate-950/90 border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-3 shrink-0 shadow-lg">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="text-xs font-black text-white block">{filteredProducts.length} Items Found</span>
              <span className="text-[10px] text-slate-400">Cash on Delivery Available</span>
            </div>
          </div>
        </div>

        {/* Level 1: Main Parent Category Tabs */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3 relative z-10">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCatId('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                selectedCatId === 'all'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                  : 'bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              All Products ({products.length})
            </button>
            {parentCategories.map((pCat) => {
              const isActive = activeParentId === pCat.id;
              return (
                <button
                  key={pCat.id}
                  onClick={() => setSelectedCatId(pCat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                      : 'bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {pCat.name}
                </button>
              );
            })}
          </div>

          {/* Level 2: Sub-category Pills (Shown when a parent category is active) */}
          {activeSubCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/50">
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider mr-1">Sub-departments:</span>
              <button
                onClick={() => setSelectedCatId(activeParentId!)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedCatId === activeParentId
                    ? 'bg-pink-500/20 border border-pink-400 text-pink-300'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                All Under Dept
              </button>
              {activeSubCategories.map((sub) => {
                const isSubActive = selectedCatId === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedCatId(sub.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isSubActive
                        ? 'bg-pink-500/20 border border-pink-400 text-pink-300 shadow-sm'
                        : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {sub.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Main Content Grid: Filter Sidebar + Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Filter Sidebar (Desktop) */}
        <div className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 space-y-6 sticky top-24 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-pink-400" /> Filter Options
              </span>
              <button
                onClick={() => {
                  setSelectedCatId('all');
                  setMinPrice(0);
                  setMaxPrice(10000);
                  setInStockOnly(false);
                  setSelectedSize('all');
                  setSearch('');
                }}
                className="text-[10px] font-bold text-pink-400 hover:underline cursor-pointer"
              >
                Reset All
              </button>
            </div>

            {/* Search Input */}
            <div>
              <label className="text-xs font-extrabold text-slate-300 block mb-1.5">Search Catalog</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Saree, watch, charger..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Category Selector */}
            <div>
              <label className="text-xs font-extrabold text-slate-300 block mb-1.5">Select Department</label>
              <select
                value={selectedCatId}
                onChange={(e) => setSelectedCatId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 cursor-pointer font-semibold"
              >
                <option value="all" className="bg-slate-900 font-bold">All Departments ({products.length})</option>
                {parentCategories.map((pCat) => {
                  const subCats = categories.filter((c) => c.parent_category === pCat.id);
                  return (
                    <optgroup key={pCat.id} label={pCat.name} className="bg-slate-900 font-bold text-pink-400">
                      <option value={pCat.id} className="bg-slate-900 text-white font-extrabold">
                        ● All {pCat.name}
                      </option>
                      {subCats.map((sub) => (
                        <option key={sub.id} value={sub.id} className="bg-slate-900 text-slate-300 font-normal">
                          &nbsp;&nbsp;└ {sub.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>

            {/* Price Range Filter (BDT ৳) */}
            <div>
              <label className="text-xs font-extrabold text-slate-300 block mb-1.5">
                Max Price: {I18N.formatBDT(maxPrice)}
              </label>
              <input
                type="range"
                min="200"
                max="10000"
                step="200"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-pink-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1">
                <span>৳200</span>
                <span>৳10,000+</span>
              </div>
            </div>

            {/* Size Filter */}
            <div>
              <label className="text-xs font-extrabold text-slate-300 block mb-1.5">Size Filter</label>
              <div className="flex flex-wrap gap-1.5">
                {['all', 'S', 'M', 'L', 'XL', '2.4', '2.6', '32', '34'].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-all cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 border-purple-400 text-white shadow-md'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {sz === 'all' ? 'All' : sz}
                  </button>
                ))}
              </div>
            </div>

            {/* In Stock Toggle */}
            <div className="pt-2 border-t border-slate-800/80">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-extrabold text-slate-300">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-pink-500 focus:ring-pink-500"
                />
                <span>Show In-Stock Only</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Main Product Grid Area */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Top Grid Toolbar Controls */}
          <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4 shadow-md">
            
            {/* Mobile Filter Button */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden px-4 py-2 bg-slate-950 border border-slate-800 text-white text-xs font-extrabold rounded-xl flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4 text-pink-400" /> Filters
            </button>

            {/* Total Results text */}
            <span className="text-xs font-extrabold text-slate-300 hidden sm:inline-block">
              Showing <strong className="text-white">{displayedProducts.length}</strong> of <strong className="text-white">{sortedProducts.length}</strong> products
            </span>

            {/* Sort & Grid Columns Controls */}
            <div className="flex items-center gap-3 ml-auto">
              
              {/* Grid Column Layout Switcher (Desktop) */}
              <div className="hidden sm:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setGridCols(3)}
                  className={`p-1.5 rounded-lg transition-all ${
                    gridCols === 3 ? 'bg-purple-600 text-white' : 'text-slate-500 hover:text-white'
                  }`}
                  title="3 Columns Grid"
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setGridCols(4)}
                  className={`p-1.5 rounded-lg transition-all ${
                    gridCols === 4 ? 'bg-purple-600 text-white' : 'text-slate-500 hover:text-white'
                  }`}
                  title="4 Columns Grid"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300">
                <ArrowUpDown className="w-3.5 h-3.5 text-pink-400" />
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="bg-transparent focus:outline-none text-xs font-extrabold text-white cursor-pointer"
                >
                  <option value="featured" className="bg-slate-900">Featured Drops</option>
                  <option value="price-asc" className="bg-slate-900">Price: BDT Low → High</option>
                  <option value="price-desc" className="bg-slate-900">Price: BDT High → Low</option>
                </select>
              </div>

            </div>

          </div>

          {/* Product Grid Render */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 bg-slate-900 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="text-center py-20 text-slate-400 bg-slate-900/40 rounded-3xl border border-slate-800">
              <Filter className="w-12 h-12 stroke-1 text-slate-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white">No matching products found</h3>
              <p className="text-xs text-slate-400 mt-1">Try resetting your filter parameters or search term.</p>
            </div>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`grid grid-cols-1 sm:grid-cols-2 ${
                  gridCols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                } gap-6`}
              >
                {displayedProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                  >
                    <ProductCard
                      product={product}
                      onSelectProduct={onSelectProduct}
                      onQuickAdd={(p) => addToCart(p, p.variants[0], 1)}
                    />
                  </motion.div>
                ))}
              </motion.div>

              {/* Load More Button */}
              {displayedProducts.length < sortedProducts.length && (
                <div className="text-center pt-8">
                  <button
                    onClick={() => setVisibleCount((prev) => prev + 6)}
                    className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-black rounded-2xl transition-all shadow-xl active:scale-95 cursor-pointer"
                  >
                    Load More Products ({sortedProducts.length - displayedProducts.length} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Bottom-Sheet Drawer */}
      <AnimatePresence>
        {isMobileFilterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex justify-end lg:hidden"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-full max-w-xs bg-slate-900 border-l border-slate-800 p-6 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <h3 className="text-base font-black text-white">Filter Products</h3>
                  <button onClick={() => setIsMobileFilterOpen(false)} className="text-slate-400 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-slate-300 block mb-1.5">Max Price: {I18N.formatBDT(maxPrice)}</label>
                  <input
                    type="range"
                    min="200"
                    max="10000"
                    step="200"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-pink-500 cursor-pointer"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-extrabold text-slate-300">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="rounded text-pink-500 cursor-pointer"
                  />
                  <span>Show In-Stock Only</span>
                </label>
              </div>

              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black rounded-xl text-xs cursor-pointer"
              >
                Apply Filters
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
