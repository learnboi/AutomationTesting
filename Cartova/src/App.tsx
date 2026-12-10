import { useEffect, useMemo, useState } from "react";
import type React from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Truck,
  UserRound,
  X,
  Minus,
  Plus,
  Trash2,
  ShieldCheck,
  RotateCcw,
  Package,
  CreditCard,
  MapPin,
  LogOut,
  Pencil,
  Eye,
  EyeOff,
  Mail,
  Phone,
  Clock3,
  Sparkles,
  BadgePercent,
  CircleHelp,
  LockKeyhole,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  Forgot,
  Account,
  Wishlist,
  Admin,
  InfoPage,
  Newsletter,
  Footer,
  NotFound,
} from "./Extra";
import Auth from "./Auth";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db, firebaseConfigured } from "./firebase";
import type { Address, CartItem, Order, Product } from "./cartovaTypes";
import { countryOptions, indiaStates } from "./formOptions";
import {
  clearCartItems,
  listenCart,
  listenOrders,
  listenProducts,
  listenWishlist,
  migrateLegacyUserData,
  removeCartItem,
  removeWishlistItem,
  saveCartItem,
  saveOrder,
  saveWishlistItem,
  seedProductsIfEmpty,
  syncProducts,
  updateOrderStatus,
} from "./cartovaCloud";

type Category =
  | "Electronics"
  | "Fashion"
  | "Home & Kitchen"
  | "Beauty & Care"
  | "Sports & Fitness"
  | "Books & Accessories";
type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "shopper" | "admin";
  addresses: Address[];
  wishlist: string[];
  reviews: Record<string, { rating: number; text: string; date: string }>;
};

const categories: { name: Category; icon: string; tone: string }[] = [
  { name: "Electronics", icon: "◉", tone: "blue" },
  { name: "Fashion", icon: "✦", tone: "rose" },
  { name: "Home & Kitchen", icon: "⌂", tone: "gold" },
  { name: "Beauty & Care", icon: "✿", tone: "pink" },
  { name: "Sports & Fitness", icon: "↗", tone: "green" },
  { name: "Books & Accessories", icon: "▤", tone: "violet" },
];
const imageBank = [
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
];
const names = [
  ["Aero 360 Smartwatch", "PulseFit", "Electronics"],
  ["CloudStep Everyday Sneakers", "Stride", "Fashion"],
  ["Luma Wireless Headphones", "Soundcore", "Electronics"],
  ["Linen Blend Overshirt", "North & Loom", "Fashion"],
  ["Haven Bouclé Lounge Chair", "Casa Form", "Home & Kitchen"],
  ["Glow Ritual Skincare Set", "Natura", "Beauty & Care"],
  ["FlexCore Yoga Mat", "MoveWell", "Sports & Fitness"],
  ["The Daily Notes Journal", "Paper Row", "Books & Accessories"],
  ["Ember Brew Coffee Maker", "Brewline", "Home & Kitchen"],
  ["Studio Carryall Tote", "Mellow Goods", "Fashion"],
  ["Nova Mini Projector", "Viewly", "Electronics"],
  ["Sculpt Ceramic Vase", "Casa Form", "Home & Kitchen"],
  ["Cloud Cream Moisturizer", "Natura", "Beauty & Care"],
  ["RunLite Training Tee", "MoveWell", "Sports & Fitness"],
  ["The Quiet Focus", "Paper Row", "Books & Accessories"],
  ["Arc Desk Lamp", "Lumen Home", "Home & Kitchen"],
  ["Terra Everyday Backpack", "Mellow Goods", "Books & Accessories"],
  ["AirWave Portable Speaker", "Soundcore", "Electronics"],
  ["Soft Form Knit Cardigan", "North & Loom", "Fashion"],
  ["Pure Glow Facial Roller", "Natura", "Beauty & Care"],
  ["CoreLift Resistance Bands", "MoveWell", "Sports & Fitness"],
  ["The Modern Pantry", "Paper Row", "Books & Accessories"],
  ["Sage Glass Bottle", "MoveWell", "Sports & Fitness"],
  ["Orbit USB-C Hub", "Viewly", "Electronics"],
  ["Contour Ceramic Mug Set", "Casa Form", "Home & Kitchen"],
  ["Everyday Linen Pants", "North & Loom", "Fashion"],
  ["Calm Night Serum", "Natura", "Beauty & Care"],
  ["Mono Bluetooth Keyboard", "Viewly", "Electronics"],
  ["Canvas Weekender", "Mellow Goods", "Fashion"],
  ["Desk Reset Planner", "Paper Row", "Books & Accessories"],
] as [string, string, Category][];
const seedProducts: Product[] = names.map(([name, brand, category], i) => ({
  id: `p${i + 1}`,
  sku: `CTV-${String(1000 + i)}`,
  name,
  brand,
  category,
  price: [2499, 3299, 5999, 2199, 8499, 1899, 1299, 699, 3999, 2799][i % 10],
  salePrice:
    i % 4 === 0
      ? Math.round(
          [2499, 3299, 5999, 2199, 8499, 1899, 1299, 699, 3999, 2799][i % 10] *
            0.82,
        )
      : undefined,
  image: imageBank[i % imageBank.length],
  rating: Number((4.1 + (i % 9) / 10).toFixed(1)),
  reviews: 38 + i * 17,
  stock: i === 17 ? 0 : i === 5 ? 4 : 8 + ((i * 7) % 42),
  description: `Thoughtfully designed for modern everyday life, the ${name.toLowerCase()} combines considered details with dependable performance. Easy to use, easy to love, and made to become part of your routine.`,
  tags: [
    brand.toLowerCase(),
    category.toLowerCase(),
    i % 3 === 0 ? "new" : "popular",
  ],
  colors: i % 2 === 0 ? ["Midnight", "Sand", "Sage"] : undefined,
  sizes: category === "Fashion" ? ["XS", "S", "M", "L", "XL"] : undefined,
  specs: {
    Material: i % 2 ? "Premium blend" : "Aluminium & soft-touch finish",
    Care: "Wipe clean with a soft cloth",
    Warranty: "1 year manufacturer warranty",
  },
  created: Date.now() - i * 86400000,
}));

const fallbackImage =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900"%3E%3Crect width="900" height="900" fill="%23eef3f5"/%3E%3Ccircle cx="450" cy="380" r="115" fill="%23d5e4e5"/%3E%3Cpath d="M180 720c60-180 480-180 540 0" fill="%23c6dcda"/%3E%3Ctext x="450" y="820" text-anchor="middle" font-family="Arial" font-size="34" fill="%23102a43"%3ECartova%3C/text%3E%3C/svg%3E';
const money = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const read = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const routePrefix =
  window.location.pathname === "/cartova" ||
  window.location.pathname.startsWith("/cartova/")
    ? "/cartova"
    : "";
const normalizePath = (value: string) =>
  routePrefix && (value === routePrefix || value.startsWith(`${routePrefix}/`))
    ? value.slice(routePrefix.length) || "/"
    : value;

function Image({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      onError={(e) => {
        e.currentTarget.src = fallbackImage;
      }}
    />
  );
}
function Stars({ rating, count }: { rating: number; count?: number }) {
  return (
    <span className="rating">
      <span>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={14}
            fill={n <= Math.round(rating) ? "currentColor" : "none"}
          />
        ))}
      </span>
      <small>
        {rating.toFixed(1)} {count !== undefined && `(${count})`}
      </small>
    </span>
  );
}
function Button({
  children,
  variant = "primary",
  ...p
}: {
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "soft" | "danger";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...p} className={`btn ${variant} ${p.className || ""}`}>
      {children}
    </button>
  );
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [path, setPath] = useState(normalizePath(window.location.pathname));
  const [toast, setToast] = useState<{
    text: string;
    kind: "success" | "error";
  } | null>(null);
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(
    () => localStorage.getItem("cartova_announcement_closed") !== "1",
  );
  const currentUser = users.find((u) => u.id === currentUserId);
  const go = (to: string) => {
    const next = routePrefix ? `${routePrefix}${to === "/" ? "" : to}` : to;
    window.history.pushState({}, "", next);
    setPath(to.split("?")[0] || "/");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setMobileOpen(false);
  };
  const notify = (text: string, kind: "success" | "error" = "success") => {
    setToast({ text, kind });
    window.setTimeout(() => setToast(null), 3200);
  };
  useEffect(() => {
    const f = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener("popstate", f);
    return () => window.removeEventListener("popstate", f);
  }, []);
  useEffect(() => {
    if (!firebaseConfigured) {
      console.error("Cartova Firebase configuration is missing.");
      setAuthReady(true);
      return;
    }
    const stop = onAuthStateChanged(auth, (user) => {
      setCurrentUserId(user?.uid || null);
      if (!user) {
        localStorage.removeItem("cartova_session");
        setUsers([]);
        setAuthReady(true);
        return;
      }
      localStorage.setItem("cartova_session", user.uid);
      void getDoc(doc(db, "cartovaUsers", user.uid))
        .then((snapshot) => {
          const profile = snapshot.data() || {};
          setUsers([
            {
              id: user.uid,
              name: String(
                profile.name ||
                  user.displayName ||
                  user.email?.split("@")[0] ||
                  "Cartova shopper",
              ),
              email: user.email || "",
              phone: String(profile.phone || ""),
              password: "",
              role: profile.role === "admin" ? "admin" : "shopper",
              addresses: [],
              wishlist: [],
              reviews: {},
            },
          ]);
        })
        .catch(() =>
          setUsers([
            {
              id: user.uid,
              name: user.displayName || "Cartova shopper",
              email: user.email || "",
              phone: "",
              password: "",
              role: "shopper",
              addresses: [],
              wishlist: [],
              reviews: {},
            },
          ]),
        )
        .finally(() => setAuthReady(true));
    });
    return stop;
  }, []);
  useEffect(() => {
    const stop = listenProducts(
      (items) => {
        if (items.length) {
          setProducts(items);
          localStorage.removeItem("cartova_products");
        } else {
          setProducts(seedProducts);
          void seedProductsIfEmpty(seedProducts).catch((error) =>
            console.warn("Cartova catalog seed skipped:", error),
          );
        }
      },
      (error) => console.warn("Cartova catalog unavailable:", error),
    );
    return stop;
  }, []);
  useEffect(() => {
    if (!currentUserId) {
      setCart([]);
      setWishlist([]);
      setOrders([]);
      return;
    }
    const failure = (label: string) => (error: Error) =>
      console.warn(`Cartova ${label} unavailable:`, error);
    const stops = [
      listenCart(currentUserId, setCart, failure("cart")),
      listenWishlist(currentUserId, setWishlist, failure("wishlist")),
      listenOrders(currentUserId, setOrders, failure("orders")),
    ];
    void migrateLegacyUserData(currentUserId).catch((error) =>
      console.warn("Cartova local data migration skipped:", error),
    );
    return () => stops.forEach((stop) => stop());
  }, [currentUserId]);
  const updateProducts = (
    nextOrUpdater: Product[] | ((previous: Product[]) => Product[]),
  ) =>
    setProducts((previous) => {
      const next =
        typeof nextOrUpdater === "function"
          ? nextOrUpdater(previous)
          : nextOrUpdater;
      void syncProducts(previous, next).catch((error) =>
        notify(`Catalog update failed: ${error.message}`, "error"),
      );
      return next;
    });
  const addToCart = (productId: string, qty = 1, variant = "Default") => {
    const p = products.find((x) => x.id === productId);
    if (!p || p.stock < 1) {
      notify("This product is currently unavailable.", "error");
      return;
    }
    const found = cart.find(
      (x) => x.productId === productId && x.variant === variant,
    );
    const item = found
      ? { ...found, qty: Math.min(p.stock, found.qty + qty) }
      : {
          id: `${productId}-${variant}`,
          productId,
          qty: Math.min(qty, p.stock),
          variant,
        };
    const next = found
      ? cart.map((x) => (x.id === found.id ? item : x))
      : [...cart, item];
    setCart(next);
    if (currentUserId)
      void saveCartItem(currentUserId, item).catch(() =>
        notify("Could not save your cart online.", "error"),
      );
    notify("Added to your cart");
  };
  const updateQty = (id: string, qty: number) => {
    const item = cart.find((x) => x.id === id);
    if (!item) return;
    const nextItem = {
      ...item,
      qty: Math.max(
        1,
        Math.min(
          products.find((p) => p.id === item.productId)?.stock || 1,
          qty,
        ),
      ),
    };
    setCart(cart.map((x) => (x.id === id ? nextItem : x)));
    if (currentUserId)
      void saveCartItem(currentUserId, nextItem).catch(() =>
        notify("Could not save your cart online.", "error"),
      );
  };
  const removeCart = (id: string) => {
    setCart(cart.filter((x) => x.id !== id));
    if (currentUserId)
      void removeCartItem(currentUserId, id).catch(() =>
        notify("Could not update your cart online.", "error"),
      );
  };
  const clearCart = () => {
    const previous = cart;
    setCart([]);
    if (currentUserId)
      void clearCartItems(currentUserId, previous).catch(() =>
        notify("Could not clear your online cart.", "error"),
      );
  };
  const toggleWish = (id: string) => {
    const isSaved = wishlist.includes(id);
    setWishlist(isSaved ? wishlist.filter((x) => x !== id) : [...wishlist, id]);
    if (currentUserId) {
      const action = isSaved
        ? removeWishlistItem(currentUserId, id)
        : saveWishlistItem(currentUserId, id);
      void action.catch(() =>
        notify("Could not update your wishlist online.", "error"),
      );
    }
    notify(isSaved ? "Removed from wishlist" : "Saved to wishlist");
  };
  const saveUser = (u: User) => {
    setUsers([u]);
    if (currentUserId)
      void updateDoc(doc(db, "cartovaUsers", currentUserId), {
        name: u.name,
        phone: u.phone,
      }).catch(() => notify("Could not save your profile online.", "error"));
  };
  const saveCloudOrder = async (order: Order) => {
    if (!auth.currentUser?.uid || auth.currentUser.uid !== order.userId) {
      throw new Error("Authentication is required to place an order.");
    }
    await saveOrder(order);
    setOrders((previous) =>
      previous.some((item) => item.id === order.id)
        ? previous
        : [...previous, order],
    );
  };
  const changeOrderStatus = (id: string, status: string) => {
    setOrders((previous) =>
      previous.map((order) => (order.id === id ? { ...order, status } : order)),
    );
    void updateOrderStatus(id, status).catch(() =>
      notify("Could not save the order status online.", "error"),
    );
  };
  const cartCount = cart.reduce((a, b) => a + b.qty, 0);
  const goShop = (q = "", category = false) => {
    setSearch(category ? "" : q);
    go(category ? `/shop?category=${encodeURIComponent(q)}` : "/shop");
  };
  const requireAuth = () => {
    if (currentUserId && auth.currentUser?.uid === currentUserId) return true;
    notify("Please sign in before continuing to checkout.", "error");
    go("/login");
    return false;
  };
  return (
    <div className="app">
      {announcementVisible && (
        <div className="announcement">
          <Sparkles size={15} /> Complimentary delivery on orders over ₹1,999{" "}
          <span>
            Use code <b>FREESHIP</b>
          </span>
          <button
            className="announcement-close"
            aria-label="Close delivery announcement"
            onClick={() => {
              localStorage.setItem("cartova_announcement_closed", "1");
              setAnnouncementVisible(false);
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}
      <Header
        path={path}
        products={products}
        search={search}
        setSearch={setSearch}
        go={go}
        goShop={goShop}
        cartCount={cartCount}
        wishCount={wishlist.length}
        currentUser={currentUser}
        onLogout={() => {
          void signOut(auth);
          localStorage.removeItem("cartova_session");
          setCurrentUserId(null);
          notify("You have been logged out");
          go("/");
        }}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <main>
        {path === "/" && (
          <Home
            products={products}
            go={go}
            addToCart={addToCart}
            toggleWish={toggleWish}
            wishlist={wishlist}
            goShop={goShop}
          />
        )}
        {path === "/shop" && (
          <Shop
            key={`${path}${window.location.search}`}
            products={products}
            search={search}
            go={go}
            addToCart={addToCart}
            toggleWish={toggleWish}
            wishlist={wishlist}
          />
        )}
        {path.startsWith("/product/") && (
          <ProductPage
            product={products.find((p) => p.id === path.split("/")[2])}
            products={products}
            go={go}
            addToCart={addToCart}
            toggleWish={toggleWish}
            wishlist={wishlist}
            currentUser={currentUser}
            requireAuth={requireAuth}
            saveUser={saveUser}
            notify={notify}
          />
        )}
        {path === "/cart" && (
          <Cart
            cart={cart}
            products={products}
            updateQty={updateQty}
            removeCart={removeCart}
            go={go}
            goShop={goShop}
            requireAuth={requireAuth}
            notify={notify}
          />
        )}
        {(path === "/checkout" || path.startsWith("/confirmation/")) &&
          (authReady ? (
            currentUser ? (
              <Checkout
                cart={cart}
                products={products}
                currentUser={currentUser}
                users={users}
                saveUser={saveUser}
                setCart={clearCart}
                orders={orders}
                saveOrder={saveCloudOrder}
                go={go}
                notify={notify}
              />
            ) : (
              <AuthRequired go={go} />
            )
          ) : (
            <AuthLoading />
          ))}
        {path === "/login" && (
          <Auth
            mode="login"
            users={users}
            setCurrentUserId={setCurrentUserId}
            go={go}
            notify={notify}
          />
        )}
        {path === "/register" && (
          <Auth
            mode="register"
            users={users}
            setUsers={setUsers}
            setCurrentUserId={setCurrentUserId}
            go={go}
            notify={notify}
          />
        )}
        {path === "/forgot-password" && (
          <Forgot users={users} setUsers={setUsers} go={go} notify={notify} />
        )}
        {path === "/account" && (
          <Account
            currentUser={currentUser}
            orders={orders}
            products={products}
            saveUser={saveUser}
            setUsers={setUsers}
            go={go}
            notify={notify}
            toggleWish={toggleWish}
            wishlist={wishlist}
            addToCart={addToCart}
          />
        )}
        {path === "/wishlist" && (
          <Wishlist
            products={products}
            wishlist={wishlist}
            toggleWish={toggleWish}
            addToCart={addToCart}
            go={go}
          />
        )}
        {path === "/admin" && (
          <Admin
            currentUser={currentUser}
            products={products}
            setProducts={updateProducts}
            orders={orders}
            updateOrderStatus={changeOrderStatus}
            users={users}
            go={go}
            notify={notify}
          />
        )}
        {[
          "/about",
          "/contact",
          "/faq",
          "/shipping",
          "/returns",
          "/privacy",
          "/terms",
        ].includes(path) && <InfoPage type={path.slice(1)} notify={notify} />}
        {path !== "/" &&
          ![
            "/shop",
            "/cart",
            "/checkout",
            "/login",
            "/register",
            "/forgot-password",
            "/account",
            "/wishlist",
            "/admin",
            "/about",
            "/contact",
            "/faq",
            "/shipping",
            "/returns",
            "/privacy",
            "/terms",
          ].includes(path) &&
          !path.startsWith("/product/") && <NotFound go={go} />}
      </main>
      <Footer go={go} notify={notify} />
      {toast && (
        <div className={`toast ${toast.kind}`}>
          <span>
            {toast.kind === "success" ? (
              <CheckCircle2 size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
          </span>
          {toast.text}
          <button onClick={() => setToast(null)}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function Header({
  path,
  products,
  search,
  setSearch,
  go,
  goShop,
  cartCount,
  wishCount,
  currentUser,
  onLogout,
  mobileOpen,
  setMobileOpen,
}: {
  path: string;
  products: Product[];
  search: string;
  setSearch: (s: string) => void;
  go: (s: string) => void;
  goShop: (s?: string, category?: boolean) => void;
  cartCount: number;
  wishCount: number;
  currentUser?: User;
  onLogout: () => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}) {
  const [focus, setFocus] = useState(false);
  const suggestions = products
    .filter(
      (p) =>
        search.trim() &&
        `${p.name} ${p.brand} ${p.category}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .slice(0, 5);
  return (
    <header className="header">
      <div className="header-inner">
        <button
          className="mobile-menu"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <Menu />
        </button>
        <button className="logo" onClick={() => go("/")}>
          <span>c</span> cartova
        </button>
        <nav className={mobileOpen ? "nav open" : "nav"}>
          <button onClick={() => go("/shop")}>Shop</button>
          <button onClick={() => goShop("Electronics", true)}>
            Electronics
          </button>
          <button onClick={() => goShop("Fashion", true)}>Fashion</button>
          <button onClick={() => goShop("Home & Kitchen", true)}>Home</button>
        </nav>
        <div className="search-wrap">
          <Search size={18} />
          <input
            data-testid="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setFocus(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") goShop(search);
              if (e.key === "Escape") setFocus(false);
            }}
            placeholder="Search products, brands & more"
          />
          <button className="search-go" onClick={() => goShop(search)}>
            <ArrowRight size={17} />
          </button>
          {focus && search && (
            <div className="suggestions">
              {suggestions.length ? (
                suggestions.map((p) => (
                  <button
                    key={p.id}
                    onMouseDown={() => {
                      setFocus(false);
                      go(`/product/${p.id}`);
                    }}
                  >
                    <Image src={p.image} alt="" />
                    <span>
                      {p.name}
                      <small>
                        {p.brand} · {money(p.salePrice || p.price)}
                      </small>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                ))
              ) : (
                <div className="no-suggestion">
                  No products found. Press Enter to browse.
                </div>
              )}
            </div>
          )}
        </div>
        <div className="header-actions">
          <button
            className="icon-action"
            aria-label="Wishlist"
            onClick={() => go("/wishlist")}
          >
            <Heart size={21} />
            {wishCount > 0 && <em>{wishCount}</em>}
          </button>
          <button
            className="icon-action"
            aria-label="Account"
            onClick={() => go(currentUser ? "/account" : "/login")}
          >
            <UserRound size={21} />
          </button>
          <button
            className="icon-action cart-action"
            aria-label="Cart"
            onClick={() => go("/cart")}
          >
            <ShoppingBag size={21} />
            {cartCount > 0 && <em>{cartCount}</em>}
          </button>
          {currentUser && (
            <button className="signout" onClick={onLogout}>
              Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function Home({
  products,
  go,
  addToCart,
  toggleWish,
  wishlist,
  goShop,
}: {
  products: Product[];
  go: (s: string) => void;
  addToCart: (id: string, q?: number, v?: string) => void;
  toggleWish: (id: string) => void;
  wishlist: string[];
  goShop: (q?: string, category?: boolean) => void;
}) {
  const trending = products.slice(0, 4),
    best = products.slice(8, 12),
    newItems = products.slice(16, 20);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">CURATED FOR YOUR EVERYDAY</div>
          <h1>
            Small upgrades.
            <br />
            <i>Big difference.</i>
          </h1>
          <p>
            Discover considered essentials for the way you live, work and
            unwind.
          </p>
          <Button onClick={() => go("/shop")}>
            Shop the collection <ArrowRight size={17} />
          </Button>
          <div className="hero-note">
            <span>↗</span>
            <b>4.9/5</b> from 12k+ happy shoppers
          </div>
        </div>
        <div className="hero-art">
          <div className="art-card art-one">
            <Image src={products[4].image} alt={products[4].name} />
          </div>
          <div className="art-card art-two">
            <Image src={products[0].image} alt={products[0].name} />
          </div>
          <div className="art-sticker">
            made for
            <br />
            <b>real life</b>
          </div>
        </div>
      </section>
      <section className="section categories-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">EXPLORE</span>
            <h2>Shop by category</h2>
          </div>
          <button className="text-link" onClick={() => go("/shop")}>
            View all <ArrowRight size={16} />
          </button>
        </div>
        <div className="category-grid">
          {categories.map((c) => (
            <button
              key={c.name}
              className={`category-card ${c.tone}`}
              onClick={() => goShop(c.name, true)}
            >
              <span className="category-icon">{c.icon}</span>
              <span>{c.name}</span>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
      </section>
      <ProductStrip
        eyebrow="TRENDING NOW"
        title="Your next favourite thing"
        products={trending}
        go={go}
        addToCart={addToCart}
        toggleWish={toggleWish}
        wishlist={wishlist}
      />
      <section className="editorial">
        <div className="editorial-image">
          <Image src={products[11].image} alt="A calm home interior" />
        </div>
        <div className="editorial-copy">
          <span className="eyebrow">THE CARTOVA EDIT</span>
          <h2>Good design belongs in every room.</h2>
          <p>
            Pieces with purpose, made to bring a little more calm, comfort and
            character to your everyday spaces.
          </p>
          <Button variant="soft" onClick={() => goShop("Home & Kitchen", true)}>
            Explore home <ArrowRight size={16} />
          </Button>
        </div>
      </section>
      <ProductStrip
        eyebrow="BEST SELLERS"
        title="Loved by the Cartova community"
        products={best}
        go={go}
        addToCart={addToCart}
        toggleWish={toggleWish}
        wishlist={wishlist}
      />
      <section className="section testimonial">
        <span className="eyebrow">REAL WORDS</span>
        <div className="quote">
          “The kind of store where everything feels like a good find.”
        </div>
        <div className="testimonial-by">
          <span className="avatar">AK</span>
          <span>
            <b>Aanya Kapoor</b>
            <small>Verified Cartova shopper</small>
          </span>
        </div>
      </section>
      <ProductStrip
        eyebrow="JUST IN"
        title="Fresh arrivals, just for you"
        products={newItems}
        go={go}
        addToCart={addToCart}
        toggleWish={toggleWish}
        wishlist={wishlist}
      />
      <Newsletter />
    </>
  );
}
function ProductStrip({
  eyebrow,
  title,
  products,
  go,
  addToCart,
  toggleWish,
  wishlist,
}: {
  eyebrow: string;
  title: string;
  products: Product[];
  go: (s: string) => void;
  addToCart: (id: string) => void;
  toggleWish: (id: string) => void;
  wishlist: string[];
}) {
  return (
    <section className="section product-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
        </div>
        <button className="text-link" onClick={() => go("/shop")}>
          See all <ArrowRight size={16} />
        </button>
      </div>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            go={go}
            addToCart={addToCart}
            toggleWish={toggleWish}
            wished={wishlist.includes(p.id)}
          />
        ))}
      </div>
    </section>
  );
}
function ProductCard({
  product: p,
  go,
  addToCart,
  toggleWish,
  wished,
}: {
  product: Product;
  go: (s: string) => void;
  addToCart: (id: string) => void;
  toggleWish: (id: string) => void;
  wished: boolean;
}) {
  return (
    <article className="product-card">
      <div className="product-image" onClick={() => go(`/product/${p.id}`)}>
        <Image src={p.image} alt={p.name} />
        {p.salePrice && <span className="sale-badge">Sale</span>}
        <button
          aria-label="Wishlist"
          className={`wish-btn ${wished ? "active" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleWish(p.id);
          }}
        >
          <Heart size={17} fill={wished ? "currentColor" : "none"} />
        </button>
        {p.stock === 0 && <span className="sold-badge">Sold out</span>}
      </div>
      <div className="product-info">
        <div className="product-brand">{p.brand}</div>
        <button className="product-name" onClick={() => go(`/product/${p.id}`)}>
          {p.name}
        </button>
        <Stars rating={p.rating} count={p.reviews} />
        <div className="price-row">
          <b>{money(p.salePrice || p.price)}</b>
          {p.salePrice && <del>{money(p.price)}</del>}
          <button
            className="add-mini"
            disabled={!p.stock}
            onClick={() => addToCart(p.id)}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

function Shop({
  products,
  search,
  go,
  addToCart,
  toggleWish,
  wishlist,
}: {
  products: Product[];
  search: string;
  go: (s: string) => void;
  addToCart: (id: string) => void;
  toggleWish: (id: string) => void;
  wishlist: string[];
}) {
  const initialCategory =
    new URLSearchParams(window.location.search).get("category") || "";
  const startingFilter = categories.some((c) => c.name === initialCategory)
    ? initialCategory
    : categories.some((c) => c.name === search.trim())
      ? search.trim()
      : "";
  const [category, setCategory] = useState<Category | "All">(
    (startingFilter as Category) || "All",
  );
  const [brand, setBrand] = useState("All");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [rating, setRating] = useState("0");
  const [stock, setStock] = useState(false);
  const [sort, setSort] = useState("popular");
  const [shown, setShown] = useState(12);
  const [mobileFilters, setMobileFilters] = useState(false);
  const brands = Array.from(new Set(products.map((p) => p.brand))).sort();
  const updateFilter = () => setShown(12);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const minimum = min === "" ? undefined : Number(min);
    const maximum = max === "" ? undefined : Number(max);
    const a = products.filter((p) => {
      const displayedPrice = p.salePrice ?? p.price;
      const searchable =
        `${p.name} ${p.brand} ${p.category} ${p.sku}`.toLowerCase();
      return (
        (category === "All" || p.category === category) &&
        (brand === "All" || p.brand === brand) &&
        (minimum === undefined || displayedPrice >= minimum) &&
        (maximum === undefined || displayedPrice <= maximum) &&
        p.rating >= Number(rating) &&
        (!stock || p.stock > 0) &&
        (!query || searchable.includes(query))
      );
    });
    return [...a].sort((x, y) =>
      sort === "low"
        ? (x.salePrice ?? x.price) - (y.salePrice ?? y.price)
        : sort === "high"
          ? (y.salePrice ?? y.price) - (x.salePrice ?? x.price)
          : sort === "rating"
            ? y.rating - x.rating
            : sort === "new"
              ? y.created - x.created
              : y.reviews - x.reviews,
    );
  }, [products, category, brand, min, max, rating, stock, sort, search]);
  const reset = () => {
    setCategory("All");
    setBrand("All");
    setMin("");
    setMax("");
    setRating("0");
    setStock(false);
    setSort("popular");
    setShown(12);
  };
  return (
    <section className="shop-page section">
      <div className="breadcrumbs">
        <button onClick={() => go("/")}>Home</button>
        <ChevronRight size={14} />
        <span>Shop</span>
      </div>
      <div className="shop-title">
        <div>
          <span className="eyebrow">THE COLLECTION</span>
          <h1>Find your everyday favourites.</h1>
          <p>
            {filtered.length} pieces to explore, across every part of your day.
          </p>
        </div>
        <button
          className="mobile-filter-btn"
          onClick={() => setMobileFilters(!mobileFilters)}
        >
          <SlidersHorizontal size={17} /> Filters
        </button>
      </div>
      <div className="shop-layout">
        <aside className={`filters ${mobileFilters ? "show" : ""}`}>
          <div className="filter-head">
            <b>Filter by</b>
            <button onClick={reset}>Reset</button>
          </div>
          <label>
            Category
            <select
              data-testid="category-filter"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as Category | "All");
                updateFilter();
              }}
            >
              <option value="All">All</option>
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Brand
            <select
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                updateFilter();
              }}
            >
              <option value="All">All brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
          <div className="filter-label">Price range</div>
          <div className="price-inputs">
            <input
              aria-label="Minimum price"
              type="number"
              min="0"
              placeholder="Min"
              value={min}
              onChange={(e) => {
                setMin(e.target.value);
                updateFilter();
              }}
            />
            <span>—</span>
            <input
              aria-label="Maximum price"
              type="number"
              min="0"
              placeholder="Max"
              value={max}
              onChange={(e) => {
                setMax(e.target.value);
                updateFilter();
              }}
            />
          </div>
          <div className="filter-label">Customer rating</div>
          <label className="check-label">
            <input
              type="radio"
              name="rating"
              checked={rating === "0"}
              onChange={() => {
                setRating("0");
                updateFilter();
              }}
            />{" "}
            Any rating
          </label>
          {["4", "3", "2"].map((r) => (
            <label className="check-label" key={r}>
              <input
                type="radio"
                name="rating"
                checked={rating === r}
                onChange={() => {
                  setRating(r);
                  updateFilter();
                }}
              />
              <Stars rating={Number(r)} />
              <span>& up</span>
            </label>
          ))}
          <label className="check-label">
            <input
              type="checkbox"
              checked={stock}
              onChange={(e) => {
                setStock(e.target.checked);
                updateFilter();
              }}
            />{" "}
            In stock only
          </label>
        </aside>
        <div className="shop-results">
          <div className="results-bar">
            <span>
              <b>{filtered.length}</b> results
            </span>
            <select
              data-testid="sort-select"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                updateFilter();
              }}
            >
              <option value="popular">Most popular</option>
              <option value="new">Newest arrivals</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
          {filtered.length ? (
            <>
              <div className="product-grid large">
                {filtered.slice(0, shown).map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    go={go}
                    addToCart={addToCart}
                    toggleWish={toggleWish}
                    wished={wishlist.includes(p.id)}
                  />
                ))}
              </div>
              {shown < filtered.length && (
                <div className="load-more">
                  <Button
                    variant="soft"
                    onClick={() => setShown((x) => x + 12)}
                  >
                    Load more <ArrowRight size={16} />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <Search />
              </span>
              <h3>No products match those filters</h3>
              <p>Try broadening your search or clearing one of the filters.</p>
              <Button onClick={reset}>Clear filters</Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ProductPage({
  product: p,
  products,
  go,
  addToCart,
  toggleWish,
  wishlist,
  currentUser,
  requireAuth,
  saveUser,
  notify,
}: {
  product?: Product;
  products: Product[];
  go: (s: string) => void;
  addToCart: (id: string, q?: number, v?: string) => void;
  toggleWish: (id: string) => void;
  wishlist: string[];
  currentUser?: User;
  requireAuth: () => boolean;
  saveUser: (u: User) => void;
  notify: (t: string, k?: "success" | "error") => void;
}) {
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(
    p?.colors?.[0] || p?.sizes?.[0] || "Default",
  );
  const [tab, setTab] = useState("details");
  const [review, setReview] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  if (!p) return <NotFound go={go} />;
  const related = products
    .filter((x) => x.category === p.category && x.id !== p.id)
    .slice(0, 4);
  const discount = p.salePrice
    ? Math.round((1 - p.salePrice / p.price) * 100)
    : 0;
  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      notify("Please sign in to leave a review.", "error");
      go("/login");
      return;
    }
    if (!review.trim()) {
      notify("Please write a review before submitting.", "error");
      return;
    }
    saveUser({
      ...currentUser,
      reviews: {
        ...currentUser.reviews,
        [p.id]: {
          rating: reviewRating,
          text: review,
          date: new Date().toLocaleDateString("en-IN"),
        },
      },
    });
    setReview("");
    notify("Your review has been added");
  };
  return (
    <section className="product-page section">
      <div className="breadcrumbs">
        <button onClick={() => go("/")}>Home</button>
        <ChevronRight size={14} />
        <button onClick={() => goShopCategory(go, p.category)}>
          {p.category}
        </button>
        <ChevronRight size={14} />
        <span>{p.name}</span>
      </div>
      <div className="product-detail">
        <div className="gallery">
          <div className="main-product-image">
            <Image src={p.image} alt={p.name} />
            {discount > 0 && <span className="sale-badge">-{discount}%</span>}
          </div>
          <div className="thumbs">
            <button className="selected">
              <Image src={p.image} alt="" />
            </button>
            <button>
              <Image
                src={imageBank[(Number(p.id.slice(1)) + 1) % imageBank.length]}
                alt=""
              />
            </button>
            <button>
              <Image
                src={imageBank[(Number(p.id.slice(1)) + 2) % imageBank.length]}
                alt=""
              />
            </button>
          </div>
        </div>
        <div className="product-detail-copy">
          <div className="product-brand">{p.brand}</div>
          <h1>{p.name}</h1>
          <Stars rating={p.rating} count={p.reviews} />
          <div className="detail-price">
            <b>{money(p.salePrice || p.price)}</b>
            {p.salePrice && (
              <>
                <del>{money(p.price)}</del>
                <span>Save {money(p.price - p.salePrice)}</span>
              </>
            )}
          </div>
          <p className="lead">{p.description}</p>
          {p.colors && (
            <div className="variant">
              <b>Colour</b>
              <div>
                {p.colors.map((x) => (
                  <button
                    className={variant === x ? "chosen" : ""}
                    onClick={() => setVariant(x)}
                    key={x}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </div>
          )}
          {p.sizes && (
            <div className="variant">
              <b>Size</b>
              <div>
                {p.sizes.map((x) => (
                  <button
                    className={variant === x ? "chosen" : ""}
                    onClick={() => setVariant(x)}
                    key={x}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="stock-line">
            {p.stock === 0 ? (
              <>
                <span className="dot out" /> Currently unavailable
              </>
            ) : p.stock < 6 ? (
              <>
                <span className="dot low" /> Only {p.stock} left in stock
              </>
            ) : (
              <>
                <span className="dot" /> In stock · ready to ship
              </>
            )}
          </div>
          <div className="purchase-row">
            <div className="qty">
              <button onClick={() => setQty((x) => Math.max(1, x - 1))}>
                <Minus size={15} />
              </button>
              <b>{qty}</b>
              <button onClick={() => setQty((x) => Math.min(p.stock, x + 1))}>
                <Plus size={15} />
              </button>
            </div>
            <Button
              disabled={!p.stock}
              onClick={() => addToCart(p.id, qty, variant)}
            >
              <ShoppingBag size={17} /> Add to cart
            </Button>
            <Button
              variant="soft"
              disabled={!p.stock}
              onClick={() => {
                if (!requireAuth()) return;
                addToCart(p.id, qty, variant);
                go("/checkout");
              }}
            >
              Buy now <ArrowRight size={16} />
            </Button>
            <button
              className={`detail-wish ${wishlist.includes(p.id) ? "active" : ""}`}
              onClick={() => toggleWish(p.id)}
            >
              <Heart
                size={19}
                fill={wishlist.includes(p.id) ? "currentColor" : "none"}
              />
            </button>
          </div>
          <div className="delivery-note">
            <Truck size={19} />
            <span>
              <b>Free delivery over ₹1,999</b>
              <small>Delivery in 3–5 business days</small>
            </span>
          </div>
          <div className="detail-tabs">
            <div className="tab-buttons">
              <button
                className={tab === "details" ? "active" : ""}
                onClick={() => setTab("details")}
              >
                Details
              </button>
              <button
                className={tab === "reviews" ? "active" : ""}
                onClick={() => setTab("reviews")}
              >
                Reviews ({p.reviews})
              </button>
            </div>
            {tab === "details" ? (
              <div className="spec-grid">
                {Object.entries(p.specs).map(([k, v]) => (
                  <div key={k}>
                    <small>{k}</small>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            ) : (
              <div className="reviews">
                <div className="review-summary">
                  <b>{p.rating}</b>
                  <Stars rating={p.rating} count={p.reviews} />
                </div>
                {currentUser?.reviews[p.id] && (
                  <div className="review-card">
                    <Stars rating={currentUser.reviews[p.id].rating} />
                    <p>{currentUser.reviews[p.id].text}</p>
                    <small>{currentUser.reviews[p.id].date}</small>
                  </div>
                )}
                <form onSubmit={submitReview} className="review-form">
                  <b>Share your experience</b>
                  <div className="star-picker">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        onClick={() => setReviewRating(n)}
                      >
                        <Star
                          size={19}
                          fill={n <= reviewRating ? "currentColor" : "none"}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="What did you think?"
                  />
                  <Button type="submit">Submit review</Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <>
          <div className="section-head related-head">
            <div>
              <span className="eyebrow">YOU MAY ALSO LIKE</span>
              <h2>More to discover</h2>
            </div>
          </div>
          <div className="product-grid">
            {related.map((x) => (
              <ProductCard
                key={x.id}
                product={x}
                go={go}
                addToCart={() => addToCart(x.id)}
                toggleWish={toggleWish}
                wished={wishlist.includes(x.id)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
function goShopCategory(go: (s: string) => void, cat: string) {
  go(`/shop?category=${encodeURIComponent(cat)}`);
}

function Cart({
  cart,
  products,
  updateQty,
  removeCart,
  go,
  goShop,
  requireAuth,
  notify,
}: {
  cart: CartItem[];
  products: Product[];
  updateQty: (id: string, n: number) => void;
  removeCart: (id: string) => void;
  go: (s: string) => void;
  goShop: (s?: string) => void;
  requireAuth: () => boolean;
  notify: (t: string, k?: "success" | "error") => void;
}) {
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const lines = cart
    .map((x) => ({ ...x, p: products.find((p) => p.id === x.productId) }))
    .filter((x) => x.p);
  const subtotal = lines.reduce(
    (a, x) => a + (x.p!.salePrice || x.p!.price) * x.qty,
    0,
  );
  const discount =
    applied === "WELCOME10"
      ? subtotal * 0.1
      : applied === "SAVE200" && subtotal >= 1999
        ? 200
        : 0;
  const shipping = applied === "FREESHIP" || subtotal >= 1999 ? 0 : 99;
  const tax = (subtotal - discount) * 0.05;
  const total = subtotal - discount + shipping + tax;
  const apply = () => {
    const c = coupon.trim().toUpperCase();
    if (!["WELCOME10", "SAVE200", "FREESHIP", "EXPIRED20"].includes(c)) {
      setCouponMsg("That coupon code is not valid.");
      return;
    }
    if (c === "EXPIRED20") {
      setCouponMsg("This coupon has expired.");
      return;
    }
    if (c === "SAVE200" && subtotal < 1999) {
      setCouponMsg("Add ₹1,999 worth of items to use this code.");
      return;
    }
    setApplied(c);
    setCouponMsg("Coupon applied successfully.");
    notify("Coupon applied");
  };
  if (!lines.length && !saved.length)
    return (
      <section className="section empty-page">
        <span className="empty-icon">
          <ShoppingBag />
        </span>
        <h1>Your cart is waiting to be filled.</h1>
        <p>Find something useful, beautiful or simply you.</p>
        <Button onClick={() => goShop()}>
          Start shopping <ArrowRight size={16} />
        </Button>
      </section>
    );
  return (
    <section className="section cart-page">
      <div className="breadcrumbs">
        <button onClick={() => go("/")}>Home</button>
        <ChevronRight size={14} />
        <span>Your cart</span>
      </div>
      <div className="section-head">
        <div>
          <span className="eyebrow">YOUR BAG</span>
          <h1>
            {lines.length} {lines.length === 1 ? "item" : "items"} in your cart
          </h1>
        </div>
      </div>
      <div className="cart-layout">
        <div className="cart-lines">
          {lines.map((x) => (
            <div className="cart-line" key={x.id}>
              <Image src={x.p!.image} alt={x.p!.name} />
              <div className="cart-line-info">
                <div className="product-brand">{x.p!.brand}</div>
                <button onClick={() => go(`/product/${x.p!.id}`)}>
                  {x.p!.name}
                </button>
                <small>{x.variant}</small>
                <div className="cart-line-bottom">
                  <div className="qty">
                    <button
                      data-testid={`minus-${x.id}`}
                      onClick={() => updateQty(x.id, x.qty - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <b>{x.qty}</b>
                    <button
                      data-testid={`plus-${x.id}`}
                      onClick={() => updateQty(x.id, x.qty + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <b>{money((x.p!.salePrice || x.p!.price) * x.qty)}</b>
                </div>
              </div>
              <button className="remove-line" onClick={() => removeCart(x.id)}>
                <Trash2 size={17} />
              </button>
              <button
                className="save-line"
                onClick={() => {
                  setSaved((s) => [...s, x.p!.id]);
                  removeCart(x.id);
                  notify("Saved for later");
                }}
              >
                Save for later
              </button>
            </div>
          ))}
          {saved.length > 0 && (
            <div className="saved-box">
              <b>Saved for later</b>
              {saved.map((id) => {
                const p = products.find((x) => x.id === id);
                return (
                  p && (
                    <div key={id}>
                      <span>{p.name}</span>
                      <button
                        onClick={() => {
                          go(`/product/${id}`);
                        }}
                      >
                        View product
                      </button>
                    </div>
                  )
                );
              })}
            </div>
          )}
          <button className="continue-link" onClick={() => goShop()}>
            {" "}
            <ChevronLeft size={16} /> Continue shopping
          </button>
        </div>
        <aside className="summary-card">
          <h3>Order summary</h3>
          <div className="coupon">
            <div>
              <input
                data-testid="coupon-input"
                placeholder="Have a coupon?"
                value={coupon}
                onChange={(e) => {
                  setCoupon(e.target.value);
                  setCouponMsg("");
                }}
              />
              <button data-testid="apply-coupon" onClick={apply}>
                Apply
              </button>
            </div>
            {couponMsg && (
              <small className={couponMsg.includes("success") ? "good" : ""}>
                {couponMsg}
              </small>
            )}
          </div>
          <div className="summary-row">
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>
          <div className="summary-row">
            <span>Discount {applied && <small>({applied})</small>}</span>
            <b className="green">-{money(discount)}</b>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <b>
              {shipping ? money(shipping) : <span className="green">Free</span>}
            </b>
          </div>
          <div className="summary-row">
            <span>Tax (5%)</span>
            <b>{money(tax)}</b>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <b>{money(total)}</b>
          </div>
          <Button
            className="full"
            disabled={!lines.length}
            onClick={() => {
              if (requireAuth()) go("/checkout");
            }}
          >
            Proceed to checkout <ArrowRight size={17} />
          </Button>
          <div className="secure-note">
            <ShieldCheck size={16} /> Secure, local checkout
          </div>
        </aside>
      </div>
    </section>
  );
}

function AuthLoading() {
  return (
    <section className="section empty-page">
      <span className="empty-icon"><UserRound /></span>
      <h1>Checking your sign-in…</h1>
    </section>
  );
}

function AuthRequired({ go }: { go: (s: string) => void }) {
  return (
    <section className="section empty-page">
      <span className="empty-icon"><UserRound /></span>
      <h1>Sign in to complete your purchase.</h1>
      <p>Your cart will be ready when you return.</p>
      <Button onClick={() => go("/login")}>Sign in to continue <ArrowRight size={16} /></Button>
    </section>
  );
}

function Checkout({
  cart,
  products,
  currentUser,
  users,
  saveUser,
  setCart,
  orders,
  saveOrder,
  go,
  notify,
}: {
  cart: CartItem[];
  products: Product[];
  currentUser?: User;
  users: User[];
  saveUser: (u: User) => void;
  setCart: () => void;
  orders: Order[];
  saveOrder: (order: Order) => Promise<void>;
  go: (s: string) => void;
  notify: (t: string, k?: "success" | "error") => void;
}) {
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [contact, setContact] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
  });
  const [address, setAddress] = useState<Address>(
    currentUser?.addresses.find((x) => x.isDefault) || {
      id: "new",
      recipient: currentUser?.name || "",
      phone: currentUser?.phone || "",
      street: "",
      city: "",
      state: "",
      postal: "",
      landmark: "",
      country: "IN",
    },
  );
  const [delivery, setDelivery] = useState("standard");
  const [payment, setPayment] = useState("cod");
  const [card, setCard] = useState({
    name: "",
    number: "",
    expiry: "",
    cvv: "",
  });
  const [upi, setUpi] = useState("");
  const [error, setError] = useState("");
  const lines = cart
    .map((x) => ({ ...x, p: products.find((p) => p.id === x.productId) }))
    .filter((x) => x.p);
  const subtotal = lines.reduce(
    (a, x) => a + (x.p!.salePrice || x.p!.price) * x.qty,
    0,
  );
  const discount = 0;
  const shipping = delivery === "express" ? 199 : subtotal >= 1999 ? 0 : 99;
  const tax = (subtotal - discount) * 0.05;
  const total = subtotal - discount + shipping + tax;
  const next = () => {
    setError("");
    if (
      step === 1 &&
      (!contact.name.trim() ||
        !/^\S+@\S+\.\S+$/.test(contact.email) ||
        !/^\d{10}$/.test(contact.phone.replace(/\D/g, "")))
    ) {
      setError("Please enter a valid name, email and 10-digit phone number.");
      return;
    }
    if (
      step === 2 &&
      (!address.recipient ||
        !address.phone ||
        !address.street ||
        !address.city ||
        !address.state ||
        !address.postal)
    ) {
      setError("Please complete all required delivery fields.");
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };
  const place = async () => {
    setError("");
    if (!currentUser?.id || auth.currentUser?.uid !== currentUser.id) {
      setError(
        "Please sign in before placing an order so we can save it securely.",
      );
      return;
    }
    if (payment === "upi" && !/^[\w.-]+@[\w.-]+$/.test(upi)) {
      setError("Enter a valid UPI ID, for example name@bank.");
      return;
    }
    if (payment === "card") {
      const digits = card.number.replace(/\s/g, "");
      if (
        !/^\d{16}$/.test(digits) ||
        !card.name ||
        !/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry) ||
        !/^[\d]{3,4}$/.test(card.cvv)
      ) {
        setError("Please check your card details and expiry date.");
        return;
      }
      if (digits === "4000000000000002") {
        setError("Your payment was declined. Please try another method.");
        return;
      }
      if (digits !== "4242424242424242") {
        setError("We could not validate that card number.");
        return;
      }
    }
    setBusy(true);
    try {
      const order: Order = {
        id: `CTV-${Date.now().toString().slice(-8)}`,
        userId: currentUser.id,
        date: new Date().toISOString(),
        items: cart,
        total,
        subtotal,
        discount,
        shipping,
        tax,
        status: "Confirmed",
        payment:
          payment === "cod"
            ? "Cash on Delivery"
            : payment === "upi"
              ? "UPI"
              : "Card",
        customer: contact,
        address,
      };
      await saveOrder(order);
      setCart();
      setBusy(false);
      go(`/confirmation/${order.id}`);
      notify("Order placed successfully");
    } catch {
      setBusy(false);
      setError("We could not save your order. Please try again.");
    }
  };
  if (!lines.length && !location.pathname.startsWith("/confirmation"))
    return (
      <section className="section empty-page">
        <span className="empty-icon">
          <ShoppingBag />
        </span>
        <h1>Your cart is empty.</h1>
        <Button onClick={() => go("/shop")}>Browse the store</Button>
      </section>
    );
  if (location.pathname.startsWith("/confirmation/")) {
    const id = location.pathname.split("/")[2];
    const order = orders.find((x) => x.id === id);
    return <Confirmation order={order} products={products} go={go} />;
  }
  return (
    <section className="section checkout-page">
      <div className="breadcrumbs">
        <button onClick={() => go("/cart")}>Cart</button>
        <ChevronRight size={14} />
        <span>Checkout</span>
      </div>
      <div className="checkout-title">
        <span className="eyebrow">CHECKOUT</span>
        <h1>Almost yours.</h1>
        <div className="steps">
          {["Contact", "Address", "Delivery", "Review", "Payment"].map(
            (x, i) => (
              <div
                className={
                  step > i + 1 ? "done" : step === i + 1 ? "current" : ""
                }
                key={x}
              >
                <span>{step > i + 1 ? <Check size={13} /> : i + 1}</span>
                {x}
              </div>
            ),
          )}
        </div>
      </div>
      <div className="checkout-layout">
        <div className="checkout-form">
          {step === 1 && (
            <FormBlock
              title="Contact information"
              note="We’ll use this to send your order updates."
            >
              <div className="form-grid">
                <label>
                  Full name
                  <input
                    data-testid="checkout-name"
                    value={contact.name}
                    onChange={(e) =>
                      setContact({ ...contact, name: e.target.value })
                    }
                  />
                </label>
                <label>
                  Email address
                  <input
                    data-testid="checkout-email"
                    type="email"
                    value={contact.email}
                    onChange={(e) =>
                      setContact({ ...contact, email: e.target.value })
                    }
                  />
                </label>
                <label>
                  Phone number
                  <input
                    data-testid="checkout-phone"
                    value={contact.phone}
                    onChange={(e) =>
                      setContact({ ...contact, phone: e.target.value })
                    }
                  />
                </label>
              </div>
            </FormBlock>
          )}
          {step === 2 && (
            <FormBlock
              title="Delivery address"
              note={
                currentUser
                  ? "Choose a saved address or enter a new one."
                  : "Where should we deliver your order?"
              }
            >
              {currentUser?.addresses.length ? (
                <div className="saved-addresses">
                  {currentUser.addresses.map((a) => (
                    <button
                      className={address.id === a.id ? "selected" : ""}
                      onClick={() => setAddress(a)}
                      key={a.id}
                    >
                      <MapPin size={17} />
                      <span>
                        <b>{a.recipient}</b>
                        <small>
                          {a.street}, {a.city}, {a.state} {a.postal}
                        </small>
                      </span>
                      <Check size={17} />
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="form-grid address-fields">
                <label>
                  Recipient name
                  <input
                    value={address.recipient}
                    onChange={(e) =>
                      setAddress({ ...address, recipient: e.target.value })
                    }
                  />
                </label>
                <label>
                  Phone
                  <input
                    value={address.phone}
                    onChange={(e) =>
                      setAddress({ ...address, phone: e.target.value })
                    }
                  />
                </label>
                <label>
                  Country
                  <select
                    value={address.country || "IN"}
                    onChange={(e) =>
                      setAddress({
                        ...address,
                        country: e.target.value,
                        state: "",
                      })
                    }
                  >
                    {countryOptions.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name} ({country.dialCode})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="wide">
                  Street address
                  <input
                    value={address.street}
                    onChange={(e) =>
                      setAddress({ ...address, street: e.target.value })
                    }
                  />
                </label>
                <label>
                  City
                  <input
                    value={address.city}
                    onChange={(e) =>
                      setAddress({ ...address, city: e.target.value })
                    }
                  />
                </label>
                <label>
                  State / UT
                  {address.country === "IN" ? (
                    <select
                      value={address.state}
                      onChange={(e) =>
                        setAddress({ ...address, state: e.target.value })
                      }
                    >
                      <option value="">Select an Indian state or UT</option>
                      {indiaStates.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={address.state}
                      placeholder="State / province"
                      onChange={(e) =>
                        setAddress({ ...address, state: e.target.value })
                      }
                    />
                  )}
                </label>
                <label>
                  Postal code
                  <input
                    value={address.postal}
                    onChange={(e) =>
                      setAddress({ ...address, postal: e.target.value })
                    }
                  />
                </label>
                <label>
                  Landmark <small>(optional)</small>
                  <input
                    value={address.landmark || ""}
                    onChange={(e) =>
                      setAddress({ ...address, landmark: e.target.value })
                    }
                  />
                </label>
              </div>
            </FormBlock>
          )}
          {step === 3 && (
            <FormBlock
              title="Choose delivery"
              note="Delivery estimates begin after your order is confirmed."
            >
              <div className="delivery-options">
                <button
                  className={delivery === "standard" ? "chosen" : ""}
                  onClick={() => setDelivery("standard")}
                >
                  <Truck />
                  <span>
                    <b>Standard delivery</b>
                    <small>3–5 business days</small>
                  </span>
                  <strong>{subtotal >= 1999 ? "Free" : money(99)}</strong>
                </button>
                <button
                  className={delivery === "express" ? "chosen" : ""}
                  onClick={() => setDelivery("express")}
                >
                  <Clock3 />
                  <span>
                    <b>Express delivery</b>
                    <small>1–2 business days</small>
                  </span>
                  <strong>{money(199)}</strong>
                </button>
              </div>
            </FormBlock>
          )}
          {step === 4 && (
            <FormBlock
              title="Review your order"
              note="Take one last look before payment."
            >
              <div className="review-order">
                {lines.map((x) => (
                  <div key={x.id}>
                    <Image src={x.p!.image} alt="" />
                    <span>
                      <b>{x.p!.name}</b>
                      <small>
                        {x.variant} · Qty {x.qty}
                      </small>
                    </span>
                    <strong>
                      {money((x.p!.salePrice || x.p!.price) * x.qty)}
                    </strong>
                  </div>
                ))}
              </div>
              <div className="review-address">
                <MapPin size={17} />
                <span>
                  <b>Delivering to</b>
                  <small>
                    {address.recipient}, {address.street}, {address.city},{" "}
                    {address.state} {address.postal}
                  </small>
                </span>
                <button onClick={() => setStep(2)}>Edit</button>
              </div>
            </FormBlock>
          )}
          {step === 5 && (
            <FormBlock
              title="Payment method"
              note="Your payment details stay on this device and are never stored."
            >
              <div className="payment-tabs">
                {[
                  ["cod", "Cash on Delivery"],
                  ["upi", "UPI"],
                  ["card", "Card"],
                ].map(([id, label]) => (
                  <button
                    className={payment === id ? "chosen" : ""}
                    onClick={() => setPayment(id)}
                    key={id}
                  >
                    {id === "cod" ? (
                      <Package size={18} />
                    ) : id === "upi" ? (
                      <span className="upi-icon">UPI</span>
                    ) : (
                      <CreditCard size={18} />
                    )}
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              {payment === "upi" && (
                <label className="single-field">
                  UPI ID
                  <input
                    placeholder="yourname@bank"
                    value={upi}
                    onChange={(e) => setUpi(e.target.value)}
                  />
                </label>
              )}
              {payment === "card" && (
                <div className="form-grid">
                  <label className="wide">
                    Cardholder name
                    <input
                      value={card.name}
                      onChange={(e) =>
                        setCard({ ...card, name: e.target.value })
                      }
                    />
                  </label>
                  <label className="wide">
                    Card number
                    <input
                      placeholder="•••• •••• •••• ••••"
                      value={card.number}
                      onChange={(e) =>
                        setCard({ ...card, number: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Expiry date
                    <input
                      placeholder="MM/YY"
                      value={card.expiry}
                      onChange={(e) =>
                        setCard({ ...card, expiry: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    CVV
                    <input
                      type="password"
                      value={card.cvv}
                      onChange={(e) =>
                        setCard({ ...card, cvv: e.target.value })
                      }
                    />
                  </label>
                </div>
              )}
              <div className="payment-safe">
                <ShieldCheck size={18} />
                <span>
                  <b>Safe and secure</b>
                  <small>
                    Local payment simulation · no payment is processed
                  </small>
                </span>
              </div>
            </FormBlock>
          )}
          {error && (
            <div className="form-error">
              <AlertCircle size={17} />
              {error}
            </div>
          )}
          <div className="checkout-actions">
            {step > 1 && (
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
                <ChevronLeft size={16} /> Back
              </Button>
            )}
            {step < 5 ? (
              <Button onClick={next}>
                Continue <ArrowRight size={16} />
              </Button>
            ) : (
              <Button data-testid="place-order" onClick={place} disabled={busy}>
                {busy ? (
                  "Placing order…"
                ) : (
                  <>
                    Place order · {money(total)} <ArrowRight size={16} />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
        <aside className="summary-card checkout-summary">
          <h3>Order summary</h3>
          {lines.map((x) => (
            <div className="mini-line" key={x.id}>
              <span>
                {x.qty} × {x.p!.name}
              </span>
              <b>{money((x.p!.salePrice || x.p!.price) * x.qty)}</b>
            </div>
          ))}
          <div className="summary-row">
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>
          <div className="summary-row">
            <span>Delivery</span>
            <b>
              {shipping ? money(shipping) : <span className="green">Free</span>}
            </b>
          </div>
          <div className="summary-row">
            <span>Tax</span>
            <b>{money(tax)}</b>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <b>{money(total)}</b>
          </div>
        </aside>
      </div>
    </section>
  );
}
function FormBlock({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <div className="form-block">
      <div className="form-block-title">
        <h2>{title}</h2>
        <p>{note}</p>
      </div>
      {children}
    </div>
  );
}
function Confirmation({
  order,
  products,
  go,
}: {
  order?: Order;
  products: Product[];
  go: (s: string) => void;
}) {
  if (!order) return <NotFound go={go} />;
  return (
    <section className="section confirmation">
      <div className="confirm-mark">
        <Check size={31} />
      </div>
      <span className="eyebrow">ORDER CONFIRMED</span>
      <h1>Thank you, {order.customer.name.split(" ")[0]}.</h1>
      <p>
        Your order <b>#{order.id}</b> is on its way to becoming something you
        love.
      </p>
      <div className="confirm-card">
        <div className="confirm-card-head">
          <span>Order details</span>
          <b>
            {new Date(order.date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </b>
        </div>
        {order.items.map((i) => {
          const product = products.find((p) => p.id === i.productId);
          return (
            <div className="review-order" key={i.id}>
              <Image src={product?.image || fallbackImage} alt="" />
              <span>
                <b>{product?.name || i.productId}</b>
                <small>Qty {i.qty}</small>
              </span>
              <strong>
                {money((product?.salePrice || product?.price || 0) * i.qty)}
              </strong>
            </div>
          );
        })}
        <div className="confirm-total">
          <span>Order total</span>
          <b>{money(order.total)}</b>
        </div>
      </div>
      <div className="confirm-next">
        <Button onClick={() => go("/shop")}>
          Continue shopping <ArrowRight size={16} />
        </Button>
        {order.userId && (
          <Button variant="ghost" onClick={() => go("/account")}>
            View your orders
          </Button>
        )}
      </div>
    </section>
  );
}
