import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";

export function useFavorites() {
  const { user, syncFavorites } = useAuth();
  const [busy, setBusy] = useState(null);

  const isFav = (id) =>
    (user?.favorites || []).some((f) => (f?._id || f) === id);

  const toggle = async (id) => {
    setBusy(id);
    try {
      const wasFav = isFav(id);
      if (wasFav) {
        await api.delete(`/favorites/${id}`);
        syncFavorites((user.favorites || []).filter((f) => (f?._id || f) !== id));
      } else {
        await api.post(`/favorites/${id}`);
        syncFavorites([...(user.favorites || []), id]);
      }
      return !wasFav;
    } finally { setBusy(null); }
  };

  return { isFav, toggle, busy };
}
