export const OWNER_EMAIL = 'chanelfx14@gmail.com';

// Presentation gate only; private operations still validate Cloud Auth and RLS.
export function isOwner(user: { email?: string | undefined } | null | undefined) {
  return user?.email?.toLowerCase() === OWNER_EMAIL;
}

export function passwordChangeError(current: string, password: string, confirmation: string) {
  if (!current) return 'Enter your current password.';
  if (password.length < 12) return 'Use at least 12 characters for your new password.';
  if (password !== confirmation) return 'Your new passwords do not match.';
  return '';
}
