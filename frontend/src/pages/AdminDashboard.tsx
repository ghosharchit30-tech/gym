import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useToast } from "../context/ToastContext";
import type { MembershipPlan, Product } from "../types";

interface Analytics {
  users: number;
  products: number;
  totalOrders: number;
  totalSales: number;
  lowStock: { name: string; stock: number }[];
}

const emptyProductForm = { name: "", price: 0, stock: 0, category: "", image: "", description: "" };

function InventoryRow({ product, onSaved }: { product: Product; onSaved: () => Promise<void> }) {
  const [value, setValue] = useState(product.stock);
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  useEffect(() => {
    setValue(product.stock);
  }, [product.stock]);

  const save = async () => {
    if (Number.isNaN(value) || value < 0) {
      notify("Inventory must be zero or greater", "error");
      return;
    }
    setSaving(true);
    try {
      await api.put(`/products/${product._id}`, { stock: value });
      notify("Inventory updated");
      await onSaved();
    } catch {
      notify("Could not update inventory", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded border px-2 py-1 dark:border-slate-700">
      <label className="text-xs text-slate-600 dark:text-slate-400" htmlFor={`stock-${product._id}`}>
        Units in stock
      </label>
      <input
        id={`stock-${product._id}`}
        type="number"
        min={0}
        className="w-24 rounded border px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800"
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
      />
      <button
        type="button"
        disabled={saving}
        onClick={save}
        className="rounded bg-slate-700 px-2 py-1 text-xs text-white disabled:opacity-50 dark:bg-slate-600"
      >
        {saving ? "Saving…" : "Update inventory"}
      </button>
    </div>
  );
}

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [imageUploading, setImageUploading] = useState(false);
  const { notify } = useToast();

  const loadData = async () => {
    const [analyticsRes, productsRes, plansRes] = await Promise.all([
      api.get("/admin/analytics"),
      api.get("/products", { params: { page: 1, limit: 50 } }),
      api.get("/gym/plans"),
    ]);
    setAnalytics(analyticsRes.data);
    setProducts(productsRes.data.products);
    setPlans(plansRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const uploadProductImageFile = async (file: File) => {
    setImageUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await api.post<{ url: string }>("/admin/upload-product-image", fd);
      setProductForm((prev) => ({ ...prev, image: data.url }));
      notify("Image uploaded");
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : "Image upload failed";
      notify(message || "Image upload failed", "error");
    } finally {
      setImageUploading(false);
    }
  };

  const addProduct = async () => {
    if (!productForm.name || !productForm.category || productForm.price < 0 || productForm.stock < 0) {
      notify("Fill all required product fields", "error");
      return;
    }
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, productForm);
        notify("Product updated");
      } else {
        await api.post("/products", productForm);
        notify("Product created");
      }
      setEditingId(null);
      setProductForm(emptyProductForm);
      await loadData();
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : "Product operation failed";
      notify(message || "Product operation failed", "error");
    }
  };

  const editProduct = (product: Product) => {
    setEditingId(product._id);
    setProductForm({
      name: product.name,
      price: product.price,
      stock: product.stock,
      category: product.category,
      image: product.image || "",
      description: product.description || "",
    });
  };

  const removeProduct = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      notify("Product deleted");
      await loadData();
    } catch {
      notify("Failed to delete product", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center rounded border border-blue-600 px-3 py-2 text-sm text-blue-600 dark:border-blue-400 dark:text-blue-300"
        >
          ← Back to home / shop
        </Link>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <Card title="Users" value={analytics?.users ?? 0} />
        <Card title="Products" value={analytics?.products ?? 0} />
        <Card title="Orders" value={analytics?.totalOrders ?? 0} />
        <Card title="Sales" value={`$${analytics?.totalSales ?? 0}`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded bg-white p-4 shadow dark:bg-slate-900">
          <h3 className="mb-4 font-semibold">{editingId ? "Edit product" : "Create product"}</h3>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <label className="text-sm font-medium" htmlFor="product-name">
                Product name <span className="text-red-500">*</span>
              </label>
              <input
                id="product-name"
                value={productForm.name}
                className="rounded border p-2 dark:border-slate-700 dark:bg-slate-800"
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              />
            </div>
            <div className="grid gap-1">
              <label className="text-sm font-medium" htmlFor="product-category">
                Category <span className="text-red-500">*</span>
              </label>
              <input
                id="product-category"
                value={productForm.category}
                className="rounded border p-2 dark:border-slate-700 dark:bg-slate-800"
                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
              />
            </div>
            <div className="grid gap-1">
              <label className="text-sm font-medium" htmlFor="product-price">
                Price per unit (USD) <span className="text-red-500">*</span>
              </label>
              <input
                id="product-price"
                type="number"
                min={0}
                step={0.01}
                value={productForm.price}
                className="rounded border p-2 dark:border-slate-700 dark:bg-slate-800"
                onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-1">
              <label className="text-sm font-medium" htmlFor="product-stock">
                Initial inventory (units in stock) <span className="text-red-500">*</span>
              </label>
              <input
                id="product-stock"
                type="number"
                min={0}
                step={1}
                value={productForm.stock}
                className="rounded border p-2 dark:border-slate-700 dark:bg-slate-800"
                onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
              />
              <p className="text-xs text-slate-500">How many units you currently have available to sell.</p>
            </div>
            <div className="grid gap-2">
              <span className="text-sm font-medium">Product photo</span>
              <label
                htmlFor="product-image-upload"
                className="cursor-pointer rounded border-2 border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-600 hover:border-blue-400 dark:border-slate-600 dark:text-slate-300 dark:hover:border-blue-500"
              >
                {imageUploading ? "Uploading…" : "Click to upload an image (JPEG, PNG, GIF, WebP — max 5MB)"}
                <input
                  id="product-image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="sr-only"
                  disabled={imageUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadProductImageFile(file);
                    e.target.value = "";
                  }}
                />
              </label>
              {productForm.image ? (
                <div className="flex flex-wrap items-start gap-3">
                  <img
                    src={productForm.image}
                    alt="Product preview"
                    className="h-28 w-28 rounded object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                  />
                  <button
                    type="button"
                    className="text-sm text-red-600 underline dark:text-red-400"
                    onClick={() => setProductForm({ ...productForm, image: "" })}
                  >
                    Remove image
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No image yet — shoppers will see a broken image until you upload one.</p>
              )}
            </div>
            <div className="grid gap-1">
              <label className="text-sm font-medium" htmlFor="product-description">
                Description
              </label>
              <textarea
                id="product-description"
                rows={3}
                value={productForm.description}
                className="rounded border p-2 dark:border-slate-700 dark:bg-slate-800"
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              />
            </div>
            <button onClick={addProduct} className="rounded bg-blue-600 py-2 text-white">
              {editingId ? "Save product" : "Add product"}
            </button>
            {editingId && (
              <button
                onClick={() => {
                  setEditingId(null);
                  setProductForm(emptyProductForm);
                }}
                className="rounded border py-2 dark:border-slate-700"
              >
                Cancel edit
              </button>
            )}
          </div>
        </section>
        <section className="rounded bg-white p-4 shadow dark:bg-slate-900">
          <h3 className="mb-2 font-semibold">Low stock alerts</h3>
          {(analytics?.lowStock ?? []).map((item) => (
            <p key={item.name}>
              {item.name}: {item.stock}
            </p>
          ))}
        </section>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded bg-white p-4 shadow dark:bg-slate-900">
          <h3 className="mb-2 font-semibold">Current products ({products.length})</h3>
          {products.map((product) => (
            <div
              key={product._id}
              className="mb-3 space-y-2 rounded border p-3 dark:border-slate-700"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Price: ${product.price} · On hand: {product.stock} units
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => editProduct(product)}
                    className="rounded bg-amber-500 px-2 py-1 text-xs text-white"
                  >
                    Edit product
                  </button>
                  <button
                    type="button"
                    onClick={() => removeProduct(product._id)}
                    className="rounded bg-red-600 px-2 py-1 text-xs text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <InventoryRow product={product} onSaved={loadData} />
            </div>
          ))}
        </section>
        <section className="rounded bg-white p-4 shadow dark:bg-slate-900">
          <h3 className="mb-2 font-semibold">Membership plans ({plans.length})</h3>
          {plans.map((plan) => (
            <p key={plan._id}>
              {plan.title} — ${plan.price}
            </p>
          ))}
        </section>
      </div>
    </div>
  );
};

const Card = ({ title, value }: { title: string; value: string | number }) => (
  <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
    <p className="text-sm text-slate-500">{title}</p>
    <p className="text-2xl font-semibold">{value}</p>
  </div>
);

export default AdminDashboard;
