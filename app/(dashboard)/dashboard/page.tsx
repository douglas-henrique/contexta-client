'use client';

import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { documentsAPI } from '@/lib/api';
import { Document } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardPage() {
  const { data: session } = useSession();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.accessToken) {
      loadDocuments();
    }
  }, [session]);

  const loadDocuments = async () => {
    if (!session?.accessToken) return;

    try {
      const response = await documentsAPI.list(session.accessToken);
      if (response.ok) {
        const data = await response.json();
        // Ensure data is always an array
        setDocuments(Array.isArray(data) ? data : []);
      } else {
        // If response is not ok, set empty array
        setDocuments([]);
      }
    } catch (error) {
      console.error('Failed to load documents:', error);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Ensure documents is always an array before filtering
  const documentsArray = Array.isArray(documents) ? documents : [];
  const completedDocs = documentsArray.filter((d) => d.status === 'completed').length;
  const processingDocs = documentsArray.filter((d) => d.status === 'processing').length;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {session?.user?.first_name || session?.user?.username}!
        </h1>
        <p className="mt-2 text-gray-600">
          Here's an overview of your documents and recent activity.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Documents</CardDescription>
            <CardTitle className="text-3xl">{documentsArray.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">All uploaded documents</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Ready to Query</CardDescription>
            <CardTitle className="text-3xl">{completedDocs}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">Successfully processed documents</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Processing</CardDescription>
            <CardTitle className="text-3xl">{processingDocs}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">Documents being indexed</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with your documents</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/documents">Upload Document</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/chat">Ask a Question</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/documents">View All Documents</Link>
          </Button>
        </CardContent>
      </Card>

      {/* Recent Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Documents</CardTitle>
          <CardDescription>Your latest uploaded documents</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-600">Loading documents...</p>
            </div>
          ) : documentsArray.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No documents yet</p>
              <Button asChild className="mt-4">
                <Link href="/documents">Upload Your First Document</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {documentsArray.slice(0, 5).map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{doc.title}</h3>
                    <p className="text-sm text-gray-500">
                      Uploaded {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  <Badge className={getStatusColor(doc.status)}>{doc.status}</Badge>
                </div>
              ))}
              {documentsArray.length > 5 && (
                <Button asChild variant="outline" className="w-full">
                  <Link href="/documents">View All Documents</Link>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
