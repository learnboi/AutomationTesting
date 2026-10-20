import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Heart,
  Home,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Minus,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  Truck,
  UserRound,
} from "lucide-react";
import type { ReactNode } from "react";
import { countryOptions, indiaStates } from "./formOptions";

const money = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const fallback =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="900" height="900"%3E%3Crect width="900" height="900" fill="%23eef3f5"/%3E%3Ctext x="450" y="450" text-anchor="middle" font-family="Arial" font-size="36" fill="%23102a43"%3ECartova%3C/text%3E%3C/svg%3E';
const read = <T,>(k: string, f: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : f;
  } catch {
    return f;
  }
};
const Button = ({
  children,
  variant = "primary",
  ...p
}: {
  children: ReactNode;
  variant?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) => (
  <button {...p} className={`btn ${variant} ${p.className || ""}`}>
    {children}
  </button>
);
const Img = ({ src, alt }: { src: string; alt: string }) => (
  <img src={src} alt={alt} onError={(e) => (e.currentTarget.src = fallback)} />
);
const Stars = ({ rating }: { rating: number }) => (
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
    <small>{rating.toFixed(1)}</small>
  </span>
);
type Props = {
  go: (s: string) => void;
  notify: (t: string, k?: "success" | "error") => void;
};
export function Auth({
  mode,
  users,
  setUsers,
  setCurrentUserId,
  go,
  notify,
}: {
  mode: "login" | "register";
  users: any[];
  setUsers?: (x: any[]) => void;
  setCurrentUserId: (x: string) => void;
} & Props) {
  const [f, setF] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    terms: false,
  });
  const [error, setError] = useState("");
  const submit = (e: any) => {
    e.preventDefault();
    setError("");
    const email = f.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode === "login") {
      const u = users.find((x) => x.email === email);
      if (!u || u.password !== f.password) {
        setError("Email or password is incorrect.");
        return;
      }
      localStorage.setItem("cartova_session", u.id);
      setCurrentUserId(u.id);
      notify(`Welcome back, ${u.name.split(" ")[0]}!`);
      go(u.role === "admin" ? "/admin" : "/account");
      return;
    }
    if (!f.name || !f.phone) {
      setError("Please fill in all required fields.");
      return;
    }
    if (f.password.length < 8 || !/\d/.test(f.password)) {
      setError("Password must be at least 8 characters and include a number.");
      return;
    }
    if (f.password !== f.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!f.terms) {
      setError("Please accept the terms to continue.");
      return;
    }
    if (users.some((x) => x.email === email)) {
      setError("An account with this email already exists.");
      return;
    }
    const u = {
      id: `u${Date.now()}`,
      name: f.name.trim(),
      email,
      phone: f.phone.trim(),
      password: f.password,
      role: "shopper",
      addresses: [],
      wishlist: [],
      reviews: {},
    };
    setUsers?.([...users, u]);
    localStorage.setItem("cartova_session", u.id);
    setCurrentUserId(u.id);
    notify("Your Cartova account is ready!");
    go("/account");
  };
  return (
    <section className="auth-page">
      <div className="auth-aside">
        <button className="logo light" onClick={() => go("/")}>
          <span>c</span> cartova
        </button>
        <div>
          <span className="eyebrow">EVERYDAY SHOPPING</span>
          <h1>
            Good things,
            <br />
            <i>coming right up.</i>
          </h1>
          <p>Thoughtful products for a life well lived.</p>
        </div>
        <small>Cartova · Everyday shopping, made simple.</small>
      </div>
      <div className="auth-content">
        <button className="back-link" onClick={() => go("/")}>
          <ChevronLeft size={16} /> Back to store
        </button>
        <div className="auth-box">
          <div className="auth-heading">
            <span className="eyebrow">
              {mode === "login" ? "WELCOME BACK" : "JOIN CARTOVA"}
            </span>
            <h2>
              {mode === "login"
                ? "Sign in to your account"
                : "Create your account"}
            </h2>
            <p>
              {mode === "login"
                ? "Pick up where you left off."
                : "Save favourites, track orders and checkout faster."}
            </p>
          </div>
          <form onSubmit={submit}>
            {mode === "register" && (
              <label>
                Full name
                <input
                  data-testid="register-name"
                  value={f.name}
                  onChange={(e) => setF({ ...f, name: e.target.value })}
                />
              </label>
            )}
            <label>
              Email address
              <input
                data-testid={
                  mode === "login" ? "login-email" : "register-email"
                }
                type="email"
                value={f.email}
                onChange={(e) => setF({ ...f, email: e.target.value })}
              />
            </label>
            {mode === "register" && (
              <label>
                Phone number
                <input
                  value={f.phone}
                  onChange={(e) => setF({ ...f, phone: e.target.value })}
                />
              </label>
            )}
            <label>
              Password
              <input
                data-testid={
                  mode === "login" ? "login-password" : "register-password"
                }
                type="password"
                value={f.password}
                onChange={(e) => setF({ ...f, password: e.target.value })}
              />
            </label>
            {mode === "register" && (
              <>
                <label>
                  Confirm password
                  <input
                    type="password"
                    value={f.confirm}
                    onChange={(e) => setF({ ...f, confirm: e.target.value })}
                  />
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={f.terms}
                    onChange={(e) => setF({ ...f, terms: e.target.checked })}
                  />{" "}
                  I agree to Cartova’s terms and policies.
                </label>
              </>
            )}
            {mode === "login" && (
              <div className="auth-row">
                <label className="check-label">
                  <input type="checkbox" /> Remember me
                </label>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => go("/forgot-password")}
                >
                  Forgot password?
                </button>
              </div>
            )}
            {error && (
              <div className="form-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}
            <Button type="submit" className="full">
              {mode === "login" ? "Sign in" : "Create account"}{" "}
              <ArrowRight size={16} />
            </Button>
          </form>
          <p className="auth-switch">
            {mode === "login" ? (
              <>
                New to Cartova?{" "}
                <button onClick={() => go("/register")}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button onClick={() => go("/login")}>Sign in</button>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
export function Forgot({ users, setUsers, go, notify }: any) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const submit = (e: any) => {
    e.preventDefault();
    const u = users.find((x: any) => x.email === email.trim().toLowerCase());
    if (step === 1) {
      if (!u) {
        setError("We could not find an account with that email.");
        return;
      }
      setStep(2);
      return;
    }
    if (pass.length < 8 || !/\d/.test(pass)) {
      setError("Password must be at least 8 characters and include a number.");
      return;
    }
    setUsers(
      users.map((x: any) => (x.id === u.id ? { ...x, password: pass } : x)),
    );
    notify("Password updated successfully");
    go("/login");
  };
  return (
    <section className="simple-page">
      <div className="simple-box">
        <div className="auth-heading">
          <span className="eyebrow">ACCOUNT RECOVERY</span>
          <h1>
            {step === 1 ? "Reset your password" : "Choose a new password"}
          </h1>
          <p>
            {step === 1
              ? "Enter your account email and we’ll help you get back in."
              : "Set a new password for your Cartova account."}
          </p>
        </div>
        <form onSubmit={submit}>
          <label>
            {step === 1 ? "Email address" : "New password"}
            <input
              type={step === 1 ? "email" : "password"}
              value={step === 1 ? email : pass}
              onChange={(e) =>
                step === 1 ? setEmail(e.target.value) : setPass(e.target.value)
              }
            />
          </label>
          {error && (
            <div className="form-error">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          <Button type="submit" className="full">
            {step === 1 ? "Continue" : "Set new password"}{" "}
            <ArrowRight size={16} />
          </Button>
        </form>
        <button className="back-link centered" onClick={() => go("/login")}>
          <ChevronLeft size={16} /> Back to sign in
        </button>
      </div>
    </section>
  );
}
export function OrderRow({ order }: any) {
  return (
    <div className="order-row">
      <span className="order-icon">
        <Package size={18} />
      </span>
      <span>
        <b>#{order.id}</b>
        <small>
          {new Date(order.date).toLocaleDateString("en-IN")} ·{" "}
          {order.items.reduce((a: any, b: any) => a + b.qty, 0)} items
        </small>
      </span>
      <em className="confirmed">{order.status}</em>
      <strong>{money(order.total)}</strong>
      <ChevronRight size={16} />
    </div>
  );
}
export function Wishlist({
  products,
  wishlist,
  toggleWish,
  addToCart,
  go,
}: any) {
  const items = wishlist
    .map((id: string) => products.find((p: any) => p.id === id))
    .filter(Boolean);
  return (
    <section className="section wishlist-page">
      <div className="breadcrumbs">
        <button onClick={() => go("/")}>Home</button>
        <ChevronRight size={14} />
        <span>Wishlist</span>
      </div>
      <div className="section-head">
        <div>
          <span className="eyebrow">SAVED FOR YOU</span>
          <h1>My wishlist</h1>
        </div>
      </div>
      {items.length ? (
        <div className="product-grid">
          {items.map((p: any) => (
            <SimpleCard
              key={p.id}
              p={p}
              go={go}
              addToCart={addToCart}
              toggleWish={toggleWish}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon">
            <Heart />
          </span>
          <h3>Nothing saved yet</h3>
          <p>Tap the heart on anything you love and it’ll show up here.</p>
          <Button onClick={() => go("/shop")}>Browse products</Button>
        </div>
      )}
    </section>
  );
}
function SimpleCard({ p, go, addToCart, toggleWish }: any) {
  return (
    <article className="product-card">
      <div className="product-image" onClick={() => go(`/product/${p.id}`)}>
        <Img src={p.image} alt={p.name} />
        <button className="wish-btn active" onClick={() => toggleWish(p.id)}>
          <Heart size={17} fill="currentColor" />
        </button>
      </div>
      <div className="product-info">
        <div className="product-brand">{p.brand}</div>
        <button className="product-name" onClick={() => go(`/product/${p.id}`)}>
          {p.name}
        </button>
        <Stars rating={p.rating} />
        <div className="price-row">
          <b>{money(p.salePrice || p.price)}</b>
          <button className="add-mini" onClick={() => addToCart(p.id)}>
            <Plus size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
export function Account({
  currentUser,
  orders,
  products,
  saveUser,
  go,
  notify,
  toggleWish,
  wishlist,
  addToCart,
}: any) {
  const [tab, setTab] = useState("overview");
  const [profile, setProfile] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
  });
  const [address, setAddress] = useState({
    recipient: currentUser?.name || "",
    phone: currentUser?.phone || "",
    street: "",
    city: "",
    state: "",
    postal: "",
    country: "IN",
  });
  if (!currentUser)
    return (
      <Auth
        mode="login"
        users={read("cartova_users", [])}
        setCurrentUserId={() => {}}
        go={go}
        notify={notify}
      />
    );
  const mine = orders.filter((o: any) => o.userId === currentUser.id);
  const save = () => {
    if (!profile.name || !/^\S+@\S+\.\S+$/.test(profile.email)) {
      notify("Please check your profile details.", "error");
      return;
    }
    saveUser({ ...currentUser, ...profile });
    notify("Profile updated");
  };
  const addAddress = () => {
    if (
      !address.recipient ||
      !address.street ||
      !address.city ||
      !address.state ||
      !address.postal
    ) {
      notify("Complete all address fields first.", "error");
      return;
    }
    saveUser({
      ...currentUser,
      addresses: [
        ...currentUser.addresses,
        {
          ...address,
          id: `a${Date.now()}`,
          isDefault: !currentUser.addresses.length,
        },
      ],
    });
    setAddress({ ...address, street: "", city: "", state: "", postal: "" });
    notify("Address saved");
  };
  return (
    <section className="section account-page">
      <div className="account-welcome">
        <div>
          <span className="eyebrow">YOUR CARTOVA</span>
          <h1>Hello, {currentUser.name.split(" ")[0]}.</h1>
        </div>
        <span className="account-avatar">
          {currentUser.name.slice(0, 2).toUpperCase()}
        </span>
      </div>
      <div className="account-layout">
        <aside className="account-nav">
          {[
            ["overview", "Overview", Home],
            ["orders", "My orders", Package],
            ["wishlist", "Wishlist", Heart],
            ["addresses", "Addresses", MapPin],
            ["profile", "Profile", UserRound],
          ].map(([id, label, I]: any) => (
            <button
              className={tab === id ? "active" : ""}
              key={id}
              onClick={() => setTab(id)}
            >
              <I size={17} /> {label}
            </button>
          ))}
          <button
            className="account-logout"
            onClick={() => {
              localStorage.removeItem("cartova_session");
              go("/");
            }}
          >
            <LogOut size={17} /> Sign out
          </button>
        </aside>
        <div className="account-main">
          {tab === "overview" && (
            <>
              <div className="account-stats">
                <div>
                  <Package />
                  <b>{mine.length}</b>
                  <small>Orders placed</small>
                </div>
                <div>
                  <Heart />
                  <b>{wishlist.length}</b>
                  <small>Saved items</small>
                </div>
                <div>
                  <MapPin />
                  <b>{currentUser.addresses.length}</b>
                  <small>Saved addresses</small>
                </div>
              </div>
              <div className="account-panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">RECENT ACTIVITY</span>
                    <h2>Your latest orders</h2>
                  </div>
                </div>
                {mine.length ? (
                  mine
                    .slice(-3)
                    .reverse()
                    .map((o: any) => <OrderRow key={o.id} order={o} />)
                ) : (
                  <div className="small-empty">
                    <Package />
                    <p>Your first order is waiting to happen.</p>
                    <Button variant="soft" onClick={() => go("/shop")}>
                      Start shopping
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
          {tab === "orders" && (
            <div className="account-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">YOUR HISTORY</span>
                  <h2>My orders</h2>
                </div>
              </div>
              {mine.length ? (
                mine
                  .slice()
                  .reverse()
                  .map((o: any) => <OrderRow key={o.id} order={o} />)
              ) : (
                <div className="small-empty">
                  <Package />
                  <p>No orders yet.</p>
                </div>
              )}
            </div>
          )}
          {tab === "wishlist" && (
            <div className="account-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">SAVED FOR LATER</span>
                  <h2>My wishlist</h2>
                </div>
              </div>
              <div className="product-grid">
                {wishlist
                  .map((id: string) => products.find((p: any) => p.id === id))
                  .filter(Boolean)
                  .map((p: any) => (
                    <SimpleCard
                      key={p.id}
                      p={p}
                      go={go}
                      addToCart={addToCart}
                      toggleWish={toggleWish}
                    />
                  ))}
              </div>
            </div>
          )}
          {tab === "addresses" && (
            <div className="account-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">DELIVERY DETAILS</span>
                  <h2>My addresses</h2>
                </div>
              </div>
              {currentUser.addresses.map((a: any) => (
                <div className="address-card" key={a.id}>
                  <MapPin size={18} />
                  <span>
                    <b>
                      {a.recipient} {a.isDefault && <em>Default</em>}
                    </b>
                    <small>
                      {a.street}, {a.city}, {a.state} {a.postal}
                    </small>
                    <small>{a.phone}</small>
                  </span>
                </div>
              ))}
              <div className="add-address">
                <h3>Add a new address</h3>
                <div className="form-grid address-fields">
                  <label>
                    Recipient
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
                    Street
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
                </div>
                <Button onClick={addAddress}>Save address</Button>
              </div>
            </div>
          )}
          {tab === "profile" && (
            <div className="account-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">ACCOUNT DETAILS</span>
                  <h2>My profile</h2>
                </div>
              </div>
              <div className="profile-fields">
                <label>
                  Full name
                  <input
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                  />
                </label>
                <label>
                  Email
                  <input
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                  />
                </label>
                <label>
                  Phone
                  <input
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                  />
                </label>
              </div>
              <Button onClick={save}>Save changes</Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Admin({
  currentUser,
  products,
  setProducts,
  orders,
  updateOrderStatus,
  users,
  go,
  notify,
}: any) {
  const [tab, setTab] = useState("dashboard");
  const [search, setSearch] = useState("");
  if (!currentUser || currentUser.role !== "admin")
    return (
      <section className="section empty-page">
        <span className="empty-icon">
          <LockKeyhole />
        </span>
        <h1>Admin access only</h1>
        <p>Sign in with an administrator account to continue.</p>
        <Button onClick={() => go("/login")}>Sign in</Button>
      </section>
    );
  const filtered = products.filter((p: any) =>
    `${p.name} ${p.sku} ${p.brand}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const status = (id: string, s: string) => {
    updateOrderStatus(id, s);
    notify("Order status updated");
  };
  return (
    <section className="section admin-page">
      <div className="admin-top">
        <div>
          <span className="eyebrow">CARTOVA CONTROL</span>
          <h1>Good morning, Admin.</h1>
        </div>
        <Button variant="ghost" onClick={() => go("/")}>
          View store <ArrowRight size={16} />
        </Button>
      </div>
      <div className="admin-layout">
        <aside className="account-nav admin-nav">
          {[
            ["dashboard", "Overview", Home],
            ["products", "Products", Package],
            ["orders", "Orders", ShoppingBag],
            ["customers", "Customers", UserRound],
          ].map(([id, label, I]: any) => (
            <button
              className={tab === id ? "active" : ""}
              key={id}
              onClick={() => setTab(id)}
            >
              <I size={17} /> {label}
            </button>
          ))}
        </aside>
        <div className="admin-main">
          {tab === "dashboard" && (
            <>
              <div className="admin-stats">
                <div>
                  <Package />
                  <b>{products.length}</b>
                  <small>Products</small>
                </div>
                <div>
                  <ShoppingBag />
                  <b>{orders.length}</b>
                  <small>Orders</small>
                </div>
                <div>
                  <UserRound />
                  <b>{users.length}</b>
                  <small>Customers</small>
                </div>
                <div>
                  <Star />
                  <b>
                    {money(
                      orders.reduce((a: number, o: any) => a + o.total, 0),
                    )}
                  </b>
                  <small>Revenue</small>
                </div>
              </div>
              <div className="account-panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">OPERATIONS</span>
                    <h2>Recent orders</h2>
                  </div>
                </div>
                {orders.length ? (
                  orders
                    .slice(-6)
                    .reverse()
                    .map((o: any) => (
                      <div className="order-row" key={o.id}>
                        <span className="order-icon">
                          <ShoppingBag size={18} />
                        </span>
                        <span>
                          <b>#{o.id}</b>
                          <small>{o.customer.name}</small>
                        </span>
                        <select
                          value={o.status}
                          onChange={(e) => status(o.id, e.target.value)}
                        >
                          <option>Confirmed</option>
                          <option>Processing</option>
                          <option>Shipped</option>
                          <option>Delivered</option>
                          <option>Cancelled</option>
                        </select>
                        <strong>{money(o.total)}</strong>
                      </div>
                    ))
                ) : (
                  <div className="small-empty">
                    <Package />
                    <p>No orders yet.</p>
                  </div>
                )}
              </div>
            </>
          )}
          {tab === "products" && (
            <div className="account-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">CATALOGUE</span>
                  <h2>Products</h2>
                </div>
                <Button
                  onClick={() =>
                    notify("Product editor ready for your next addition")
                  }
                >
                  Add product <Plus size={16} />
                </Button>
              </div>
              <div className="admin-search">
                <Search size={16} />
                <input
                  placeholder="Search products"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="admin-table">
                {filtered.map((p: any) => (
                  <div key={p.id}>
                    <Img src={p.image} alt="" />
                    <span>
                      <b>{p.name}</b>
                      <small>
                        {p.sku} · {p.brand}
                      </small>
                    </span>
                    <strong>{money(p.salePrice || p.price)}</strong>
                    <label>
                      Stock{" "}
                      <input
                        type="number"
                        value={p.stock}
                        onChange={(e) =>
                          setProducts(
                            products.map((x: any) =>
                              x.id === p.id
                                ? { ...x, stock: Number(e.target.value) }
                                : x,
                            ),
                          )
                        }
                      />
                    </label>
                    <button
                      onClick={() => {
                        if (confirm("Delete this product?")) {
                          setProducts(
                            products.filter((x: any) => x.id !== p.id),
                          );
                          notify("Product deleted");
                        }
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === "orders" && (
            <div className="account-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">FULFILMENT</span>
                  <h2>All orders</h2>
                </div>
              </div>
              {orders.map((o: any) => (
                <div className="order-row" key={o.id}>
                  <span className="order-icon">
                    <ShoppingBag size={18} />
                  </span>
                  <span>
                    <b>#{o.id}</b>
                    <small>
                      {o.customer.name} · {o.payment}
                    </small>
                  </span>
                  <select
                    value={o.status}
                    onChange={(e) => status(o.id, e.target.value)}
                  >
                    <option>Confirmed</option>
                    <option>Processing</option>
                    <option>Shipped</option>
                    <option>Delivered</option>
                    <option>Cancelled</option>
                    <option>Returned</option>
                  </select>
                  <strong>{money(o.total)}</strong>
                </div>
              ))}
            </div>
          )}
          {tab === "customers" && (
            <div className="account-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">CUSTOMER DIRECTORY</span>
                  <h2>Customers</h2>
                </div>
              </div>
              {users
                .filter((u: any) => u.role === "shopper")
                .map((u: any) => (
                  <div className="order-row" key={u.id}>
                    <span className="account-avatar small">
                      {u.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span>
                      <b>{u.name}</b>
                      <small>{u.email}</small>
                    </span>
                    <strong>
                      {orders.filter((o: any) => o.userId === u.id).length}{" "}
                      orders
                    </strong>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function InfoPage({ type, notify }: any) {
  if (type === "faq") return <FAQ />;
  if (type === "contact") return <Contact notify={notify} />;
  const data: any = {
    about: [
      "OUR STORY",
      "Everyday, considered.",
      "Cartova is a thoughtfully curated destination for the things that make everyday life feel a little more yours. We look for good design, useful details and products that earn their place.",
    ],
    shipping: [
      "DELIVERY",
      "Arrive right on time.",
      "Standard delivery takes 3–5 business days. Orders over ₹1,999 ship free. Express delivery is available at checkout for ₹199 and arrives in 1–2 business days.",
    ],
    returns: [
      "RETURNS",
      "Changed your mind? We get it.",
      "Eligible items can be returned within 14 days of delivery in unused, original condition. Start a return from your account order history.",
    ],
    privacy: [
      "PRIVACY",
      "Your trust matters.",
      "Your Cartova account, catalogue, cart, wishlist and order records are protected in Firebase. Payment details are never stored or processed by this demo checkout.",
    ],
    terms: [
      "THE BASICS",
      "Terms & conditions.",
      "By using Cartova, you agree to shop thoughtfully, provide accurate information and treat our catalogue as the useful, evolving place it is.",
    ],
  };
  const d = data[type] || data.about;
  return (
    <section className="simple-page info-page">
      <div className="simple-box">
        <span className="eyebrow">{d[0]}</span>
        <h1>{d[1]}</h1>
        <p>{d[2]}</p>
        <Button onClick={() => (location.href = "/shop")}>
          Explore the store <ArrowRight size={16} />
        </Button>
      </div>
    </section>
  );
}
function FAQ() {
  const [open, setOpen] = useState(0);
  const items = [
    [
      "How does delivery work?",
      "Standard delivery is free over ₹1,999 and usually arrives in 3–5 business days. Express delivery takes 1–2 business days.",
    ],
    [
      "Can I checkout without an account?",
      "Absolutely. Guest checkout is available for every order.",
    ],
    [
      "How do I use a coupon?",
      "Enter your coupon at cart. WELCOME10 gives 10% off, SAVE200 gives ₹200 off orders over ₹1,999, and FREESHIP waives standard delivery.",
    ],
    [
      "What is your return policy?",
      "Eligible items can be returned within 14 days of delivery in unused, original condition.",
    ],
  ];
  return (
    <section className="section faq-page">
      <span className="eyebrow">NEED TO KNOW</span>
      <h1>Frequently asked questions.</h1>
      <div className="faq-list">
        {items.map(([q, a], i) => (
          <div className={open === i ? "faq open" : "faq"} key={q}>
            <button onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{q}</span>
              {open === i ? <Minus size={18} /> : <Plus size={18} />}
            </button>
            {open === i && <p>{a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
function Contact({ notify }: any) {
  const [f, setF] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const submit = (e: any) => {
    e.preventDefault();
    if (!f.name || !/^\S+@\S+\.\S+$/.test(f.email) || !f.message) {
      notify("Please complete the required fields.", "error");
      return;
    }
    const list = read<any[]>("cartova_messages", []);
    localStorage.setItem(
      "cartova_messages",
      JSON.stringify([...list, { ...f, date: new Date().toISOString() }]),
    );
    setSent(true);
    notify("Message received — we’ll be in touch soon.");
  };
  return (
    <section className="simple-page contact-page">
      <div className="simple-box">
        <span className="eyebrow">SAY HELLO</span>
        <h1>We’re here to help.</h1>
        <p>
          Questions about an order, a product or just want to say hi? Send us a
          note.
        </p>
        {sent ? (
          <div className="success-message">
            <CheckCircle2 />
            <b>Thanks for reaching out.</b>
            <span>We’ve saved your message and will get back to you soon.</span>
          </div>
        ) : (
          <form onSubmit={submit}>
            <label>
              Name
              <input
                value={f.name}
                onChange={(e) => setF({ ...f, name: e.target.value })}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={f.email}
                onChange={(e) => setF({ ...f, email: e.target.value })}
              />
            </label>
            <label>
              Subject
              <input
                value={f.subject}
                onChange={(e) => setF({ ...f, subject: e.target.value })}
              />
            </label>
            <label>
              Message
              <textarea
                rows={5}
                value={f.message}
                onChange={(e) => setF({ ...f, message: e.target.value })}
              />
            </label>
            <Button type="submit" className="full">
              Send message <ArrowRight size={16} />
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
export function Newsletter() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const submit = (e: any) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setMessage("Please enter a valid email.");
      return;
    }
    const list = read<string[]>("cartova_newsletter", []);
    if (list.includes(email.trim().toLowerCase())) {
      setMessage("You’re already on the list.");
      return;
    }
    localStorage.setItem(
      "cartova_newsletter",
      JSON.stringify([...list, email.trim().toLowerCase()]),
    );
    setMessage("You’re on the list — welcome in.");
  };
  return (
    <section className="newsletter">
      <div>
        <span className="eyebrow">A LITTLE SOMETHING GOOD</span>
        <h2>Get the good stuff, occasionally.</h2>
        <p>
          New arrivals, considered edits and the occasional little surprise.
        </p>
      </div>
      <form onSubmit={submit}>
        <div>
          <Mail size={17} />
          <input
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button>
            Join us <ArrowRight size={16} />
          </button>
        </div>
        {message && <small>{message}</small>}
      </form>
    </section>
  );
}
export function Footer({ go, notify }: any) {
  return (
    <footer>
      <div className="footer-main">
        <div className="footer-brand">
          <button className="logo" onClick={() => go("/")}>
            <span>c</span> cartova
          </button>
          <p>
            Everyday shopping,
            <br />
            made simple.
          </p>
          <div className="socials">
            <span>ig</span>
            <span>p</span>
            <span>tw</span>
          </div>
        </div>
        <div>
          <b>Shop</b>
          <button onClick={() => go("/shop")}>All products</button>
          <button onClick={() => go("/shop")}>New arrivals</button>
          <button onClick={() => go("/shop")}>Best sellers</button>
        </div>
        <div>
          <b>Help</b>
          <button onClick={() => go("/contact")}>Contact us</button>
          <button onClick={() => go("/faq")}>FAQs</button>
          <button onClick={() => go("/shipping")}>Shipping & delivery</button>
          <button onClick={() => go("/returns")}>Returns</button>
        </div>
        <div>
          <b>About</b>
          <button onClick={() => go("/about")}>Our story</button>
          <button onClick={() => go("/privacy")}>Privacy</button>
          <button onClick={() => go("/terms")}>Terms</button>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2025 Cartova. Made for everyday.</span>
        <button onClick={() => notify("You’re all set — no problem here.")}>
          Unsubscribe from newsletter
        </button>
        <span>
          Made with care <Heart size={13} fill="currentColor" />
        </span>
      </div>
    </footer>
  );
}
export function NotFound({ go }: { go: (s: string) => void }) {
  return (
    <section className="section empty-page">
      <span className="empty-icon">
        <CircleHelp />
      </span>
      <h1>We couldn’t find that page.</h1>
      <p>Let’s get you somewhere useful.</p>
      <Button onClick={() => go("/")}>
        Back to home <ArrowRight size={16} />
      </Button>
    </section>
  );
}
