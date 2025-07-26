import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Database } from 'lucide-react';
import { logger } from '@/lib/logger';

export default function DatabaseStatus() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [locationCount, setLocationCount] = useState<number>(0);
  const [pricingCount, setPricingCount] = useState<number>(0);

  useEffect(() => {
    const checkConnection = async () => {
      if (!isSupabaseConfigured()) {
        setStatus('error');
        return;
      }

      try {
        // Test locations table
        const { count: locCount, error: locError } = await supabase
          .from('locations')
          .select('*', { count: 'exact', head: true });

        // Test pricing table  
        const { count: priceCount, error: priceError } = await supabase
          .from('pricing')
          .select('*', { count: 'exact', head: true });

        if (locError || priceError) {
          logger.error('Database connection test failed:', { locError, priceError });
          setStatus('error');
        } else {
          setLocationCount(locCount || 0);
          setPricingCount(priceCount || 0);
          setStatus('connected');
        }
      } catch (error) {
        logger.error('Database connection test failed:', error);
        setStatus('error');
      }
    };

    checkConnection();
  }, []);

  if (status === 'checking') {
    return (
      <Alert className="mb-4">
        <Database className="h-4 w-4" />
        <AlertDescription>
          Connecting to database...
        </AlertDescription>
      </Alert>
    );
  }

  if (status === 'error') {
    return (
      <Alert variant="destructive" className="mb-4">
        <XCircle className="h-4 w-4" />
        <AlertDescription>
          ❌ Database connection failed. Using offline mode.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert className="mb-4 border-green-200 bg-green-50">
      <CheckCircle className="h-4 w-4 text-green-600" />
      <AlertDescription className="text-green-800">
        ✅ Connected to database: {locationCount} locations, {pricingCount} routes
      </AlertDescription>
    </Alert>
  );
} 