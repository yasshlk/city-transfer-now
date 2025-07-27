import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileText, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { testStorageAccess } from '@/services/driverService';
import { supabase } from '@/lib/supabase';

export default function FileUploadTest() {
  const [testFile, setTestFile] = useState<File | null>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [storageTest, setStorageTest] = useState<{
    success: boolean;
    error?: string;
    bucketExists?: boolean;
  } | null>(null);
  const [uploadTest, setUploadTest] = useState<{
    success: boolean;
    error?: string;
    fileUrl?: string;
  } | null>(null);

  const testStorage = async () => {
    setIsLoading(true);
    try {
      const result = await testStorageAccess();
      setStorageTest(result);
    } catch (error) {
      setStorageTest({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const uploadTestFile = async () => {
    if (!testFile) {
      setUploadTest({
        success: false,
        error: 'No file selected'
      });
      return;
    }

    setIsLoading(true);
    try {
      // Create a test file name
      const fileName = `test_${Date.now()}_${testFile.name}`;
      const filePath = `test/${fileName}`;

      console.log('Uploading test file:', {
        fileName: testFile.name,
        fileSize: testFile.size,
        fileType: testFile.type,
        filePath
      });

      // Upload to Supabase storage
      const { data, error } = await supabase.storage
        .from('driver-documents')
        .upload(filePath, testFile);

      if (error) {
        console.error('Upload error:', error);
        setUploadTest({
          success: false,
          error: `Upload failed: ${error.message}`
        });
        return;
      }

      console.log('Upload successful:', data);

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('driver-documents')
        .getPublicUrl(filePath);

      const publicUrl = urlData?.publicUrl;
      console.log('Public URL:', publicUrl);

      if (publicUrl) {
        setUploadedFile(publicUrl);
        setUploadTest({
          success: true,
          fileUrl: publicUrl
        });
      } else {
        setUploadTest({
          success: false,
          error: 'Failed to get public URL'
        });
      }
    } catch (error) {
      console.error('Upload exception:', error);
      setUploadTest({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setTestFile(file);
      setUploadTest(null);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          File Upload Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Storage Access Test */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Storage Access Test</h3>
            <Button 
              onClick={testStorage} 
              disabled={isLoading}
              variant="outline"
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              Test Storage Access
            </Button>
          </div>
          
          {storageTest && (
            <Alert className={storageTest.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
              <div className="flex items-center gap-2">
                {storageTest.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <AlertDescription>
                  {storageTest.success 
                    ? '✅ Storage bucket access successful!' 
                    : `❌ Storage access failed: ${storageTest.error}`
                  }
                </AlertDescription>
              </div>
            </Alert>
          )}
        </div>

        {/* File Upload Test */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">File Upload Test</h3>
          
          <div className="space-y-2">
            <Label htmlFor="test-file">Select a test file (JPEG, PNG, or PDF, max 5MB)</Label>
            <Input
              id="test-file"
              type="file"
              accept="image/jpeg,image/png,image/jpg,application/pdf"
              onChange={handleFileChange}
              disabled={isLoading}
            />
          </div>

          {testFile && (
            <div className="text-sm text-gray-600">
              Selected: {testFile.name} ({(testFile.size / 1024 / 1024).toFixed(2)} MB)
            </div>
          )}

          <Button 
            onClick={uploadTestFile} 
            disabled={!testFile || isLoading}
            className="w-full"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Upload className="h-4 w-4 mr-2" />
            )}
            Upload Test File
          </Button>

          {uploadTest && (
            <Alert className={uploadTest.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
              <div className="flex items-center gap-2">
                {uploadTest.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <AlertDescription>
                  {uploadTest.success 
                    ? '✅ File uploaded successfully!' 
                    : `❌ Upload failed: ${uploadTest.error}`
                  }
                </AlertDescription>
              </div>
              {uploadTest.success && uploadTest.fileUrl && (
                <div className="mt-2">
                  <a 
                    href={uploadTest.fileUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    View uploaded file →
                  </a>
                </div>
              )}
            </Alert>
          )}
        </div>

        {/* Current Status */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Current Status</h3>
          <div className="text-sm space-y-1">
            <div>Storage Test: {storageTest ? (storageTest.success ? '✅ Passed' : '❌ Failed') : '⏳ Not tested'}</div>
            <div>Upload Test: {uploadTest ? (uploadTest.success ? '✅ Passed' : '❌ Failed') : '⏳ Not tested'}</div>
            {uploadedFile && (
              <div>Last Upload: <a href={uploadedFile} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View File</a></div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 