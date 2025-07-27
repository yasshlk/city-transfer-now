import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Loader2, Database, FileText, Settings } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function StorageDiagnostic() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<{
    supabaseConnected: boolean;
    projectUrl: string;
    buckets: Array<{name: string; public: boolean; file_size_limit?: number}>;
    error?: string;
  } | null>(null);

  const runDiagnostic = async () => {
    setIsLoading(true);
    try {
      // Test 1: Check if Supabase is connected
      const projectUrl = process.env.VITE_SUPABASE_URL || 'Unknown';
      
      // Test 2: List all buckets
      const { data: buckets, error } = await supabase.storage.listBuckets();
      
      if (error) {
        setResults({
          supabaseConnected: true,
          projectUrl,
          buckets: [],
          error: error.message
        });
      } else {
        setResults({
          supabaseConnected: true,
          projectUrl,
          buckets: buckets || []
        });
      }
    } catch (error) {
      setResults({
        supabaseConnected: false,
        projectUrl: 'Unknown',
        buckets: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Storage Diagnostic Tool
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Storage Configuration</h3>
            <Button 
              onClick={runDiagnostic} 
              disabled={isLoading}
              variant="outline"
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              Run Diagnostic
            </Button>
          </div>
          
          {results && (
            <div className="space-y-4">
              {/* Supabase Connection */}
              <Alert className={results.supabaseConnected ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                <div className="flex items-center gap-2">
                  {results.supabaseConnected ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <AlertDescription>
                    <strong>Supabase Connection:</strong> {results.supabaseConnected ? '✅ Connected' : '❌ Failed'}
                  </AlertDescription>
                </div>
                {results.projectUrl && (
                  <div className="mt-2 text-sm">
                    <strong>Project URL:</strong> {results.projectUrl}
                  </div>
                )}
              </Alert>

              {/* Buckets List */}
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Available Storage Buckets ({results.buckets.length})
                </h4>
                {results.buckets.length > 0 ? (
                  <div className="space-y-2">
                    {results.buckets.map((bucket, index) => (
                      <div key={index} className="p-3 border rounded-lg bg-gray-50">
                        <div className="font-medium">{bucket.name}</div>
                        <div className="text-sm text-gray-600">
                          Public: {bucket.public ? 'Yes' : 'No'} | 
                          Size Limit: {bucket.file_size_limit ? `${bucket.file_size_limit / 1024 / 1024}MB` : 'Unlimited'}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Alert className="border-yellow-200 bg-yellow-50">
                    <AlertDescription>
                      No storage buckets found. You need to create the `driver-documents` bucket.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Error Display */}
              {results.error && (
                <Alert className="border-red-200 bg-red-50">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription>
                    <strong>Error:</strong> {results.error}
                  </AlertDescription>
                </Alert>
              )}

              {/* Instructions */}
              {results.buckets.length === 0 && (
                <Alert className="border-blue-200 bg-blue-50">
                  <Settings className="h-4 w-4 text-blue-600" />
                  <AlertDescription>
                    <strong>Next Steps:</strong>
                    <ol className="mt-2 list-decimal list-inside space-y-1 text-sm">
                      <li>Go to your Supabase Dashboard</li>
                      <li>Click "Storage" in the left sidebar</li>
                      <li>Click "New bucket"</li>
                      <li>Name it: <code>driver-documents</code></li>
                      <li>Set file size limit to 5242880 (5MB)</li>
                      <li>Allow MIME types: image/jpeg, image/png, image/jpg, application/pdf</li>
                      <li>Keep it private (uncheck "Public bucket")</li>
                    </ol>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 