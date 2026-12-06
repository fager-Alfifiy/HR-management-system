import { goto } from '$app/navigation';
export function logout() {
  localStorage.removeItem('currentUser');
  goto('/login');
}
export function protectRoute(role: string) {
  const stored = localStorage.getItem('currentUser');

  if (!stored) {
    goto('/login');
    return false;
  }

  try {
    const user = JSON.parse(stored);

    if (user.role !== role) {
      goto('/login');
      return false;
    }

    return true;
  } catch {
    localStorage.removeItem('currentUser');
    goto('/login');
    return false;
  }
}