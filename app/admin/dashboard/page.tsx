'use client';

import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ProjectsDashboard } from '@/components/admin/ProjectsDashboard';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <ProjectsDashboard />
    </ProtectedRoute>
  );
}
