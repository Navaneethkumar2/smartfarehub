import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { api } from "../api.js";
import { useAuth } from "./AuthContext.jsx";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const COMPARE_KEY = "sfh_compare_ids_v1";
const CATALOG_KEY = "sfh_catalog_v1";
const readCachedCatalog = () => { try { return JSON.parse(localStorage.getItem(CATALOG_KEY)); } catch { return null; } };

export function AppProvider({ children }) {
  const { user, openAuth } = useAuth();
  const [catalog, setCatalog] = useState(readCachedCatalog); // stale-while-revalidate: the site paints instantly on repeat visits
  const [catalogError, setCatalogError] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [compareIds, setCompareIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem(COMPARE_KEY)) || []; } catch { return []; }
  });
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null); // { content: ReactNode }
  const toastId = useRef(0);

  const reloadCatalog = useCallback(() => api.get("/catalog/home").then((d) => {
    setCatalog(d); setCatalogError("");
    try { localStorage.setItem(CATALOG_KEY, JSON.stringify(d)); } catch { /* storage full or disabled: fine */ }
  }).catch((e) => setCatalogError((prev) => (readCachedCatalog() ? "" : e.message))), []);
  useEffect(() => { reloadCatalog(); }, [reloadCatalog]);

  useEffect(() => {
    if (!user) { setWishlist([]); return; }
    api.get("/me/wishlist").then(setWishlist).catch(() => {});
  }, [user]);

  useEffect(() => localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds)), [compareIds]);

  const showToast = useCallback((message, type = "info") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const toggleWishlist = useCallback(async (pkgId) => {
    if (!user) {
      showToast("Please log in to save trips to your wishlist.", "warn");
      openAuth("login");
      return;
    }
    const saved = wishlist.includes(pkgId);
    try {
      if (saved) {
        await api.del(`/me/wishlist/${pkgId}`);
        setWishlist((w) => w.filter((x) => x !== pkgId));
        showToast("Removed from saved trips");
      } else {
        await api.post(`/me/wishlist/${pkgId}`);
        setWishlist((w) => [...w, pkgId]);
        showToast("Saved to your wishlist!", "success");
      }
    } catch (e) {
      showToast(e.message, "warn");
    }
  }, [user, wishlist, showToast, openAuth]);

  const toggleCompare = useCallback((pkgId) => {
    setCompareIds((ids) => {
      if (ids.includes(pkgId)) { showToast("Removed from package comparison"); return ids.filter((i) => i !== pkgId); }
      if (ids.length >= 3) { showToast("Compare up to 3 packages at once.", "warn"); return ids; }
      showToast("Added to comparison tray", "success");
      return [...ids, pkgId];
    });
  }, [showToast]);

  const value = {
    catalog, catalogError, reloadCatalog, packages: catalog?.packages || [], destinations: catalog?.destinations || [],
    wishlist, toggleWishlist, compareIds, toggleCompare, clearCompare: () => setCompareIds([]),
    toasts, showToast, modal, openModal: (content) => setModal(content), closeModal: () => setModal(null),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
