import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import CartCheckoutSection from "../components/CartCheckoutSection";

const CartPage = () => {
  const { items } = useCart();
  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Cart</h2>
        <Link to="/shop" className="text-sm text-blue-600 dark:text-blue-400">
          Continue shopping →
        </Link>
      </div>
      {items.length > 0 && (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Subtotal (before checkout):{" "}
          <span className="font-semibold">${total.toFixed(2)}</span>
        </p>
      )}
      <CartCheckoutSection />
    </div>
  );
};

export default CartPage;
