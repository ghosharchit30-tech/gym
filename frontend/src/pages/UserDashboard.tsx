import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import CartCheckoutSection from "../components/CartCheckoutSection";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import type { Order, Subscription } from "../types";

const UserDashboard = () => {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const { items } = useCart();
  const { notify } = useToast();

  const reloadOrders = () =>
    api.get("/orders/my-orders").then((res) => setOrders(res.data));

  useEffect(() => {
    api.get("/gym/subscriptions/me").then((res) => setSubscription(res.data)).catch(() => notify("Failed to load subscription", "error"));
    reloadOrders().catch(() => notify("Failed to load orders", "error"));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount
  }, []);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
        <h3 className="mb-2 text-lg font-semibold">Membership Status</h3>
        {subscription ? (
          <p>
            {subscription.plan.title} — {subscription.status} (renews on {new Date(subscription.endDate).toLocaleDateString()})
          </p>
        ) : (
          <p>No active subscription found.</p>
        )}
      </div>
      <div className="space-y-2">
        <CartCheckoutSection title="Cart & checkout" onCheckoutSuccess={reloadOrders} />
        <Link to="/cart" className="inline-block text-sm text-blue-600 dark:text-blue-400">
          Open full cart page →
        </Link>
      </div>
      <div className="rounded bg-white p-4 shadow dark:bg-slate-900 lg:col-span-2">
        <h3 className="mb-2 text-lg font-semibold">Order History</h3>
        {!orders.length && <p className="text-sm text-slate-500">No orders yet.{items.length > 0 && " Complete checkout above to see them here."}</p>}
        {orders.map((order) => (
          <div key={order._id} className="mb-2 rounded border p-3 dark:border-slate-700">
            <p className="font-medium">${order.totalAmount} — {new Date(order.createdAt).toLocaleDateString()}</p>
            <p className="text-sm">{order.items.length} item(s)</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserDashboard;
