import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { useDebounce } from "../hooks/useDebounce";
import { BarcodeGenerator, QRCodeGenerator } from "../components/CodeGenerators";
import {
  FiPlus,
  FiSearch,
  FiFilter,
  FiList,
  FiGrid,
  FiDownload,
  FiUpload,
  FiTrash2,
  FiEdit2,
  FiCopy,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
  FiUploadCloud,
  FiRotateCcw,
  FiX
} from "react-icons/fi";

export const BookManagement = () => {
  const {
    books,
    addBook,
    updateBook,
    deleteBook,
    undoDeleteBook,
    duplicateBook,
    bulkUploadBooks,
    deletedBookTrash,
    categories,
    authors,
    settings
  } = useApp();

  // Layout View States
  const [isGridView, setIsGridView] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentBook, setCurrentBook] = useState(null);

  // Search & Filter States
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedAuthor, setSelectedAuthor] = useState("All");
  const [selectedStockStatus, setSelectedStockStatus] = useState("All");
  const [maxPriceFilter, setMaxPriceFilter] = useState("");
  const [sortBy, setSortBy] = useState("name"); // name, price, quantity

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Book Form States
  const [formBook, setFormBook] = useState({
    title: "",
    isbn: "",
    author: "",
    publisher: "",
    category: "",
    language: "English",
    edition: "1st Edition",
    description: "",
    purchasePrice: "",
    sellingPrice: "",
    quantity: "",
    shelfNumber: "",
    barcode: "",
    status: "Available",
    coverColor: "from-indigo-600 to-slate-900"
  });

  const [coverPreview, setCoverPreview] = useState("");
  const fileInputRef = useRef(null);

  // Reset pagination on search filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedCategory, selectedAuthor, selectedStockStatus, maxPriceFilter, sortBy]);

  // Handle Book Form changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormBook((prev) => ({ ...prev, [name]: value }));
  };

  // Drag and Drop simulation cover conversion
  const handleCoverUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setCoverPreview(e.target.result);
      setFormBook((prev) => ({
        ...prev,
        coverColor: "", // Clear gradient if custom photo uploaded
        customCover: e.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  // Submit form handler
  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (!formBook.category) {
      alert("Please select a book category");
      return;
    }

    const payload = {
      ...formBook,
      isbn: formBook.isbn || String(Date.now()),
      barcode: formBook.barcode || formBook.isbn || String(Date.now())
    };

    if (currentBook) {
      updateBook(payload);
    } else {
      addBook(payload);
    }

    closeFormModal();
  };

  const openAddModal = () => {
    setCurrentBook(null);
    setCoverPreview("");
    setFormBook({
      title: "",
      isbn: "",
      author: "",
      publisher: "",
      category: categories[0]?.name || "",
      language: "English",
      edition: "1st Edition",
      description: "",
      purchasePrice: "",
      sellingPrice: "",
      quantity: "",
      shelfNumber: "",
      barcode: "",
      status: "Available",
      coverColor: "from-indigo-600 to-slate-900"
    });
    setIsModalOpen(true);
  };

  const openEditModal = (book) => {
    setCurrentBook(book);
    setCoverPreview(book.customCover || "");
    setFormBook({ ...book });
    setIsModalOpen(true);
  };

  const closeFormModal = () => {
    setIsModalOpen(false);
    setCurrentBook(null);
  };

  const openPreviewModal = (book) => {
    setCurrentBook(book);
    setIsPreviewOpen(true);
  };

  const closePreviewModal = () => {
    setIsPreviewOpen(false);
    setCurrentBook(null);
  };

  // CSV Import parser (Simulated robust parser)
  const handleCSVImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split("\n");
      const headers = lines[0].split(",");
      const parsedBooks = [];

      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        const cols = lines[i].split(",");
        const item = {};
        
        headers.forEach((header, idx) => {
          const cleanHeader = header.trim().toLowerCase();
          const cleanVal = cols[idx] ? cols[idx].replace(/['"]+/g, '').trim() : "";
          
          if (cleanHeader === "price" || cleanHeader === "sellingprice") {
            item.sellingPrice = parseFloat(cleanVal) || 9.99;
          } else if (cleanHeader === "purchaseprice") {
            item.purchasePrice = parseFloat(cleanVal) || 4.99;
          } else if (cleanHeader === "quantity" || cleanHeader === "qty") {
            item.quantity = parseInt(cleanVal, 10) || 5;
          } else {
            item[cleanHeader] = cleanVal;
          }
        });

        parsedBooks.push({
          title: item.title || "Untitled Book",
          isbn: item.isbn || String(Date.now() + i),
          author: item.author || "Unknown Author",
          publisher: item.publisher || "BIMA Press",
          category: item.category || categories[0]?.name || "Fiction",
          language: item.language || "English",
          edition: item.edition || "1st Edition",
          description: item.description || "No description provided.",
          purchasePrice: item.purchasePrice || 5.00,
          sellingPrice: item.sellingPrice || 10.00,
          quantity: item.quantity || 10,
          shelfNumber: item.shelfnumber || "A-01",
          barcode: item.barcode || item.isbn || String(Date.now() + i),
          status: item.quantity > 0 ? "Available" : "Out of Stock",
          coverColor: "from-slate-650 to-indigo-900"
        });
      }
      
      if (parsedBooks.length > 0) {
        bulkUploadBooks(parsedBooks);
      }
    };
    reader.readAsText(file);
  };

  // CSV Exporter
  const handleCSVExport = () => {
    const headers = ["Title", "ISBN", "Author", "Publisher", "Category", "Quantity", "SellingPrice", "PurchasePrice", "ShelfNumber", "Status"];
    const csvRows = [headers.join(",")];

    filteredBooks.forEach((b) => {
      const row = [
        `"${b.title}"`,
        `"${b.isbn}"`,
        `"${b.author}"`,
        `"${b.publisher}"`,
        `"${b.category}"`,
        b.quantity,
        b.sellingPrice,
        b.purchasePrice,
        `"${b.shelfNumber}"`,
        `"${b.status}"`
      ];
      csvRows.push(row.join(","));
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("download", `bima_book_catalog_${new Date().toISOString().split("T")[0]}.csv`);
    a.click();
  };

  // 4. Filtration & Search Queries
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      book.isbn.includes(debouncedSearch) ||
      book.author.toLowerCase().includes(debouncedSearch.toLowerCase());

    const matchesCategory = selectedCategory === "All" || book.category === selectedCategory;
    const matchesAuthor = selectedAuthor === "All" || book.author === selectedAuthor;
    const matchesPrice = !maxPriceFilter || book.sellingPrice <= parseFloat(maxPriceFilter);

    let matchesStock = true;
    if (selectedStockStatus === "Available") matchesStock = book.quantity >= 5;
    else if (selectedStockStatus === "Low Stock") matchesStock = book.quantity > 0 && book.quantity < 5;
    else if (selectedStockStatus === "Out of Stock") matchesStock = book.quantity === 0;

    return matchesSearch && matchesCategory && matchesAuthor && matchesPrice && matchesStock;
  });

  // Sort Books
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (sortBy === "name") return a.title.localeCompare(b.title);
    if (sortBy === "price") return a.sellingPrice - b.sellingPrice;
    if (sortBy === "quantity") return a.quantity - b.quantity;
    return 0;
  });

  // Pagination bounds
  const totalPages = Math.ceil(sortedBooks.length / itemsPerPage) || 1;
  const paginatedBooks = sortedBooks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <DashboardLayout>
      {/* Undo banner warning */}
      {deletedBookTrash && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/35 rounded-2xl flex items-center justify-between text-slate-800 dark:text-amber-400 animate-slide-in text-sm font-semibold">
          <div className="flex items-center gap-2">
            <FiRotateCcw className="w-4 h-4 animate-spin" />
            <span>Deleted "{deletedBookTrash.title}". Do you wish to restore it?</span>
          </div>
          <button
            onClick={undoDeleteBook}
            className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-colors text-xs cursor-pointer"
          >
            Undo Delete
          </button>
        </div>
      )}

      {/* Header controls bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Title, Author, or ISBN..."
            className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
          />
        </div>

        {/* Buttons Operations */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* CSV Import */}
          <label className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 bg-white dark:bg-slate-900 text-xs font-bold rounded-2xl cursor-pointer transition-colors shadow-sm text-slate-650 dark:text-slate-350">
            <FiUpload className="w-4 h-4" />
            Import CSV
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVImport}
              className="hidden"
            />
          </label>

          {/* CSV Export */}
          <button
            onClick={handleCSVExport}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 bg-white dark:bg-slate-900 text-xs font-bold rounded-2xl cursor-pointer transition-colors shadow-sm text-slate-650 dark:text-slate-350"
          >
            <FiDownload className="w-4 h-4" />
            Export CSV
          </button>

          {/* Add Book */}
          <button
            onClick={openAddModal}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 text-white bg-brand-500 hover:bg-brand-600 font-bold rounded-2xl shadow-lg shadow-brand-500/15 transition-all text-xs active:scale-[0.98] cursor-pointer"
          >
            <FiPlus className="w-4 h-4" />
            Add New Book
          </button>
        </div>
      </div>

      {/* Advanced Filter panel drawer */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl grid grid-cols-2 md:grid-cols-6 gap-4">
        {/* Category Filter */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-55 dark:bg-slate-850 rounded-xl text-xs focus:ring-brand-500 text-slate-700 dark:text-slate-300 font-semibold"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Author Filter */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Author</span>
          <select
            value={selectedAuthor}
            onChange={(e) => setSelectedAuthor(e.target.value)}
            className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-55 dark:bg-slate-850 rounded-xl text-xs focus:ring-brand-500 text-slate-700 dark:text-slate-300 font-semibold"
          >
            <option value="All">All Authors</option>
            {authors.map((a) => (
              <option key={a.id} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Stock Filter */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stock Alert</span>
          <select
            value={selectedStockStatus}
            onChange={(e) => setSelectedStockStatus(e.target.value)}
            className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-55 dark:bg-slate-850 rounded-xl text-xs focus:ring-brand-500 text-slate-700 dark:text-slate-300 font-semibold"
          >
            <option value="All">All Stocks</option>
            <option value="Available">Available (&gt;= 5)</option>
            <option value="Low Stock">Low Stock (&lt; 5)</option>
            <option value="Out of Stock">Out of Stock (0)</option>
          </select>
        </div>

        {/* Price limit */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Max Price</span>
          <input
            type="number"
            placeholder="e.g. 50"
            value={maxPriceFilter}
            onChange={(e) => setMaxPriceFilter(e.target.value)}
            className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-55 dark:bg-slate-850 rounded-xl text-xs focus:ring-brand-500 text-slate-700 dark:text-slate-300 font-semibold"
          />
        </div>

        {/* Sort by */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sort By</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-55 dark:bg-slate-850 rounded-xl text-xs focus:ring-brand-500 text-slate-700 dark:text-slate-300 font-semibold"
          >
            <option value="name">Title Name</option>
            <option value="price">Selling Price</option>
            <option value="quantity">Stock Quantity</option>
          </select>
        </div>

        {/* View Toggle grid/list */}
        <div className="space-y-1 flex flex-col justify-end">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-center md:text-left">
            View Mode
          </span>
          <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800/40 p-1 rounded-xl">
            <button
              onClick={() => setIsGridView(false)}
              className={`py-1.5 flex justify-center items-center rounded-lg transition-colors ${
                !isGridView
                  ? "bg-white dark:bg-slate-700 shadow-sm text-brand-600 dark:text-white"
                  : "text-slate-455 hover:text-slate-650"
              }`}
            >
              <FiList className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsGridView(true)}
              className={`py-1.5 flex justify-center items-center rounded-lg transition-colors ${
                isGridView
                  ? "bg-white dark:bg-slate-700 shadow-sm text-brand-600 dark:text-white"
                  : "text-slate-455 hover:text-slate-650"
              }`}
            >
              <FiGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Catalog Render (List vs. Grid) */}
      {paginatedBooks.length === 0 ? (
        <div className="p-20 text-center bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl flex flex-col items-center gap-4">
          <FiSearch className="w-12 h-12 text-slate-300 dark:text-slate-700 animate-bounce" />
          <h4 className="text-base font-bold text-slate-850 dark:text-white">No Books Found</h4>
          <p className="text-xs text-slate-400 max-w-sm">
            Try adjusting your debounced keywords, filters, or import some books through a standard CSV template!
          </p>
        </div>
      ) : isGridView ? (
        /* GRID CARD VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedBooks.map((book) => {
            const isLow = book.quantity > 0 && book.quantity < 5;
            const isOut = book.quantity === 0;

            return (
              <div
                key={book.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group"
              >
                {/* Book cover visual header */}
                <div
                  className={`h-40 bg-gradient-to-tr ${
                    book.customCover ? "bg-slate-100" : book.coverColor || "from-brand-500 to-indigo-800"
                  } relative flex items-center justify-center p-6 text-white`}
                >
                  {book.customCover ? (
                    <img
                      src={book.customCover}
                      alt="Book Cover"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="text-center space-y-1.5 z-10">
                      <p className="text-xs tracking-widest font-black uppercase drop-shadow-md">
                        {book.category}
                      </p>
                      <h4 className="text-sm font-extrabold line-clamp-2 leading-snug drop-shadow-md">
                        {book.title}
                      </h4>
                      <p className="text-[10px] opacity-75 font-sans truncate drop-shadow-sm">
                        {book.author}
                      </p>
                    </div>
                  )}
                  {/* Status pills floating */}
                  <span
                    className={`absolute top-4 right-4 px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                      isOut
                        ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/20"
                        : isLow
                        ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/20"
                        : "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/20"
                    }`}
                  >
                    {isOut ? "Out of Stock" : isLow ? `Low Stock (${book.quantity})` : "Available"}
                  </span>
                </div>

                {/* Details Footer */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="text-sm font-bold truncate text-slate-800 dark:text-white">
                        {book.title}
                      </h3>
                      <span className="text-sm font-black text-slate-850 dark:text-white">
                        {settings.currency}
                        {book.sellingPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>Shelf: {book.shelfNumber || "N/A"}</span>
                      <span>ISBN: {book.isbn}</span>
                    </div>
                  </div>

                  {/* Actions Grid */}
                  <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-850">
                    <button
                      onClick={() => openPreviewModal(book)}
                      className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-xl flex justify-center text-slate-500 hover:text-slate-800 transition-colors"
                      title="View QR & Barcodes"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => duplicateBook(book.id)}
                      className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-xl flex justify-center text-slate-500 hover:text-slate-800 transition-colors"
                      title="Duplicate book"
                    >
                      <FiCopy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditModal(book)}
                      className="p-2 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 rounded-xl flex justify-center text-brand-600 hover:text-brand-700 transition-colors"
                      title="Edit book details"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteBook(book.id)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 rounded-xl flex justify-center text-rose-600 hover:text-rose-700 transition-colors"
                      title="Delete book"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE LIST VIEW */
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 font-bold text-slate-400 uppercase tracking-widest text-[9px]">
                  <th className="py-3.5 px-5">Title Details</th>
                  <th className="py-3.5 px-4">ISBN</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4 text-right">Purchase Price</th>
                  <th className="py-3.5 px-4 text-right">Selling Price</th>
                  <th className="py-3.5 px-4 text-center">In Stock</th>
                  <th className="py-3.5 px-4 text-center">Shelf</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-5 text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {paginatedBooks.map((book) => {
                  const isLow = book.quantity > 0 && book.quantity < 5;
                  const isOut = book.quantity === 0;

                  return (
                    <tr
                      key={book.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
                    >
                      {/* Title & Author */}
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-10 rounded-md bg-gradient-to-tr ${book.customCover ? 'bg-transparent' : book.coverColor || 'from-brand-500 to-indigo-800'} overflow-hidden flex-shrink-0 text-white font-extrabold text-[9px] flex items-center justify-center uppercase shadow-sm border border-slate-200/20`}>
                            {book.customCover ? (
                              <img src={book.customCover} alt="" className="w-full h-full object-cover" />
                            ) : (
                              book.title.substring(0, 2)
                            )}
                          </div>
                          <div className="min-w-0 max-w-[150px] md:max-w-[200px]">
                            <h4 className="font-bold truncate text-slate-850 dark:text-white">
                              {book.title}
                            </h4>
                            <p className="text-[10px] text-slate-400 truncate">{book.author}</p>
                          </div>
                        </div>
                      </td>

                      {/* ISBN */}
                      <td className="py-3 px-4 font-mono font-semibold text-slate-500">{book.isbn}</td>

                      {/* Category */}
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350">
                          {book.category}
                        </span>
                      </td>

                      {/* Purchase price */}
                      <td className="py-3 px-4 text-right text-slate-500 font-semibold">
                        {settings.currency}
                        {book.purchasePrice.toFixed(2)}
                      </td>

                      {/* Selling price */}
                      <td className="py-3 px-4 text-right font-bold text-slate-850 dark:text-slate-100">
                        {settings.currency}
                        {book.sellingPrice.toFixed(2)}
                      </td>

                      {/* Quantity */}
                      <td className={`py-3 px-4 text-center font-bold ${isOut ? "text-rose-500" : isLow ? "text-amber-500" : ""}`}>
                        {book.quantity}
                      </td>

                      {/* Shelf */}
                      <td className="py-3 px-4 text-center font-bold text-slate-650 dark:text-slate-300">
                        {book.shelfNumber || "-"}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[9px] uppercase font-bold ${
                            isOut
                              ? "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400"
                              : isLow
                              ? "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"
                              : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                          }`}
                        >
                          {isOut ? "Out of Stock" : isLow ? "Low Stock" : "Available"}
                        </span>
                      </td>

                      {/* Operations */}
                      <td className="py-3 px-5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => openPreviewModal(book)}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-550 rounded-lg transition-colors"
                            title="View codes"
                          >
                            <FiEye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => duplicateBook(book.id)}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-550 rounded-lg transition-colors"
                            title="Duplicate book"
                          >
                            <FiCopy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEditModal(book)}
                            className="p-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 text-brand-650 rounded-lg transition-colors"
                            title="Edit details"
                          >
                            <FiEdit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteBook(book.id)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-650 rounded-lg transition-colors"
                            title="Delete book"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-850">
        <span className="text-xs text-slate-400">
          Showing page <strong className="text-slate-700 dark:text-slate-250 font-bold">{currentPage}</strong> of <strong className="text-slate-700 dark:text-slate-250 font-bold">{totalPages}</strong> ({sortedBooks.length} items matched)
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl disabled:opacity-40 disabled:hover:bg-transparent transition-colors text-slate-500 cursor-pointer"
          >
            <FiChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl disabled:opacity-40 disabled:hover:bg-transparent transition-colors text-slate-500 cursor-pointer"
          >
            <FiChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ADD/EDIT BOOK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999] overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl animate-slide-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-black text-slate-850 dark:text-white">
                {currentBook ? `Edit details: ${currentBook.title}` : "Add New Book"}
              </h3>
              <button
                onClick={closeFormModal}
                className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Cover drag and drop area */}
              <div className="md:col-span-2 space-y-2">
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Book Cover Image
                </span>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleCoverUpload(e.dataTransfer.files[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center hover:border-brand-500 cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group hover:bg-slate-50/50 dark:hover:bg-slate-850/20"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => handleCoverUpload(e.target.files[0])}
                    className="hidden"
                  />
                  {coverPreview ? (
                    <div className="relative group">
                      <img src={coverPreview} alt="Cover preview" className="w-16 h-20 object-cover rounded shadow-md" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded text-white text-[10px] transition-opacity">
                        Change
                      </div>
                    </div>
                  ) : (
                    <>
                      <FiUploadCloud className="w-8 h-8 text-slate-350 dark:text-slate-600 group-hover:scale-110 transition-transform" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Drag and drop Cover image here, or <strong className="text-brand-600 font-bold">Browse</strong>
                      </p>
                      <span className="text-[9px] text-slate-400">Supports PNG, JPG (Max 2MB)</span>
                    </>
                  )}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Book Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formBook.title}
                  onChange={handleInputChange}
                  placeholder="e.g. The Great Gatsby"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Author */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Author Name *</label>
                <input
                  type="text"
                  name="author"
                  required
                  value={formBook.author}
                  onChange={handleInputChange}
                  placeholder="e.g. F. Scott Fitzgerald"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* ISBN */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">ISBN Number</label>
                <input
                  type="text"
                  name="isbn"
                  value={formBook.isbn}
                  onChange={handleInputChange}
                  placeholder="e.g. 9780743273565"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Publisher */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Publisher</label>
                <input
                  type="text"
                  name="publisher"
                  value={formBook.publisher}
                  onChange={handleInputChange}
                  placeholder="e.g. Scribner"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Category Dropdown */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Category Dropdown *</label>
                <select
                  name="category"
                  required
                  value={formBook.category}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Language */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Language</label>
                <input
                  type="text"
                  name="language"
                  value={formBook.language}
                  onChange={handleInputChange}
                  placeholder="e.g. English"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Edition */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Edition</label>
                <input
                  type="text"
                  name="edition"
                  value={formBook.edition}
                  onChange={handleInputChange}
                  placeholder="e.g. 2nd Edition"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Quantity */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  required
                  value={formBook.quantity}
                  onChange={handleInputChange}
                  placeholder="e.g. 25"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Purchase Price */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Purchase Price *</label>
                <input
                  type="number"
                  step="0.01"
                  name="purchasePrice"
                  required
                  value={formBook.purchasePrice}
                  onChange={handleInputChange}
                  placeholder="e.g. 5.50"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Selling Price */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Selling Price *</label>
                <input
                  type="number"
                  step="0.01"
                  name="sellingPrice"
                  required
                  value={formBook.sellingPrice}
                  onChange={handleInputChange}
                  placeholder="e.g. 12.99"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Shelf number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Shelf Number</label>
                <input
                  type="text"
                  name="shelfNumber"
                  value={formBook.shelfNumber}
                  onChange={handleInputChange}
                  placeholder="e.g. A-12"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Book Status</label>
                <select
                  name="status"
                  value={formBook.status}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                >
                  <option value="Available">Available</option>
                  <option value="Out of Stock">Out of Stock</option>
                  <option value="Upcoming">Upcoming</option>
                </select>
              </div>

              {/* Description */}
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  value={formBook.description}
                  onChange={handleInputChange}
                  placeholder="Summarize the synopsis or background details..."
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              {/* Submit Buttons */}
              <div className="md:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-white bg-brand-500 hover:bg-brand-600 rounded-xl text-xs font-bold shadow-lg shadow-brand-500/15 cursor-pointer"
                >
                  {currentBook ? "Save Changes" : "Create Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BOOK PREVIEW MODAL (BARCODE & QR CODES) */}
      {isPreviewOpen && currentBook && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-slide-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-black text-slate-850 dark:text-white">
                  {currentBook.title}
                </h3>
                <p className="text-[10px] text-slate-400">Barcode &amp; QR Stock Label</p>
              </div>
              <button
                onClick={closePreviewModal}
                className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 flex flex-col items-center py-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150/40 dark:border-slate-850 rounded-2xl">
              {/* Barcode SVG */}
              <div className="space-y-1 text-center">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">
                  Code 128 Auto Barcode
                </span>
                <BarcodeGenerator value={currentBook.isbn} />
              </div>

              {/* QR Code SVG */}
              <div className="space-y-1 text-center pt-2">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">
                  Dynamic Inventory Link
                </span>
                <QRCodeGenerator value={`bima://book/${currentBook.id}`} size={120} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center text-xs p-1">
              <div className="p-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/50">
                <p className="text-slate-400 text-[10px]">Shelf Number</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">
                  {currentBook.shelfNumber || "No Location"}
                </p>
              </div>
              <div className="p-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/50">
                <p className="text-slate-400 text-[10px]">In Stock Units</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{currentBook.quantity}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
