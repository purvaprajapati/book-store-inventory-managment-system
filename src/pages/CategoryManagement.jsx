import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiFolder, FiUser, FiBookOpen } from "react-icons/fi";

export const CategoryManagement = () => {
  const {
    books,
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    authors,
    addAuthor,
    updateAuthor,
    deleteAuthor
  } = useApp();

  // Tab State: 'categories' or 'authors'
  const [activeTab, setActiveTab] = useState("categories");

  // Search States
  const [categorySearch, setCategorySearch] = useState("");
  const [authorSearch, setAuthorSearch] = useState("");

  // Form States (Common Modals)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // holds category or author
  
  // Category Form Fields
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Author Form Fields
  const [authName, setAuthName] = useState("");
  const [authBio, setAuthBio] = useState("");

  const handleOpenAddModal = () => {
    setEditingItem(null);
    if (activeTab === "categories") {
      setCatName("");
      setCatDesc("");
    } else {
      setAuthName("");
      setAuthBio("");
    }
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    if (activeTab === "categories") {
      setCatName(item.name);
      setCatDesc(item.description || "");
    } else {
      setAuthName(item.name);
      setAuthBio(item.bio || "");
    }
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (activeTab === "categories") {
      if (!catName.trim()) return;
      const payload = { name: catName, description: catDesc };
      if (editingItem) {
        updateCategory({ ...editingItem, ...payload });
      } else {
        addCategory(payload);
      }
    } else {
      if (!authName.trim()) return;
      const payload = { name: authName, bio: authBio };
      if (editingItem) {
        updateAuthor({ ...editingItem, ...payload });
      } else {
        addAuthor(payload);
      }
    }

    handleModalClose();
  };

  // 1. Calculate Real-Time Book Counts
  const getCategoryBookCount = (catName) => {
    return books.filter((b) => b.category === catName).length;
  };

  const getAuthorBookCount = (authName) => {
    return books.filter((b) => b.author === authName).length;
  };

  // 2. Search Filters
  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(categorySearch.toLowerCase()))
  );

  const filteredAuthors = authors.filter((a) =>
    a.name.toLowerCase().includes(authorSearch.toLowerCase()) ||
    (a.bio && a.bio.toLowerCase().includes(authorSearch.toLowerCase()))
  );

  return (
    <DashboardLayout>
      {/* Tab pill selectors */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("categories")}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "categories"
                ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            Manage Categories
          </button>
          <button
            onClick={() => setActiveTab("authors")}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "authors"
                ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            Manage Authors
          </button>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 text-white bg-brand-500 hover:bg-brand-600 font-bold rounded-xl shadow-lg shadow-brand-500/15 text-xs transition-colors cursor-pointer"
        >
          <FiPlus className="w-4.5 h-4.5" />
          {activeTab === "categories" ? "Add Category" : "Add Author"}
        </button>
      </div>

      {/* CATEGORIES TAB SECTION */}
      {activeTab === "categories" && (
        <div className="space-y-4 animate-slide-in">
          {/* Category Search bar */}
          <div className="relative max-w-md w-full">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
            <input
              type="text"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              placeholder="Search genres by name or description..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCategories.map((cat) => {
              const count = getCategoryBookCount(cat.name);
              return (
                <div
                  key={cat.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between gap-5 group"
                >
                  <div className="space-y-3 text-left">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-brand-50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400 rounded-2xl border border-brand-100 dark:border-brand-900/10">
                        <FiFolder className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-850 dark:text-white leading-tight">
                          {cat.name}
                        </h4>
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          <FiBookOpen className="w-3.5 h-3.5" />
                          {count} Books
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans min-h-[36px] line-clamp-2">
                      {cat.description || "No description provided."}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-850">
                    <button
                      onClick={() => handleOpenEditModal(cat)}
                      className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-550 rounded-xl transition-all"
                      title="Edit Category"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/35 text-rose-600 rounded-xl transition-all"
                      title="Delete Category"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AUTHORS TAB SECTION */}
      {activeTab === "authors" && (
        <div className="space-y-4 animate-slide-in">
          {/* Author Search bar */}
          <div className="relative max-w-md w-full">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
            <input
              type="text"
              value={authorSearch}
              onChange={(e) => setAuthorSearch(e.target.value)}
              placeholder="Search authors by name or biography..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAuthors.map((auth) => {
              const count = getAuthorBookCount(auth.name);
              return (
                <div
                  key={auth.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3 text-left">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-brand-650 dark:text-brand-400 rounded-2xl border border-indigo-100 dark:border-indigo-900/10">
                        <FiUser className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-850 dark:text-white leading-tight">
                          {auth.name}
                        </h4>
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          <FiBookOpen className="w-3.5 h-3.5" />
                          {count} Books Written
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans min-h-[36px] line-clamp-2">
                      {auth.bio || "No professional biography recorded."}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-850">
                    <button
                      onClick={() => handleOpenEditModal(auth)}
                      className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-550 rounded-xl transition-all"
                      title="Edit Profile"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteAuthor(auth.id)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/35 text-rose-600 rounded-xl transition-all"
                      title="Remove Author"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* COMBINED ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-slide-in">
            <h3 className="text-base font-black text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              {editingItem ? "Edit Record Details" : activeTab === "categories" ? "Add Category" : "Add Author"}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {activeTab === "categories" ? (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Science Fiction"
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                      Category Description
                    </label>
                    <textarea
                      rows="3"
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      placeholder="Describe what genre details this category represents..."
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                      Author Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="e.g. Stephen Hawking"
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                      Biographical Summary
                    </label>
                    <textarea
                      rows="3"
                      value={authBio}
                      onChange={(e) => setAuthBio(e.target.value)}
                      placeholder="Write a brief professional background or history..."
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                    />
                  </div>
                </>
              )}

              {/* Form operations */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleModalClose}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-55 dark:hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-brand-500 hover:bg-brand-600 rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
