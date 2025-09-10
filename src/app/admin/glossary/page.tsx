import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { GlossaryManager } from '@/components/glossary';

export default async function GlossaryAdminPage() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect('/auth/signin');
  }

  // In a real app, you'd check for admin role here
  // For now, we'll allow any authenticated user to manage glossary
  
  return (
    <div className="min-h-screen bg-gray-50">
      <GlossaryManager />
    </div>
  );
}