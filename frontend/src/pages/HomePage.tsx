import { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useUi } from "../context/UiContext";
import type { MembershipPlan, Product } from "../types";
import gymHeroImage from "../assets/gym-hero.png";
import gymHeroVideo from "../assets/gym-hero.mp4";

interface ProductResponse {
  products: Product[];
  pagination: { page: number; totalPages: number };
}

const HomePage = () => {
  const { mode } = useUi();
  const { addToCart } = useCart();
  const { notify } = useToast();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    api.get("/gym/plans").then((res) => setPlans(res.data)).catch(() => notify("Failed to load plans", "error"));
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      setLoadingProducts(true);
      try {
        const { data } = await api.get<ProductResponse>("/products", {
          params: { category: category || undefined, q: query || undefined, page, limit: 6 },
        });
        setProducts(data.products);
        setTotalPages(data.pagination.totalPages || 1);
      } catch {
        notify("Failed to load products", "error");
      } finally {
        setLoadingProducts(false);
      }
    };

    if (mode === "shop") loadProducts();
  }, [mode, query, category, page]);

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);

  if (mode === "gym") {
    return (
      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-2xl bg-slate-900 shadow-xl">
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          >
            <source src={gymHeroVideo} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-blue-900/60" />
          <div className="relative z-10 grid gap-6 p-5 md:grid-cols-[1.1fr_0.9fr] md:items-center md:p-8">
            <div className="space-y-4 text-white">
              <p className="inline-flex rounded-full border border-white/40 px-3 py-1 text-xs uppercase tracking-wider text-blue-200">
                Elite Fitness Experience
              </p>
              <h1 className="text-2xl font-bold leading-tight sm:text-3xl md:text-4xl">
                Train harder, recover smarter, and transform your routine.
              </h1>
              <p className="max-w-xl text-sm text-slate-200 sm:text-base">
                Join a high-performance gym with expert coaching, modern equipment, and flexible plans designed for every fitness level.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#membership-plans"
                  className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                >
                  View Membership Plans
                </a>
                <a
                  href="#why-choose-us"
                  className="rounded border border-white/60 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Why Choose Us
                </a>
              </div>
            </div>
            <div className="mx-auto w-full max-w-sm">
              <img
                src={gymHeroImage}
                alt="Athlete training in gym"
                className="h-64 w-full rounded-2xl object-cover ring-1 ring-white/30 sm:h-72 md:h-80"
              />
            </div>
          </div>
        </section>

        <section id="why-choose-us" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Certified Coaches", value: "12+" },
            { title: "Premium Machines", value: "80+" },
            { title: "Open Hours", value: "5AM - 11PM" },
            { title: "Active Members", value: "1.5K+" },
          ].map((item) => (
            <div key={item.title} className="rounded-xl bg-white p-4 shadow dark:bg-slate-900">
              <p className="text-xs uppercase tracking-wide text-slate-500">{item.title}</p>
              <p className="mt-1 text-xl font-bold text-blue-600 dark:text-blue-400">{item.value}</p>
            </div>
          ))}
        </section>

        <section id="membership-plans" className="space-y-3">
          <h2 className="text-xl font-semibold">Membership Plans</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan._id}
                className="group rounded-xl bg-white p-5 shadow transition hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900"
              >
                <h3 className="text-lg font-semibold">{plan.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">${plan.price}</span>{" "}
                  / {plan.durationMonths} month(s)
                </p>
                <ul className="mt-4 space-y-1 text-sm">
                  {plan.facilities.map((facility) => (
                    <li key={facility} className="text-slate-700 dark:text-slate-300">
                      - {facility}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input placeholder="Search product" className="rounded border p-2 dark:border-slate-700 dark:bg-slate-800" onChange={(e) => setQuery(e.target.value)} />
        <select className="rounded border p-2 dark:border-slate-700 dark:bg-slate-800" onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((cat) => <option key={cat}>{cat}</option>)}
        </select>
      </div>
      {loadingProducts && <p className="text-sm text-slate-500">Loading products...</p>}
      <div className="grid gap-4 md:grid-cols-3">
        {products.map((product) => (
          <div key={product._id} className="rounded bg-white p-4 shadow dark:bg-slate-900">
            <img src={product.image} alt={product.name} className="mb-3 h-40 w-full rounded object-cover" />
            <h3 className="font-semibold">{product.name}</h3>
            <p className="text-sm">{product.description}</p>
            <p className="mt-2 font-bold">${product.price}</p>
            <button onClick={() => { addToCart(product); notify("Added to cart"); }} className="mt-2 rounded bg-emerald-600 px-3 py-2 text-sm text-white">Add to cart</button>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="rounded border px-3 py-1 disabled:opacity-50 dark:border-slate-700">Prev</button>
        <span className="text-sm">Page {page} / {totalPages}</span>
        <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="rounded border px-3 py-1 disabled:opacity-50 dark:border-slate-700">Next</button>
      </div>
    </div>
  );
};

export default HomePage;
