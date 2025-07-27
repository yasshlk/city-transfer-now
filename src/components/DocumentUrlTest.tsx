import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getFileUrlWithFallback } from '@/services/driverService';
import { useToast } from '@/hooks/use-toast';
import { ExternalLink, TestTube } from 'lucide-react';

const DocumentUrlTest: React.FC = () => {
  const [filePath, setFilePath] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const testUrlGeneration = async () => {
    if (!filePath.trim()) {
      toast({
        title: "Error",
        description: "Please enter a file path",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const url = await getFileUrlWithFallback(filePath);
      if (url) {
        setGeneratedUrl(url);
        toast({
          title: "Success",
          description: "URL generated successfully",
        });
      } else {
        setGeneratedUrl('');
        toast({
          title: "Error",
          description: "Failed to generate URL",
          variant: "destructive",
        });
      }
    } catch (error) {
      setGeneratedUrl('');
      toast({
        title: "Error",
        description: `Error generating URL: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const openUrl = () => {
    if (generatedUrl) {
      window.open(generatedUrl, '_blank');
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="h-5 w-5" />
          Document URL Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="filePath">File Path</Label>
          <Input
            id="filePath"
            placeholder="e.g., licenses/1234567890_document.pdf"
            value={filePath}
            onChange={(e) => setFilePath(e.target.value)}
          />
        </div>

        <Button 
          onClick={testUrlGeneration} 
          disabled={loading || !filePath.trim()}
          className="w-full"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          ) : (
            <TestTube className="h-4 w-4 mr-2" />
          )}
          Test URL Generation
        </Button>

        {generatedUrl && (
          <div className="space-y-2">
            <Label>Generated URL</Label>
            <div className="p-3 bg-gray-50 rounded-md border text-sm break-all">
              {generatedUrl}
            </div>
            <Button 
              onClick={openUrl} 
              variant="outline" 
              className="w-full"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open URL
            </Button>
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>Test file paths:</strong></p>
          <p>• licenses/1234567890_license.pdf</p>
          <p>• identifications/1234567890_id.jpg</p>
          <p>• test/1234567890_test.pdf</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default DocumentUrlTest; 