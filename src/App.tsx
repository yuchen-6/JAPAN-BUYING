/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  RefreshCw, 
  ShoppingBag, 
  JapaneseYen, 
  TrendingUp, 
  CheckCircle2, 
  Circle,
  Trash2,
  Store,
  Info,
  ChevronRight,
  ArrowRightLeft,
  X,
  Camera,
  Image as ImageIcon,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchJPYtoTWDRate } from './lib/exchangeRateService';
import { Product, ExchangeRate, View } from './types';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('products');
    return saved ? JSON.parse(saved) : [];
  });
  const [rate, setRate] = useState<ExchangeRate>(() => {
    const saved = localStorage.getItem('exchangeRate');
    return saved ? JSON.parse(saved) : { rate: 0.21, lastUpdated: Date.now() };
  });
  const [isAdding, setIsAdding] = useState(false);
  const [loadingRate, setLoadingRate] = useState(false);
  const [view, setView] = useState<View>('list');

  // Form state
  const [newName, setNewName] = useState('');
  const [newShop, setNewShop] = useState('');
  const [newJPY, setNewJPY] = useState('');
  const [newTWDRef, setNewTWDRef] = useState('');
  const [newImage, setNewImage] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('圖片大小不能超過 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (editingProduct) {
          setNewImage(reader.result as string);
        } else {
          setNewImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Persist data
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('exchangeRate', JSON.stringify(rate));
  }, [rate]);

  // Initial rate fetch
  useEffect(() => {
    updateRate();
  }, []);

  const updateRate = async () => {
    setLoadingRate(true);
    const newRate = await fetchJPYtoTWDRate();
    if (newRate > 0) {
      setRate({ rate: newRate, lastUpdated: Date.now() });
    }
    setLoadingRate(false);
  };

  // State for quick editing JPY price
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editJPY, setEditJPY] = useState('');

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    if (editingProduct) {
      // Update existing
      setProducts(products.map(p => p.id === editingProduct.id ? {
        ...p,
        name: newName,
        shopJapan: newShop,
        priceJPY: newJPY ? parseFloat(newJPY) : undefined,
        priceTWD_Reference: newTWDRef ? parseFloat(newTWDRef) : undefined,
        image: newImage || p.image,
      } : p));
      setEditingProduct(null);
    } else {
      // Create new
      const product: Product = {
        id: crypto.randomUUID(),
        name: newName,
        shopJapan: newShop,
        priceJPY: newJPY ? parseFloat(newJPY) : undefined,
        priceTWD_Reference: newTWDRef ? parseFloat(newTWDRef) : undefined,
        image: newImage || undefined,
        bought: false,
        createdAt: Date.now()
      };
      setProducts([product, ...products]);
    }

    setNewName('');
    setNewShop('');
    setNewJPY('');
    setNewTWDRef('');
    setNewImage(null);
    setIsAdding(false);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setNewName(product.name);
    setNewShop(product.shopJapan || '');
    setNewJPY(product.priceJPY?.toString() || '');
    setNewTWDRef(product.priceTWD_Reference?.toString() || '');
    setNewImage(product.image || null);
    setIsAdding(true);
  };

  const closeModals = () => {
    setIsAdding(false);
    setEditingProduct(null);
    setNewName('');
    setNewShop('');
    setNewJPY('');
    setNewTWDRef('');
    setNewImage(null);
  };

  const saveProductPrice = (id: string) => {
    const val = parseFloat(editJPY);
    if (!isNaN(val)) {
      setProducts(products.map(p => p.id === id ? { ...p, priceJPY: val } : p));
    }
    setEditingId(null);
    setEditJPY('');
  };

  const toggleBought = (id: string) => {
    setProducts(products.map(p => p.id === id ? { ...p, bought: !p.bought } : p));
  };

  const deleteProduct = (id: string) => {
    if (confirm('確定要刪除這個商品嗎？')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const totalSpentTWD = useMemo(() => {
    return products
      .filter(p => p.bought && p.priceJPY !== undefined)
      .reduce((sum, p) => sum + ((p.priceJPY || 0) * rate.rate), 0);
  }, [products, rate.rate]);

  const totalSavedTWD = useMemo(() => {
    return products
      .filter(p => p.priceTWD_Reference && p.priceJPY !== undefined)
      .reduce((sum, p) => {
        const costTWD = (p.priceJPY || 0) * rate.rate;
        const saving = (p.priceTWD_Reference || 0) - costTWD;
        return sum + (saving > 0 ? saving : 0);
      }, 0);
  }, [products, rate.rate]);

  const [isEditingRate, setIsEditingRate] = useState(false);
  const [manualRate, setManualRate] = useState(rate.rate.toString());

  const saveManualRate = () => {
    const val = parseFloat(manualRate);
    if (val > 0) {
      setRate({ rate: val, lastUpdated: Date.now() });
      setIsEditingRate(false);
    }
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-2xl px-6 pt-12 pb-6 flex flex-col gap-4">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tighter text-zinc-900">日台比價助手</h1>
            <p className="text-sm text-zinc-500 font-medium">Japan Shopping Guide</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Current Rate</span>
            {isEditingRate ? (
              <div className="flex items-center gap-1">
                <input 
                  autoFocus
                  className="w-20 px-2 py-1 text-sm font-mono border border-zinc-300 rounded outline-none focus:border-zinc-900"
                  value={manualRate}
                  onChange={(e) => setManualRate(e.target.value)}
                  onBlur={saveManualRate}
                  onKeyDown={(e) => e.key === 'Enter' && saveManualRate()}
                />
                <button onClick={saveManualRate} className="text-xs font-bold text-zinc-500 underline">Save</button>
              </div>
            ) : (
              <button 
                onClick={() => {
                  setManualRate(rate.rate.toString());
                  setIsEditingRate(true);
                }}
                disabled={loadingRate}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 transition-colors text-sm font-mono font-medium"
              >
                1 JPY = {rate.rate.toFixed(4)} TWD
                <RefreshCw className={`w-3.5 h-3.5 ${loadingRate ? 'animate-spin' : ''}`} onClick={(e) => { e.stopPropagation(); updateRate(); }} />
              </button>
            )}
          </div>
        </div>


        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="p-4 rounded-2xl bg-zinc-900 text-white shadow-lg overflow-hidden relative">
            <TrendingUp className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10" />
            <p className="text-[10px] uppercase opacity-60 tracking-wider font-bold">預估節省 (TWD)</p>
            <p className="text-2xl font-mono font-semibold">+${totalSavedTWD.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </div>
          <div className="p-4 rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden relative">
            <ShoppingBag className="absolute -right-4 -bottom-4 w-24 h-24 opacity-5" />
            <p className="text-[10px] uppercase text-zinc-400 tracking-wider font-bold">已花費 (TWD)</p>
            <p className="text-2xl font-mono font-semibold">-${totalSpentTWD.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </div>
        </div>
      </header>

      {/* Main List */}
      <main className="w-full max-w-2xl px-6 space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400">購物清單</h2>
          <button 
            onClick={() => setIsAdding(true)}
            className="p-2 rounded-full bg-zinc-900 text-white shadow-md hover:scale-105 active:scale-95 transition-transform"
            id="add-product-btn"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {products.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-zinc-400 gap-3">
              <div className="p-4 rounded-full bg-zinc-100">
                <JapaneseYen className="w-8 h-8 opacity-40 text-zinc-500" />
              </div>
              <p className="text-sm font-medium">還沒有任何商品，快來新增吧！</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout text-xs">
              {products.map((product) => (
                <motion.div 
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`relative group flex items-start gap-4 p-4 bg-white border border-zinc-200 rounded-2xl transition-all ${product.bought ? 'opacity-60 bg-zinc-50' : 'hover:border-zinc-300 shadow-sm'}`}
                  id={`product-${product.id}`}
                >
                  <button 
                    onClick={() => toggleBought(product.id)}
                    className={`mt-1 flex-shrink-0 transition-colors ${product.bought ? 'text-emerald-500' : 'text-zinc-300 hover:text-zinc-400'}`}
                  >
                    {product.bought ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                  </button>

                  {product.image && (
                    <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-100">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className={`font-semibold text-base truncate pr-2 ${product.bought ? 'line-through text-zinc-500' : ''}`}>
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => openEditModal(product)}
                          className="p-1.5 text-zinc-300 hover:text-zinc-600 transition-all rounded-lg hover:bg-zinc-100"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteProduct(product.id)}
                          className="p-1.5 text-zinc-300 hover:text-red-500 transition-all rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 mt-1 text-xs text-zinc-500 font-medium font-mono">
                      {product.shopJapan && (
                        <div className="flex items-center gap-1 bg-zinc-100 px-2 py-0.5 rounded text-zinc-600">
                          <Store className="w-3 h-3" />
                          {product.shopJapan}
                        </div>
                      )}
                      {product.priceJPY !== undefined ? (
                        <>
                          <span>¥{product.priceJPY.toLocaleString()}</span>
                          <ChevronRight className="w-3 h-3 text-zinc-300" />
                          <span className="text-zinc-900 font-bold">NT${Math.round(product.priceJPY * rate.rate).toLocaleString()}</span>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-400 italic">尚未輸入日幣價格</span>
                          {editingId === product.id ? (
                            <div className="flex items-center gap-1">
                              <input 
                                autoFocus
                                className="w-20 px-2 py-0.5 border rounded outline-none focus:border-zinc-900"
                                value={editJPY}
                                onChange={(e) => setEditJPY(e.target.value)}
                                onBlur={() => saveProductPrice(product.id)}
                                onKeyDown={(e) => e.key === 'Enter' && saveProductPrice(product.id)}
                                placeholder="¥價格"
                              />
                            </div>
                          ) : (
                            <button 
                              onClick={() => {
                                setEditingId(product.id);
                                setEditJPY('');
                              }}
                              className="text-[10px] bg-zinc-900 text-white px-2 py-0.5 rounded-full hover:bg-zinc-800 transition-colors uppercase tracking-tight"
                            >
                              補填價格
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {product.priceTWD_Reference && (
                      <div className="mt-2 text-[11px] font-medium flex items-center gap-2">
                        <span className="text-zinc-400">台灣售價: NT${product.priceTWD_Reference.toLocaleString()}</span>
                        {product.priceJPY !== undefined && (
                          product.priceTWD_Reference > (product.priceJPY * rate.rate) ? (
                            <span className="text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
                              省下 NT${Math.round(product.priceTWD_Reference - (product.priceJPY * rate.rate)).toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">
                              台灣較便宜
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* Add Item Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModals}
              className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%', transition: { type: 'spring', damping: 25, stiffness: 300 } }}
              className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
              id="add-modal"
            >
              <form onSubmit={saveProduct} className="p-8 space-y-6">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xl font-bold text-zinc-900">{editingProduct ? '修改商品資訊' : '新增比價商品'}</h2>
                  <button 
                    type="button"
                    onClick={closeModals}
                    className="p-2 text-zinc-400 hover:bg-zinc-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-center">
                    <label className="relative w-24 h-24 rounded-2xl bg-zinc-50 border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center cursor-pointer hover:bg-zinc-100 transition-colors overflow-hidden group">
                      {newImage ? (
                        <>
                          <img src={newImage} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Camera className="w-6 h-6 text-white" />
                          </div>
                        </>
                      ) : (
                        <>
                          <Camera className="w-6 h-6 text-zinc-300" />
                          <span className="text-[10px] font-bold text-zinc-400 mt-1">上傳圖片</span>
                        </>
                      )}
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] uppercase font-bold tracking-widest text-zinc-400">商品名稱</label>
                    <input 
                      autoFocus
                      required
                      placeholder="例如: Dyson 吸塵器, 合利他命"
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 outline-none transition-all font-medium"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] uppercase font-bold tracking-widest text-zinc-400">商店預計購買處</label>
                    <div className="relative">
                      <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input 
                        placeholder="例如: Bic Camera, 驚安殿堂"
                        className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 outline-none transition-all font-medium"
                        value={newShop}
                        onChange={(e) => setNewShop(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] uppercase font-bold tracking-widest text-zinc-400">日幣價格 (JPY - 可後補)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-zinc-400">¥</span>
                        <input 
                          type="number"
                          step="0.01"
                          placeholder="0"
                          className="w-full pl-8 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl font-mono focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 outline-none transition-all"
                          value={newJPY}
                          onChange={(e) => setNewJPY(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] uppercase font-bold tracking-widest text-zinc-400">台灣售價 (TWD 參考)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-zinc-400">$</span>
                        <input 
                          type="number"
                          step="0.01"
                          placeholder="選填"
                          className="w-full pl-8 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl font-mono focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 outline-none transition-all"
                          value={newTWDRef}
                          onChange={(e) => setNewTWDRef(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {newJPY && (
                    <div className="p-4 bg-zinc-50 rounded-2xl flex items-center justify-between border border-dashed border-zinc-300">
                      <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
                        <ArrowRightLeft className="w-4 h-4" />
                        匯率折合
                      </div>
                      <div className="text-lg font-mono font-bold text-zinc-900">
                        NT${Math.round(parseFloat(newJPY || '0') * rate.rate).toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-zinc-900 text-white rounded-xl font-bold shadow-xl shadow-zinc-900/20 active:scale-95 transition-all"
                >
                  {editingProduct ? '儲存修改' : '新增商品'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer Floating Action (Mobile only) */}
      <footer className="fixed bottom-6 w-full max-w-2xl px-6 flex justify-center pointer-events-none md:hidden">
        <div className="pointer-events-auto bg-zinc-900 rounded-full p-2 flex items-center shadow-2xl">
          <button 
            onClick={() => setView('list')}
            className={`p-3 rounded-full transition-all ${view === 'list' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}
          >
            <ShoppingBag className="w-6 h-6" />
          </button>
          <div className="w-px h-6 bg-zinc-800 mx-2" />
          <button 
            onClick={() => setIsAdding(true)}
            className="p-3 bg-zinc-100 text-zinc-900 rounded-full hover:scale-110 active:scale-90 transition-all font-bold"
          >
            <Plus className="w-6 h-6" />
          </button>
          <div className="w-px h-6 bg-zinc-800 mx-2" />
          <button 
             onClick={() => updateRate()}
            className={`p-3 rounded-full transition-all text-zinc-500`}
          >
            <RefreshCw className={`w-6 h-6 ${loadingRate ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </footer>
    </div>
  );
}

