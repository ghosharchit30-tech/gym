import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useUi } from "../context/UiContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const { mode, darkMode, toggleDarkMode, toggleMode } = useUi();
  const homePath = mode === "gym" ? "/" : "/shop";

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 shadow-sm dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-4">
        <Link to={homePath} className="text-xl font-bold text-blue-600">
          sGYM
        </Link> 
      </div>
      <div className="flex items-center gap-3">
        <Link to={homePath} className="text-sm font-medium text-slate-700 hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400">
          Home
        </Link>
        <Link to="/cart" className="text-sm">
          Cart ({items.reduce((sum, i) => sum + i.quantity, 0)})
        </Link>
        <button onClick={toggleMode} className="rounded bg-blue-600 px-3 py-2 text-sm text-white">
          {mode === "gym" ? "Switch to Shop" : "Switch to Gym"}
        </button>
        <button onClick={toggleDarkMode} className="rounded border px-3 py-2 text-sm dark:border-slate-600">
          {darkMode ? "Light" : "Dark"}
        </button>
        
        {user ? (
          <>
            <Link to={user.role === "admin" ? "/admin" : "/dashboard"} className="text-sm">Dashboard</Link>
            <button onClick={logout} className="rounded border px-3 py-2 text-sm dark:border-slate-600">Logout</button>
          </>
        ) : (
          <>
            <Link to="/auth" className="rounded border border-emerald-600 px-3 py-2 text-sm text-emerald-600 dark:border-emerald-500 dark:text-emerald-400">Login</Link>
            <Link to="/register" className="rounded bg-emerald-600 px-3 py-2 text-sm text-white">Create Account</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
