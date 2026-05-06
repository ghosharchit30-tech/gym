import axios from "axios";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

const CartCheckoutSection = ({
  title = "Shopping cart",
  onCheckoutSuccess,
}: {
  title?: string;
  onCheckoutSuccess?: () => void | Promise<void>;
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items, clearCart, removeFromCart } = useCart();
  const { notify } = useToast();

  const checkout = async () => {
    if (!user) {
      notify("Please log in to checkout", "error");
      navigate("/auth", { state: { from: "/cart" } });
      return;
    }
    if (user.role !== "user" && user.role !== "admin") {
      notify("Your account cannot place shop orders.", "error");
      return;
    }
    try {
      await api.post("/orders/checkout", {
        items: items.map((item) => ({ productId: item.product._id, quantity: item.quantity })),
      });
      clearCart();
      notify("Checkout successful");
      await onCheckoutSuccess?.();
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : "Checkout failed";
      notify(message || "Checkout failed", "error");
    }
  };

  return (
    <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">Your cart is empty.</p>
      ) : (
        items.map((item) => (
          <div key={item.product._id} className="mb-2 flex justify-between gap-3">
            <span>
              {item.product.name} × {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => {
                removeFromCart(item.product._id);
                notify("Item removed from cart");
              }}
              className="shrink-0 text-red-500"
            >
              Remove
            </button>
          </div>
        ))
      )}
      <button
        type="button"
        onClick={checkout}
        disabled={!items.length}
        className="mt-3 rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
      >
        Checkout
      </button>
    </div>
  );
};

export default CartCheckoutSection;
