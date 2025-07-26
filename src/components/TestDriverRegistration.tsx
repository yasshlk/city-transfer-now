import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DriverRegistrationData } from '@/services/driverService';
import { 
  mockRegisterDriver, 
  mockGetDriverById, 
  mockGetDriverVehicle, 
  mockUpdateDriverStatus,
  mockGetStorageStats,
  mockClearAllData
} from '@/services/mockDriverService';
import { logger } from '@/lib/logger';

export default function TestDriverRegistration() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string>('');

  const createMockFile = (name: string, type: string): File => {
    const content = `Mock ${name} content - ${new Date().toISOString()}`;
    const blob = new Blob([content], { type });
    return new File([blob], name, { type });
  };

  const testDriverRegistration = async () => {
    setIsLoading(true);
    setResult('');

    try {
      // Create mock files
      const mockLicenseFile = createMockFile('test-license.pdf', 'application/pdf');
      const mockIdFile = createMockFile('test-id.jpg', 'image/jpeg');

      // Sample driver registration data
      const testDriverData: DriverRegistrationData = {
        fullName: 'Test Driver',
        whatsapp: '+90 555 123 4567',
        email: 'test.driver@example.com',
        licenseNumber: 'TC-TAXI-TEST-001',
        experience: '3-5',
        vehicleBrand: 'Mercedes E-Class',
        licensePlate: 'TC-TEST-123',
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

      // Test driver registration
      logger.info('🧪 Testing driver registration...');
      const registrationResult = await mockRegisterDriver(testDriverData);
      
      if (registrationResult.success) {
        setResult(`✅ Driver registration successful!\nDriver ID: ${registrationResult.driverId}\nVehicle ID: ${registrationResult.vehicleId}`);
        
                 // Test driver retrieval (simulate admin checking the driver)
         setTimeout(async () => {
           try {
             if (registrationResult.driverId) {
               const driver = await mockGetDriverById(registrationResult.driverId);
               const vehicle = await mockGetDriverVehicle(registrationResult.driverId);
              
              if (driver) {
                setResult(prev => prev + `\n\n✅ Driver retrieved successfully!\nName: ${driver.full_name}\nLicense: ${driver.license_number}\nStatus: ${driver.is_active ? 'Active' : 'Inactive'}`);
              }
              
              if (vehicle) {
                setResult(prev => prev + `\n\n✅ Vehicle retrieved successfully!\nBrand: ${vehicle.brand_model}\nPlate: ${vehicle.license_plate}\nSeats: ${vehicle.seat_count}`);
              }
            }
          } catch (error) {
            setResult(prev => prev + `\n\n❌ Error retrieving driver data: ${error}`);
          }
        }, 2000);
        
      } else {
        setResult(`❌ Driver registration failed: ${registrationResult.error}`);
      }
    } catch (error) {
      setResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testMultipleDrivers = async () => {
    setIsLoading(true);
    setResult('');

    try {
      const drivers = [
        {
          name: 'John Smith',
          license: 'TC-TAXI-JOHN-001',
          vehicle: 'BMW 5 Series',
          plate: 'TC-JOHN-001',
          zones: ['nicosia', 'kyrenia']
        },
        {
          name: 'Maria Garcia',
          license: 'TC-TAXI-MARIA-002',
          vehicle: 'Audi A6',
          plate: 'TC-MARIA-002',
          zones: ['famagusta', 'ercanAirport']
        },
        {
          name: 'Ahmed Hassan',
          license: 'TC-TAXI-AHMED-003',
          vehicle: 'Mercedes S-Class',
          plate: 'TC-AHMED-003',
          zones: ['nicosia', 'kyrenia', 'famagusta']
        }
      ];

      let successCount = 0;
      let failureCount = 0;

      for (const driver of drivers) {
        try {
          const mockLicenseFile = createMockFile(`${driver.license}.pdf`, 'application/pdf');
          const mockIdFile = createMockFile(`${driver.name}-id.jpg`, 'image/jpeg');

          const testData: DriverRegistrationData = {
            fullName: driver.name,
            whatsapp: `+90 555 ${Math.floor(Math.random() * 900) + 100} ${Math.floor(Math.random() * 9000) + 1000}`,
            email: `${driver.name.toLowerCase().replace(' ', '.')}@example.com`,
            licenseNumber: driver.license,
            experience: ['0-1', '1-3', '3-5', '5-10', '10+'][Math.floor(Math.random() * 5)],
            vehicleBrand: driver.vehicle,
            licensePlate: driver.plate,
            seats: (Math.floor(Math.random() * 4) + 4).toString(),
            hasAC: Math.random() > 0.3,
            zones: {
              nicosia: driver.zones.includes('nicosia'),
              kyrenia: driver.zones.includes('kyrenia'),
              famagusta: driver.zones.includes('famagusta'),
              ercanAirport: driver.zones.includes('ercanAirport'),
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
              saturday: Math.random() > 0.3,
              sunday: Math.random() > 0.5
            },
            licenseFile: mockLicenseFile,
            idFile: mockIdFile,
            acceptTerms: true
          };

                     const result = await mockRegisterDriver(testData);
          if (result.success) {
            successCount++;
          } else {
            failureCount++;
          }

          // Small delay between registrations
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
          failureCount++;
        }
      }

      setResult(`✅ Multiple driver registration test completed!\n\nSuccess: ${successCount} drivers\nFailed: ${failureCount} drivers\n\nCheck the database for the created driver records.`);
      
    } catch (error) {
      setResult(`❌ Error in multiple driver test: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

    const testDriverStatusUpdate = async () => {
    setIsLoading(true);
    setResult('');

    try {
      // First create a test driver
      const mockLicenseFile = createMockFile('status-test-license.pdf', 'application/pdf');
      const mockIdFile = createMockFile('status-test-id.jpg', 'image/jpeg');

      const testData: DriverRegistrationData = {
        fullName: 'Status Test Driver',
        whatsapp: '+90 555 999 8888',
        email: 'status.test@example.com',
        licenseNumber: 'TC-TAXI-STATUS-001',
        experience: '5-10',
        vehicleBrand: 'Volkswagen Passat',
        licensePlate: 'TC-STATUS-001',
        seats: '4',
        hasAC: true,
        zones: {
          nicosia: true,
          kyrenia: false,
          famagusta: false,
          ercanAirport: false,
          other: false,
          otherText: ''
        },
        schedule: '08:00 - 20:00',
        availableDays: {
          monday: true,
          tuesday: true,
          wednesday: true,
          thursday: true,
          friday: true,
          saturday: false,
          sunday: false
        },
        licenseFile: mockLicenseFile,
        idFile: mockIdFile,
        acceptTerms: true
      };

      const registrationResult = await mockRegisterDriver(testData);
      
      if (registrationResult.success && registrationResult.driverId) {
        setResult(`✅ Test driver created! ID: ${registrationResult.driverId}\n\nTesting status updates...`);
        
        // Test status updates
        
        // Test activation
        const activateResult = await mockUpdateDriverStatus(registrationResult.driverId, true);
        if (activateResult) {
          setResult(prev => prev + '\n✅ Driver activated successfully');
        } else {
          setResult(prev => prev + '\n❌ Failed to activate driver');
        }
        
        // Test deactivation
        setTimeout(async () => {
          const deactivateResult = await mockUpdateDriverStatus(registrationResult.driverId!, false);
          if (deactivateResult) {
            setResult(prev => prev + '\n✅ Driver deactivated successfully');
          } else {
            setResult(prev => prev + '\n❌ Failed to deactivate driver');
          }
        }, 1000);
        
      } else {
        setResult('❌ Failed to create test driver for status update');
      }
    } catch (error) {
      setResult(`❌ Error in status update test: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testStorageStats = async () => {
    setIsLoading(true);
    setResult('');

    try {
      const stats = mockGetStorageStats();
      setResult(`📊 Mock Storage Statistics:\n\nDrivers: ${stats.drivers}\nVehicles: ${stats.vehicles}\nFiles: ${stats.files}\n\nAll data is stored in memory for testing purposes.`);
    } catch (error) {
      setResult(`❌ Error getting storage stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllData = async () => {
    setIsLoading(true);
    setResult('');

    try {
      mockClearAllData();
      setResult('🗑️ All mock data cleared successfully!\n\nYou can now start fresh with new test registrations.');
    } catch (error) {
      setResult(`❌ Error clearing data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>🧪 Test Driver Registration System</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertDescription>
            This will test the driver registration system without going through the full UI form. 
            It creates mock data and files to test the complete registration flow.
          </AlertDescription>
        </Alert>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Button 
            onClick={testDriverRegistration}
            disabled={isLoading}
            className="w-full"
            variant="default"
          >
            {isLoading ? 'Testing...' : 'Test Single Driver'}
          </Button>
          
          <Button 
            onClick={testMultipleDrivers}
            disabled={isLoading}
            className="w-full"
            variant="secondary"
          >
            {isLoading ? 'Testing...' : 'Test Multiple Drivers'}
          </Button>
          
          <Button 
            onClick={testDriverStatusUpdate}
            disabled={isLoading}
            className="w-full"
            variant="outline"
          >
            {isLoading ? 'Testing...' : 'Test Status Updates'}
          </Button>
          
          <Button 
            onClick={testStorageStats}
            disabled={isLoading}
            className="w-full"
            variant="ghost"
          >
            {isLoading ? 'Loading...' : '📊 Storage Stats'}
          </Button>
          
          <Button 
            onClick={clearAllData}
            disabled={isLoading}
            className="w-full"
            variant="destructive"
          >
            {isLoading ? 'Clearing...' : '🗑️ Clear All Data'}
          </Button>
        </div>
        
        {result && (
          <div className="bg-gray-100 p-4 rounded text-sm whitespace-pre-line font-mono">
            {result}
          </div>
        )}
        
        <div className="text-xs text-muted-foreground mt-4">
          <p><strong>Note:</strong> These tests will create actual records in your database and upload mock files to storage.</p>
          <p><strong>Mock Files:</strong> The system creates mock PDF and JPG files for testing purposes.</p>
          <p><strong>Cleanup:</strong> You may want to clean up test data from your database after testing.</p>
        </div>
      </CardContent>
    </Card>
  );
} 