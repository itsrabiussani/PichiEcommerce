import React, { useState, useEffect } from 'react';
import { ProductWithVariants, Category } from '../types/database';
import { fetchProducts, fetchCategories } from '../lib/supabase';
import { ProductCard } from '../components/ProductCard';
import { I18N } from '../constants/i18n';
import { useCart } from '../context/CartContext';
import {
  Search,
  Filter,
  ArrowUpDown,
  X,
  SlidersHorizontal,
  Grid3X3,
  LayoutGrid,
  CheckCircle2,
} from 'lucide-react';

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

  const [gridCols, setGridCols] = useState<3 | 4>(3);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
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
      } else {
        setSelectedCatId('all');
      }
      setLoading(false);
    }
    loadData();
  }, [initialCategorySlug]);

  const parentCategories = categories.filter((c) => c.parent_category === null);
  const selectedCatObj = categories.find((c) => c.id === selectedCatId || c.slug === selectedCatId);
  const activeParentId = selectedCatObj
    ? selectedCatObj.parent_category || selectedCatObj.id
    : null;
  const activeSubCategories = activeParentId
    ? categories.filter((c) => c.parent_category === activeParentId)
    : [];

  const filteredProducts = products.filter((p) => {
    let matchesCategory = selectedCatId === 'all';
    if (!matchesCategory) {
      if (selectedCatObj) {
        if (selectedCatObj.parent_category === null) {
          const childCatIds = categories
            .filter((c) => c.parent_category === selectedCatObj.id)
            .map((c) => c.id);
          matchesCategory =
            p.category_id === selectedCatObj.id ||
            (Boolean(p.category_id) && childCatIds.includes(p.category_id!)) ||
            p.category?.parent_category === selectedCatObj.id;
        } else {
          matchesCategory =
            p.category_id === selectedCatObj.id || p.category?.slug === selectedCatObj.slug;
        }
      } else {
        matchesCategory =
          p.category_id === selectedCatId || p.category?.parent_category === selectedCatId;
      }
    }

    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(search.toLowerCase()));

    const matchesPrice = p.base_price >= minPrice && p.base_price <= maxPrice;
    const totalStock = p.variants.reduce((acc, v) => acc + v.stock_qty, 0);
    const matchesStock = !inStockOnly || totalStock > 0;
    const matchesSize =
      selectedSize === 'all' || p.variants.some((v) => v.attributes.size === selectedSize);

    return matchesCategory && matchesSearch && matchesPrice && matchesStock && matchesSize;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.base_price - b.base_price;
    if (sortBy === 'price-desc') return b.base_price - a.base_price;
    return 0;
  });

  const displayedProducts = sortedProducts.slice(0, visibleCount);

  const resetFilters = () => {
    setSelectedCatId('all');
    setMinPrice(0);
    setMaxPrice(10000);
    setInStockOnly(false);
    setSelectedSize('all');
    setSearch('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Editorial Catalog Header */}
      <div className="p-6 sm:p-10 rounded-3xl bg-[#F3EFE8] border border-[#1A1A1A]/10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#9E2A2B]">Bangladesh Storefront</span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight">
              {selectedCatObj ? selectedCatObj.name : 'Complete Catalog'}
            </h1>
            <p className="text-xs sm:text-sm text-[#4A4742] max-w-xl leading-relaxed">
              Handwoven Dhakai Jamdani sarees, glass churi bangles, velvet cosmetics, organic linen menswear, and fast GaN tech.
            </p>
          </div>

          <div className="bg-white border border-[#1A1A1A]/10 px-4 py-3 rounded-xl inline-flex items-center gap-3 shrink-0">
            <CheckCircle2 className="w-5 h-5 text-[#1F6F50]" aria-hidden="true" />
            <div>
              <span className="text-xs font-semibold text-[#1A1A1A] block tabular-nums">
                {filteredProducts.length} items available
              </span>
              <span className="text-[11px] text-[#767168]">Cash on Delivery nationwide</span>
            </div>
          </div>
        </div>

        {/* Department Tabs */}
        <div className="pt-4 border-t border-[#1A1A1A]/10 space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCatId('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCatId === 'all'
                  ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                  : 'bg-white border border-[#1A1A1A]/10 text-[#4A4742] hover:text-[#1A1A1A]'
              }`}
            >
              All ({products.length})
            </button>

            {parentCategories.map((pCat) => {
              const isActive = activeParentId === pCat.id;
              return (
                <button
                  key={pCat.id}
                  type="button"
                  onClick={() => setSelectedCatId(pCat.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                      : 'bg-white border border-[#1A1A1A]/10 text-[#4A4742] hover:text-[#1A1A1A]'
                  }`}
                >
                  {pCat.name}
                </button>
              );
            })}
          </div>

          {activeSubCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1A1A1A]/10">
              <span className="text-[11px] font-medium text-[#767168] mr-1">Sub-collections:</span>
              <button
                type="button"
                onClick={() => setSelectedCatId(activeParentId!)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedCatId === activeParentId
                    ? 'bg-[#9E2A2B] text-[#FAF8F5]'
                    : 'bg-white border border-[#1A1A1A]/10 text-[#4A4742] hover:text-[#1A1A1A]'
                }`}
              >
                All in department
              </button>
              {activeSubCategories.map((sub) => {
                const isSubActive = selectedCatId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedCatId(sub.id)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      isSubActive
                        ? 'bg-[#9E2A2B] text-[#FAF8F5]'
                        : 'bg-white border border-[#1A1A1A]/10 text-[#4A4742] hover:text-[#1A1A1A]'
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

      {/* Main Content: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="p-5 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-5 sticky top-24">
            <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
              <span className="text-xs font-semibold text-[#1A1A1A] inline-flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
                <span>Filters</span>
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] font-medium text-[#9E2A2B] hover:underline cursor-pointer"
              >
                Reset
              </button>
            </div>

            <div>
              <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                Search catalog
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#767168] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  placeholder="Saree, watch, charger"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/12 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                Department
              </label>
              <select
                value={selectedCatId}
                onChange={(e) => setSelectedCatId(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/12 rounded-xl px-3 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] cursor-pointer"
              >
                <option value="all">All departments ({products.length})</option>
                {parentCategories.map((pCat) => {
                  const subCats = categories.filter((c) => c.parent_category === pCat.id);
                  return (
                    <optgroup key={pCat.id} label={pCat.name}>
                      <option value={pCat.id}>All {pCat.name}</option>
                      {subCats.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5 tabular-nums">
                Max price: {I18N.formatBDT(maxPrice)}
              </label>
              <input
                type="range"
                min="200"
                max="10000"
                step="200"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#9E2A2B] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#767168] mt-1 tabular-nums">
                <span>৳200</span>
                <span>৳10,000+</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">Size</label>
              <div className="flex flex-wrap gap-1.5">
                {['all', 'S', 'M', 'L', 'XL', '2.4', '2.6', '32', '34'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#FAF8F5]'
                        : 'bg-[#FAF8F5] border-[#1A1A1A]/12 text-[#4A4742] hover:text-[#1A1A1A]'
                    }`}
                  >
                    {sz === 'all' ? 'All' : sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#1A1A1A]/10">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#1A1A1A]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded accent-[#9E2A2B]"
                />
                <span>In-stock only</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 space-y-6">
          <div className="p-4 bg-white rounded-2xl border border-[#1A1A1A]/10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden px-3.5 py-2 bg-[#FAF8F5] border border-[#1A1A1A]/15 text-[#1A1A1A] text-xs font-medium rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#9E2A2B]" />
              <span>Filters</span>
            </button>

            <span className="text-xs text-[#4A4742] hidden sm:inline-block tabular-nums">
              Showing <strong className="text-[#1A1A1A]">{displayedProducts.length}</strong> of{' '}
              <strong className="text-[#1A1A1A]">{sortedProducts.length}</strong> items
            </span>

            <div className="flex items-center gap-3 ml-auto">
              <div className="hidden sm:flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-xl border border-[#1A1A1A]/10">
                <button
                  type="button"
                  onClick={() => setGridCols(3)}
                  aria-label="3 column grid"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    gridCols === 3 ? 'bg-[#1A1A1A] text-[#FAF8F5]' : 'text-[#767168] hover:text-[#1A1A1A]'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGridCols(4)}
                  aria-label="4 column grid"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    gridCols === 4 ? 'bg-[#1A1A1A] text-[#FAF8F5]' : 'text-[#767168] hover:text-[#1A1A1A]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 bg-[#FAF8F5] border border-[#1A1A1A]/12 rounded-xl px-3 py-2 text-xs text-[#1A1A1A]">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#767168]" aria-hidden="true" />
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent focus:outline-none text-xs font-medium text-[#1A1A1A] cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-96 bg-[#F3EFE8] rounded-2xl border border-[#1A1A1A]/8" />
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-2">
              <Filter className="w-10 h-10 stroke-1 text-[#767168] mx-auto" />
              <h3 className="font-serif text-xl font-semibold text-[#1A1A1A]">
                No matching items found
              </h3>
              <p className="text-xs text-[#767168]">
                Adjust your filters or search query to explore more products.
              </p>
            </div>
          ) : (
            <>
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 ${
                  gridCols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                } gap-6`}
              >
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelectProduct={onSelectProduct}
                    onQuickAdd={(p) => addToCart(p, p.variants[0], 1)}
                  />
                ))}
              </div>

              {displayedProducts.length < sortedProducts.length && (
                <div className="text-center pt-6">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="px-7 py-3 bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] text-xs font-semibold rounded-xl transition-colors cursor-pointer tabular-nums"
                  >
                    Load More ({sortedProducts.length - displayedProducts.length} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/40 flex justify-end lg:hidden">
          <div className="w-full max-w-xs bg-[#FAF8F5] border-l border-[#1A1A1A]/15 p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-4">
                <h3 className="font-serif text-lg font-semibold text-[#1A1A1A]">Filter Catalog</h3>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="text-[#4A4742] hover:text-[#1A1A1A] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="text-xs font-medium text-[#1A1A1A] block mb-2 tabular-nums">
                  Max price: {I18N.formatBDT(maxPrice)}
                </label>
                <input
                  type="range"
                  min="200"
                  max="10000"
                  step="200"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#9E2A2B] cursor-pointer"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#1A1A1A]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded accent-[#9E2A2B] cursor-pointer"
                />
                <span>In-stock only</span>
              </label>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(false)}
              className="w-full py-3 bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] font-semibold rounded-xl text-xs cursor-pointer transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
