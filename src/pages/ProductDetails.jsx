import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function ProductDetails({ addToCart, darkMode }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [modal, setModal] = useState({
    open: false,
    type: "info",
    title: "",
    message: ""
  });

  const showModal = (type, title, message) => {
    setModal({ open: true, type, title, message });
  };

  const closeModal = () => {
    setModal({ ...modal, open: false });
  };

  const navigate = useNavigate();

  const isDark = darkMode === true;

  // THEME VARIABLES
  const themeBgMain = isDark ? 'bg-[#0a0b0d]' : 'bg-[#f4f4f7]';
  const themeCard = isDark ? 'bg-[#111216] border-white/5' : 'bg-white border-gray-200 shadow-xl';
  const themeTextMain = isDark ? 'text-white' : 'text-gray-900';
  const themeTextSub = isDark ? 'text-gray-500' : 'text-gray-600';
  const themeModal = isDark ? 'bg-[#0d0e12] border-white/10' : 'bg-white border-gray-200';
  const themeBtnSecondary = isDark
    ? 'border-white/10 text-white hover:bg-white hover:text-black'
    : 'border-black/10 text-black hover:bg-black hover:text-white';

  useEffect(() => {
    const fetchProductAndRelated = async () => {
      setLoading(true);
      setQuantity(1);

      const { data: mainProduct } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (mainProduct) {
        setProduct(mainProduct);
        if (mainProduct.options?.sizes) setSelectedSize(mainProduct.options.sizes[0]);
        if (mainProduct.options?.colors) setSelectedColor(mainProduct.options.colors[0]);

        const { data: related } = await supabase
          .from('products')
          .select('*')
          .eq('category', mainProduct.category)
          .neq('id', id)
          .limit(4);

        setRelatedProducts(related || []);
      }
      setLoading(false);
    };

    fetchProductAndRelated();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const increaseQty = () => {
    if (quantity < product.stock) setQuantity(prev => prev + 1);
  };
  const decreaseQty = () => {
    if (quantity > 1) setQuantity(prev => prev - 1);
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      showModal("error", "LOGISTICS ERROR", "Out of stock.");
      return;
    }

    const productWithVariants = {
      ...product,
      selectedSize,
      selectedColor,
      quantity: Number(quantity)
    };

    addToCart(productWithVariants);
    showModal("success", "DEPLOYED TO CART", `Deployed ${quantity} unit(s) to Cart: ${product.name}`);
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) {
      showModal("error", "LOGISTICS ERROR", "Out of stock.");
      return;
    }

    const directBuyItem = {
      ...product,
      selectedSize,
      selectedColor,
      quantity
    };

    navigate('/checkout', { state: { directBuyItem } });
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[80vh] bg-black">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 border-4 border-orange-600/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
      <p className="mt-8 font-black uppercase tracking-[0.5em] text-orange-600 text-[10px] animate-pulse">
        Loading...
      </p>
    </div>
  );

  if (!product) return <div className="text-center mt-20 font-black uppercase text-white">Product Not Found.</div>;

  const isOutOfStock = product.stock <= 0;

  return (
    <div className={`${themeBgMain} min-h-screen py-16`}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="group mb-10 flex items-center gap-3 text-sm font-semibold uppercase text-gray-400 hover:text-white transition"
        >
          <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white transition">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 group-hover:-translate-x-1 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </div>
          Back to Shopping
        </button>

        {/* Product Grid */}
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-16 p-10 rounded-3xl ${themeCard}`}>
          {/* Left - Image */}
          <div>
            <div className="rounded-2xl overflow-hidden bg-gray-100">
              <img
                src={product.image_url}
                alt={product.name}
                className={`w-full h-[500px] object-contain bg-white ${isOutOfStock ? "grayscale opacity-50" : ""}`}
              />
            </div>
          </div>

          {/* Right - Details */}
          <div className="flex flex-col justify-between">
            <div>
              <p className={`${themeTextSub} mb-2`}>{product.category}</p>
              <h1 className={`text-4xl font-black italic uppercase tracking-[0.05em] ${themeTextMain} mb-4`}>
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex text-yellow-400 text-lg">★★★★★</div>
                <span className={`${themeTextSub} text-sm`}>({product.reviews || 124} Reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4 mb-6">
                <span className={`${themeTextMain} text-3xl font-bold`}>
                  ₱{product.price.toLocaleString()}
                </span>
              </div>

              {/* Sizes */}
              {product.options?.sizes && (
                <div className="mb-6">
                  <p className={`${themeTextSub} text-sm font-medium mb-3`}>Size</p>
                  <div className="flex gap-3 flex-wrap">
                    {product.options.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-5 py-2 rounded-lg border text-sm transition ${
                          selectedSize === size
                            ? "bg-black text-white border-black"
                            : "bg-white border-gray-300 hover:border-black text-black"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {product.options?.colors && (
                <div className="mb-6">
                  <p className={`${themeTextSub} text-sm font-medium mb-3`}>Color</p>
                  <div className="flex gap-3 flex-wrap">
                    {product.options.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-5 py-2 rounded-lg border text-sm transition ${
                          selectedColor === color
                            ? "bg-black text-white border-black"
                            : "bg-white border-gray-300 hover:border-black"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              {!isOutOfStock && (
                <div className="mb-8">
                  <p className={`${themeTextSub} text-sm font-medium mb-3`}>Quantity</p>
                  <div className="flex items-center border rounded-lg w-fit">
                    <button onClick={decreaseQty} className="px-4 py-2 text-lg">-</button>
                    <span className="px-6">{quantity}</span>
                    <button onClick={increaseQty} className="px-4 py-2 text-lg">+</button>
                  </div>
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-4">
              <button
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className={`w-full py-4 rounded-xl font-black uppercase transition ${
                  isOutOfStock
                    ? "bg-gray-400 cursor-not-allowed"
                    : isDark
                    ? "bg-black text-white hover:bg-gray-800"
                    : "bg-white text-black hover:bg-gray-900"
                }`}
              >
                {isOutOfStock ? "Out of Stock" : "Checkout Now"}
              </button>

              <button
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className={`w-full py-4 rounded-xl font-black uppercase border transition ${
                  isOutOfStock
                    ? "border-gray-300 cursor-not-allowed text-gray-400"
                    : themeBtnSecondary
                }`}
              >
                Add To Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-24 border-t border-white/10 pt-16 px-6 md:px-24">
          <h2 className={`text-4xl font-black italic uppercase tracking-[0.1em] mb-10 ${themeTextMain}`}>
            You May Also Like
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                className={`group rounded-2xl overflow-hidden border transition ${themeCard} hover:border-orange-600`}
              >
                <div className="aspect-square overflow-hidden bg-[#1a1a1a]">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-contain bg-white group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="p-4">
                  <h3 className={`font-black italic uppercase truncate group-hover:text-orange-600 transition-all ${themeTextMain}`}>
                    {item.name}
                  </h3>
                  <p className={`font-semibold mt-2 ${themeTextMain}`}>
                    ₱{item.price.toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 px-6">
          <div className={`${themeModal} rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl relative border`}>
            <div className={`absolute top-0 left-0 right-0 rounded-t-[2.5rem] ${
              modal.type === "error" ? "bg-red-600" : modal.type === "success" ? "bg-orange-600" : "bg-white"
            }`} />

            <h3 className={`text-3xl font-black italic uppercase tracking-tight mb-4 ${themeTextMain}`}>
              {modal.title}
            </h3>

            <p className={`${themeTextSub} text-sm mb-8`}>{modal.message}</p>

            <button
              onClick={closeModal}
              className={`w-full py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.3em] transition ${themeBtnSecondary}`}
            >
              CONFIRM
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
