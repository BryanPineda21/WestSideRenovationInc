'use client';

import { ProtectedRoute } from '@/components/ProtectedRoute';
import { LeadsInbox } from '@/components/admin/LeadsInbox';

export default function LeadsPage() {
  return (
    <ProtectedRoute>
      <LeadsInbox />
    </ProtectedRoute>
  );
}
