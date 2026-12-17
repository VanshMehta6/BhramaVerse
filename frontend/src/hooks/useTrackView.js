import { useEffect } from 'react';
import { post } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Records that the logged-in user opened an item (feeds "recently explored" and learning progress).
export default function useTrackView(itemType, itemId) {
  const { user } = useAuth();
  useEffect(() => {
    if (user && itemId) post('/progress/view', { itemType, item: itemId }).catch(() => {});
  }, [user, itemType, itemId]);
}
