import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, ChevronDown, Heart, Package, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useGetCart } from "@workspace/api-client-react";
import { useState } from "react";

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [, setLocation] = useLocation();

  const { data: cartData } = useGetCart({
    query: {
      enabled: isAuthenticated,
      retry: false
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/products?search=${encodeURIComponent(search)}`);
    }
  };

  return (
    <header className="bg-primary text-primary-foreground sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-[60px] px-4 sm:px-6">
        
        {/* Logo */}
        <Link href="/" className="flex flex-col justify-center items-start shrink-0 mr-6 group">
          <span className="font-display font-bold text-2xl tracking-tight italic">
            FlipStore
          </span>
          <span className="text-[10px] text-white/90 hover:underline flex items-center group-hover:text-yellow-300 transition-colors">
            Explore <span className="text-yellow-400 font-bold ml-1">Plus</span>
            <span className="text-yellow-400 ml-0.5 mt-0.5">✦</span>
          </span>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-2xl hidden md:block px-4">
          <form onSubmit={handleSearch} className="relative w-full">
            <input
              type="text"
              placeholder="Search for products, brands and more"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-4 pr-10 rounded-sm text-foreground bg-white outline-none shadow-sm focus:shadow-md transition-shadow"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary">
              <Search className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* Navigation Actions */}
        <nav className="flex items-center space-x-6 ml-auto">
          {isAuthenticated && user ? (
            <div className="relative group cursor-pointer h-[60px] flex items-center">
              <div className="flex items-center space-x-1 font-medium hover:text-white/90">
                <span className="max-w-[100px] truncate">{user.name}</span>
                <ChevronDown className="w-4 h-4 group-hover:rotate-180 transition-transform duration-200" />
              </div>
              
              {/* Dropdown menu */}
              <div className="absolute top-[60px] right-0 w-64 bg-white text-foreground rounded-sm shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top transform scale-y-95 group-hover:scale-y-100 z-50">
                <div className="absolute -top-2 right-4 w-4 h-4 bg-white rotate-45 border-l border-t border-gray-100"></div>
                <div className="p-2 border-b border-gray-100 font-medium text-sm">
                  Welcome, {user.name}
                </div>
                <ul className="py-2 flex flex-col text-sm">
                  <li>
                    <Link href="/orders" className="flex items-center px-4 py-3 hover:bg-gray-50 hover:text-primary transition-colors">
                      <Package className="w-4 h-4 mr-3 text-muted-foreground" /> Orders
                    </Link>
                  </li>
                  <li>
                    <Link href="/wishlist" className="flex items-center px-4 py-3 hover:bg-gray-50 hover:text-primary transition-colors">
                      <Heart className="w-4 h-4 mr-3 text-muted-foreground" /> Wishlist
                    </Link>
                  </li>
                  <li>
                    <button onClick={logout} className="w-full flex items-center px-4 py-3 hover:bg-gray-50 hover:text-primary transition-colors text-left">
                      <LogOut className="w-4 h-4 mr-3 text-muted-foreground" /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <Link href="/auth" className="bg-white text-primary px-8 py-1.5 font-medium rounded-sm shadow-sm hover:shadow-md transition-shadow">
              Login
            </Link>
          )}

          <Link href="/cart" className="flex items-center space-x-2 font-medium hover:text-white/90 transition-colors">
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartData && cartData.itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center border-2 border-primary">
                  {cartData.itemCount}
                </span>
              )}
            </div>
            <span className="hidden sm:block">Cart</span>
          </Link>
        </nav>
      </div>

      {/* Mobile Search - Visible only on small screens */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearch} className="relative w-full">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-4 pr-10 rounded-sm text-foreground bg-white outline-none shadow-sm"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary">
            <Search className="w-5 h-5" />
          </button>
        </form>
      </div>
    </header>
  );
}
