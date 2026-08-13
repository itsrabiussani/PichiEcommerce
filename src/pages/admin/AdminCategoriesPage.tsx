import React, { useState, useEffect } from 'react';
import { Category } from '../../types/database';
import { fetchCategories } from '../../lib/supabase';
import { Plus, Edit2, Trash2, Tag, Layers, X } from 'lucide-react';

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white">Categories Management</h2>
          <p className="text-xs text-slate-400 mt-0.5">Manage parent categories and subcategory relationships</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-purple-600/30"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="bg-slate-900/80 rounded-3xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="h-64 bg-slate-950 animate-pulse" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="p-4">Category Name</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Parent Category</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {categories.map((cat) => {
                  const isParent = cat.parent_category === null;
                  const parentObj = categories.find((c) => c.id === cat.parent_category);
                  return (
                    <tr key={cat.id} className="hover:bg-slate-950/40 transition-colors">
                      <td className="p-4 font-extrabold text-white flex items-center gap-2">
                        <Tag className="w-4 h-4 text-pink-400" />
                        <span>{cat.name}</span>
                      </td>
                      <td className="p-4 font-mono text-cyan-400">{cat.slug}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isParent
                              ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {isParent ? 'Parent Category' : 'Subcategory'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400">
                        {parentObj ? parentObj.name : '—'}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button className="p-2 text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 transition-all">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-rose-400 bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 transition-all">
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

      {/* Add Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-pink-400" /> Add Category
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1">Category Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Saree or Women's Clothing"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Slug</label>
                <input
                  type="text"
                  placeholder="e.g. saree"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Parent Category</label>
                <select
                  value={formData.parent_category}
                  onChange={(e) => setFormData({ ...formData, parent_category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value="" className="bg-slate-900">None (Top-Level Parent Category)</option>
                  {parentCategories.map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-slate-900">
                      Parent: {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-black shadow-lg"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
