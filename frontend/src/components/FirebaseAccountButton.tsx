import { LogIn, LogOut } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { useState } from 'react';
import { firebaseAuth } from '../services/firebase/firebase';
import { useFirebaseAuth } from '../services/firebase/useFirebaseAuth';

export function FirebaseAccountButton() {
  const { user, loading, configured, error: authError } = useFirebaseAuth();
  const [actionError, setActionError] = useState<string | null>(null);

  async function toggleAccount() {
    if (!firebaseAuth) return;
    setActionError(null);
    try {
      if (user) await signOut(firebaseAuth);
      else await signInWithPopup(firebaseAuth, new GoogleAuthProvider());
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Firebase authentication failed.');
    }
  }

  return (
    <div className="topbar-actions">
      {(actionError || authError) && <span className="auth-error" role="alert">{actionError ?? authError}</span>}
      <button className="button button-quiet" onClick={() => void toggleAccount()} disabled={!configured || loading} title={!configured ? 'Firebase is not configured' : undefined}>
        {user ? <LogOut size={15} /> : <LogIn size={15} />}
        {loading ? 'Connecting…' : user ? 'Sign out' : configured ? 'Sign in' : 'Firebase off'}
      </button>
    </div>
  );
}
