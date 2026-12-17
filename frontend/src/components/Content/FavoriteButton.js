import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { get, post, del, errorMessage } from '../../services/api';

export default function FavoriteButton({ itemType, itemId }) {
  const { user } = useAuth();
  const [fav, setFav] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || !itemId) { setFav(false); return; }
    get('/favorites').then(({ data }) => setFav(data.some((f) => f.itemType === itemType && String(f.item?._id) === String(itemId)))).catch(() => {});
  }, [user, itemType, itemId]);

  const toggle = async () => {
    if (!user) { toast('Log in to save favorites'); return; }
    setBusy(true);
    try {
      if (fav) await del(`/favorites/${itemType}/${itemId}`); else await post('/favorites', { itemType, item: itemId });
      setFav(!fav);
      toast.success(fav ? 'Removed from favorites' : 'Saved to favorites');
    } catch (e) { toast.error(errorMessage(e)); }
    setBusy(false);
  };

  return (
    <button onClick={toggle} disabled={busy} aria-pressed={fav} aria-label={fav ? 'Remove from favorites' : 'Add to favorites'} className="btn btn-ghost gap-2">
      {fav ? <FaHeart className="text-pink-400" /> : <FaRegHeart />} {fav ? 'Saved' : 'Save'}
    </button>
  );
}
