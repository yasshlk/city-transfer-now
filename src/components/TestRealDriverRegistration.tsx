import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DriverRegistrationData } from '@/services/driverService';
import { 
  registerDriver, 
  getDriverById, 
  getDriverVehicle, 
  updateDriverStatus,
  getActiveDrivers,
  getDriverWithDocuments,
  testStorageAccess
} from '@/services/driverService';
import { logger } from '@/lib/logger';

export default function TestRealDriverRegistration() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string>('');

  const createMockFile = (name: string, type: string): File => {
    const content = `Mock ${name} content - ${new Date().toISOString()}`;
    const blob = new Blob([content], { type });
    return new File([blob], name, { type });
  };

  const testRealDriverRegistration = async () => {
    setIsLoading(true);
    setResult('');

    try {
      // Create mock files
      const mockLicenseFile = createMockFile('real-test-license.pdf', 'application/pdf');
      const mockIdFile = createMockFile('real-test-id.jpg', 'image/jpeg');

      // Sample driver registration data
      const testDriverData: DriverRegistrationData = {
        fullName: 'Real Test Driver',
        whatsapp: '+90 555 123 4567',
        email: 'real.test.driver@example.com',
        licenseNumber: `TC-TAXI-REAL-${Date.now()}`,
        experience: '3-5',
        vehicleBrand: 'Mercedes E-Class',
        licensePlate: `TC-REAL-${Date.now()}`,
        seats: '4',
        hasAC: true,
        zones: {
          nicosia: true,
          kyrenia: true,
          famagusta: false,
          ercanAirport: true,
          other: false,
          otherText: ''
        },
        schedule: '06:00 - 22:00',
        availableDays: {
          monday: true,
          tuesday: true,
          wednesday: true,
          thursday: true,
          friday: true,
          saturday: true,
          sunday: false
        },
        licenseFile: mockLicenseFile,
        idFile: mockIdFile,
        acceptTerms: true
      };

      // Test real driver registration
      logger.info('🧪 Testing REAL driver registration with Supabase...');
      const registrationResult = await registerDriver(testDriverData);
      
      if (registrationResult.success) {
        setResult(`✅ REAL Driver registration successful!\nDriver ID: ${registrationResult.driverId}\nVehicle ID: ${registrationResult.vehicleId}\n\nData stored in Supabase database!`);
        
        // Test driver retrieval (simulate admin checking the driver)
        setTimeout(async () => {
          try {
            if (registrationResult.driverId) {
              const driver = await getDriverById(registrationResult.driverId);
              const vehicle = await getDriverVehicle(registrationResult.driverId);
              
                             if (driver) {
                 setResult(prev => prev + `\n\n✅ Driver retrieved from Supabase!\nName: ${driver.full_name}\nLicense: ${driver.license_number}\nStatus: ${driver.is_active ? 'Active' : 'Inactive'}`);
               }
              
              if (vehicle) {
                setResult(prev => prev + `\n\n✅ Vehicle retrieved from Supabase!\nBrand: ${vehicle.brand_model}\nPlate: ${vehicle.license_plate}\nSeats: ${vehicle.seat_count}`);
              }
            }
          } catch (error) {
            setResult(prev => prev + `\n\n❌ Error retrieving driver data: ${error}`);
          }
        }, 2000);
        
      } else {
        setResult(`❌ REAL Driver registration failed: ${registrationResult.error}`);
      }
    } catch (error) {
      setResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testGetActiveDrivers = async () => {
    setIsLoading(true);
    setResult('');

    try {
      logger.info('🧪 Testing get active drivers from Supabase...');
      const activeDrivers = await getActiveDrivers();
      
      if (activeDrivers.length > 0) {
        setResult(`✅ Found ${activeDrivers.length} active drivers in Supabase:\n\n${activeDrivers.map(driver => 
          `• ${driver.full_name} (ID: ${driver.id}) - ${driver.license_number}`
        ).join('\n')}`);
      } else {
        setResult('ℹ️ No active drivers found in Supabase database.');
      }
    } catch (error) {
      setResult(`❌ Error fetching active drivers: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testGetDriverWithDocuments = async () => {
    setIsLoading(true);
    setResult('');

    try {
      // First get a driver ID to test with
      const activeDrivers = await getActiveDrivers();
      
      if (activeDrivers.length === 0) {
        setResult('ℹ️ No drivers found. Please create a driver first using the registration test.');
        return;
      }

      const testDriverId = activeDrivers[0].id;
      logger.info('🧪 Testing get driver with documents from Supabase...');
      
      const result = await getDriverWithDocuments(testDriverId);
      
      if (result.driver) {
        let resultText = `✅ Driver with documents retrieved from Supabase!\n\nDriver: ${result.driver.full_name} (ID: ${result.driver.id})\nLicense: ${result.driver.license_number}\nStatus: ${result.driver.is_active ? 'Active' : 'Inactive'}`;
        
        if (result.vehicle) {
          resultText += `\n\nVehicle: ${result.vehicle.brand_model} - ${result.vehicle.license_plate}`;
        }
        
        if (result.documents.length > 0) {
          resultText += `\n\nDocuments (${result.documents.length}):\n${result.documents.map(doc => 
            `• ${doc.document_type}: ${doc.file_name} (${doc.is_verified ? 'Verified' : 'Not verified'})`
          ).join('\n')}`;
        } else {
          resultText += '\n\nNo documents found for this driver.';
        }
        
        setResult(resultText);
      } else {
        setResult('❌ Failed to retrieve driver with documents.');
      }
    } catch (error) {
      setResult(`❌ Error fetching driver with documents: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testDatabaseConnection = async () => {
    setIsLoading(true);
    setResult('');

    try {
      logger.info('🧪 Testing Supabase database connection...');
      
      // Try to get active drivers as a connection test
      const activeDrivers = await getActiveDrivers();
      
      setResult(`✅ Supabase connection successful!\n\nDatabase is accessible and responding.\nFound ${activeDrivers.length} active drivers in the database.`);
      
    } catch (error) {
      setResult(`❌ Supabase connection failed: ${error instanceof Error ? error.message : 'Unknown error'}\n\nPlease check:\n1. Environment variables are set correctly\n2. Supabase project is running\n3. Database is accessible`);
    } finally {
      setIsLoading(false);
    }
  };

  const testStorageBucket = async () => {
    setIsLoading(true);
    setResult('');

    try {
      logger.info('🧪 Testing Supabase storage bucket access...');
      
      const result = await testStorageAccess();
      
      if (result.success) {
        setResult('✅ Storage bucket access successful! File uploads should work.');
      } else {
        setResult(`❌ Storage bucket access failed: ${result.error}\n\nThis means the storage bucket is not set up. Please run the setup script in your Supabase SQL editor.`);
      }
    } catch (error) {
      setResult(`❌ Storage test error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      logger.error('Storage test error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>🧪 Test REAL Supabase Driver Registration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertDescription>
            This will test the REAL driver registration system with actual Supabase database storage. 
            Make sure your Supabase environment is properly configured.
          </AlertDescription>
        </Alert>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Button 
            onClick={testDatabaseConnection}
            disabled={isLoading}
            className="w-full"
            variant="outline"
          >
            {isLoading ? 'Testing...' : '🔗 Test Connection'}
          </Button>
          
          <Button 
            onClick={testStorageBucket}
            disabled={isLoading}
            className="w-full"
            variant="outline"
          >
            {isLoading ? 'Testing...' : '📁 Test Storage'}
          </Button>
          
          <Button 
            onClick={testRealDriverRegistration}
            disabled={isLoading}
            className="w-full"
            variant="default"
          >
            {isLoading ? 'Testing...' : '🚖 Test Real Registration'}
          </Button>
          
          <Button 
            onClick={testGetActiveDrivers}
            disabled={isLoading}
            className="w-full"
            variant="secondary"
          >
            {isLoading ? 'Loading...' : '📋 Get Active Drivers'}
          </Button>
          
          <Button 
            onClick={testGetDriverWithDocuments}
            disabled={isLoading}
            className="w-full"
            variant="ghost"
          >
            {isLoading ? 'Loading...' : '📄 Get Driver Docs'}
          </Button>
        </div>
        
        {result && (
          <div className="bg-gray-100 p-4 rounded text-sm whitespace-pre-line font-mono">
            {result}
          </div>
        )}
        
        <div className="text-xs text-muted-foreground mt-4">
          <p><strong>Note:</strong> This creates REAL records in your Supabase database and uploads files to Supabase storage.</p>
          <p><strong>Requirements:</strong> Make sure your Supabase environment variables are set correctly.</p>
          <p><strong>Storage:</strong> Files will be uploaded to the 'driver-documents' bucket in Supabase storage.</p>
        </div>
      </CardContent>
    </Card>
  );
} 