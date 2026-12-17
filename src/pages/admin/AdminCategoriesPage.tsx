import React, { useState, useEffect } from 'react';
import { Category } from '../../types/database';
import { fetchCategories } from '../../lib/supabase';
import { Plus, Edit2, Trash2, Tag, Layers, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    parent_category: '',
    image_url: '',
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const cats = await fetchCategories();
      setCategories(cats);
      setLoading(false);
    }
    loadData();
  }, []);

  const parentCategories = categories.filter((c) => c.parent_category === null);

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const newCat: Category = {
      id: 'cat-new-' + Math.random().toString(36).substring(2, 8),
      name: formData.name,
      slug: formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      parent_category: formData.parent_category || null,
      image_url: formData.image_url || null,
    };

    setCategories([...categories, newCat]);
    setIsModalOpen(false);
    setFormData({ name: '', slug: '', parent_category: '', image_url: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-[#1A1A1A]/10">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
            Categories Management
          </h2>
          <p className="text-xs text-[#767168] mt-0.5">
            Manage parent departments and subcategory relationships
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Add Category
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-[#1A1A1A]/10 overflow-hidden">
        {loading ? (
          <div className="h-64 bg-[#F3EFE8]" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-[#767168] font-semibold border-b border-[#1A1A1A]/10">
                <tr>
                  <th className="p-4">Category Name</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Parent Department</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]/8 text-[#4A4742]">
                {categories.map((cat) => {
                  const isParent = cat.parent_category === null;
                  const parentObj = categories.find((c) => c.id === cat.parent_category);
                  return (
                    <tr key={cat.id} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="p-4 font-semibold text-[#1A1A1A] flex items-center gap-2">
                        <Tag className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                        <span>{cat.name}</span>
                      </td>
                      <td className="p-4 font-mono text-[#4A4742]">{cat.slug}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                            isParent
                              ? 'bg-[#9E2A2B]/10 text-[#9E2A2B] border-[#9E2A2B]/20'
                              : 'bg-[#F3EFE8] text-[#4A4742] border-[#1A1A1A]/10'
                          }`}
                        >
                          {isParent ? 'Department' : 'Subcategory'}
                        </span>
                      </td>
                      <td className="p-4 text-[#767168]">{parentObj ? parentObj.name : '—'}</td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          type="button"
                          aria-label={`Edit ${cat.name}`}
                          className="p-2 text-[#4A4742] hover:text-[#1A1A1A] bg-[#FAF8F5] hover:bg-[#F3EFE8] rounded-lg border border-[#1A1A1A]/10 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          className="p-2 text-[#767168] hover:text-[#B91C1C] bg-[#FAF8F5] hover:bg-[#FEF2F2] rounded-lg border border-[#1A1A1A]/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/45">
          <div className="relative w-full max-w-md bg-white border border-[#1A1A1A]/15 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-4">
              <h3 className="font-serif text-lg font-semibold text-[#1A1A1A] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#9E2A2B]" /> Add Category
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#767168] hover:text-[#1A1A1A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="font-medium text-[#1A1A1A] block mb-1">Category Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Saree or Women's Clothing"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div>
                <label className="font-medium text-[#1A1A1A] block mb-1">Slug</label>
                <input
                  type="text"
                  placeholder="e.g. saree"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] font-mono"
                />
              </div>

              <div>
                <label className="font-medium text-[#1A1A1A] block mb-1">Parent Department</label>
                <select
                  value={formData.parent_category}
                  onChange={(e) => setFormData({ ...formData, parent_category: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] cursor-pointer"
                >
                  <option value="">None (Top-Level Department)</option>
                  {parentCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      Parent: {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-medium text-[#1A1A1A] block mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div className="pt-4 border-t border-[#1A1A1A]/10 flex justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save Category
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
