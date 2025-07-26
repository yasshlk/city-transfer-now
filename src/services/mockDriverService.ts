// Mock driver service for testing without Supabase
import { DriverRegistrationData, DriverRecord, VehicleRecord } from './driverService';
import { logger } from '@/lib/logger';

// In-memory storage for testing
let mockDrivers: DriverRecord[] = [];
let mockVehicles: VehicleRecord[] = [];
let nextDriverId = 1;
let nextVehicleId = 1;

// Mock file storage
const mockFileStorage: Record<string, string> = {};

// Convert experience string to years
const convertExperienceToYears = (experience: string): number => {
  switch (experience) {
    case '0-1': return 1;
    case '1-3': return 2;
    case '3-5': return 4;
    case '5-10': return 7;
    case '10+': return 10;
    default: return 0;
  }
};

// Convert zones to service areas array
const convertZonesToServiceAreas = (zones: DriverRegistrationData['zones']): string[] => {
  const areas: string[] = [];
  
  if (zones.nicosia) areas.push('nicosia');
  if (zones.kyrenia) areas.push('kyrenia');
  if (zones.famagusta) areas.push('famagusta');
  if (zones.ercanAirport) areas.push('ercan_airport');
  if (zones.other && zones.otherText) areas.push(zones.otherText);
  
  return areas;
};

// Mock file upload
const mockUploadFile = async (file: File, folder: string): Promise<string | null> => {
  try {
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `${folder}/${fileName}`;
    
    // Simulate file upload delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Store mock file URL
    mockFileStorage[filePath] = `mock://storage.example.com/${filePath}`;
    
    logger.debug('Mock file uploaded successfully', { filePath });
    return mockFileStorage[filePath];
  } catch (error) {
    logger.error('Mock file upload failed:', error);
    return null;
  }
};

// Mock driver registration
export const mockRegisterDriver = async (data: DriverRegistrationData): Promise<{
  success: boolean;
  driverId?: number;
  vehicleId?: number;
  error?: string;
}> => {
  try {
    logger.info('Starting mock driver registration process');
    
    // Validate required fields
    if (!data.fullName || !data.whatsapp || !data.licenseNumber || !data.acceptTerms) {
      throw new Error('Missing required fields');
    }
    
    // Check for duplicate license number
    const existingDriver = mockDrivers.find(d => d.license_number === data.licenseNumber);
    if (existingDriver) {
      throw new Error('Driver with this license number already exists');
    }
    
    // Upload files if provided
    let licenseUrl: string | null = null;
    let idUrl: string | null = null;
    
    if (data.licenseFile) {
      licenseUrl = await mockUploadFile(data.licenseFile, 'licenses');
      if (!licenseUrl) {
        throw new Error('Failed to upload license file');
      }
    }
    
    if (data.idFile) {
      idUrl = await mockUploadFile(data.idFile, 'identifications');
      if (!idUrl) {
        throw new Error('Failed to upload ID file');
      }
    }
    
    // Create driver record
    const driverId = nextDriverId++;
    const driverRecord: DriverRecord = {
      id: driverId,
      full_name: data.fullName,
      phone: data.whatsapp,
      email: data.email || null,
      license_number: data.licenseNumber,
      years_experience: convertExperienceToYears(data.experience),
      languages: ['en'],
      service_areas: convertZonesToServiceAreas(data.zones),
      is_active: false,
      rating: 5.00,
      total_rides: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    mockDrivers.push(driverRecord);
    logger.info('Mock driver record created successfully', { driverId });
    
    // Create vehicle record
    const vehicleId = nextVehicleId++;
    const vehicleRecord: VehicleRecord = {
      id: vehicleId,
      driver_id: driverId,
      brand_model: data.vehicleBrand,
      license_plate: data.licensePlate,
      seat_count: parseInt(data.seats) || 4,
      has_ac: data.hasAC,
      vehicle_type: 'sedan',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    mockVehicles.push(vehicleRecord);
    logger.info('Mock vehicle record created successfully', { vehicleId });
    
    logger.info('Mock driver registration completed successfully');
    
    return {
      success: true,
      driverId,
      vehicleId
    };
    
  } catch (error) {
    logger.error('Mock driver registration failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Mock get driver by ID
export const mockGetDriverById = async (driverId: number): Promise<DriverRecord | null> => {
  try {
    const driver = mockDrivers.find(d => d.id === driverId);
    return driver || null;
  } catch (error) {
    logger.error('Error fetching mock driver:', error);
    return null;
  }
};

// Mock get driver's vehicle
export const mockGetDriverVehicle = async (driverId: number): Promise<VehicleRecord | null> => {
  try {
    const vehicle = mockVehicles.find(v => v.driver_id === driverId && v.is_active);
    return vehicle || null;
  } catch (error) {
    logger.error('Error fetching mock driver vehicle:', error);
    return null;
  }
};

// Mock update driver status
export const mockUpdateDriverStatus = async (
  driverId: number, 
  isActive: boolean
): Promise<boolean> => {
  try {
    const driverIndex = mockDrivers.findIndex(d => d.id === driverId);
    if (driverIndex === -1) {
      return false;
    }
    
    mockDrivers[driverIndex].is_active = isActive;
    mockDrivers[driverIndex].updated_at = new Date().toISOString();
    
    logger.info('Mock driver status updated successfully', { driverId, isActive });
    return true;
  } catch (error) {
    logger.error('Error updating mock driver status:', error);
    return false;
  }
};

// Mock get all active drivers
export const mockGetActiveDrivers = async (): Promise<DriverRecord[]> => {
  try {
    return mockDrivers.filter(d => d.is_active);
  } catch (error) {
    logger.error('Error fetching mock active drivers:', error);
    return [];
  }
};

// Mock get all drivers (for admin view)
export const mockGetAllDrivers = async (): Promise<DriverRecord[]> => {
  try {
    return [...mockDrivers].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } catch (error) {
    logger.error('Error fetching mock all drivers:', error);
    return [];
  }
};

// Mock get all vehicles
export const mockGetAllVehicles = async (): Promise<VehicleRecord[]> => {
  try {
    return [...mockVehicles].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } catch (error) {
    logger.error('Error fetching mock all vehicles:', error);
    return [];
  }
};

// Mock clear all data (for testing cleanup)
export const mockClearAllData = (): void => {
  mockDrivers = [];
  mockVehicles = [];
  nextDriverId = 1;
  nextVehicleId = 1;
  Object.keys(mockFileStorage).forEach(key => delete mockFileStorage[key]);
  logger.info('Mock data cleared successfully');
};

// Mock get storage stats
export const mockGetStorageStats = (): {
  drivers: number;
  vehicles: number;
  files: number;
} => {
  return {
    drivers: mockDrivers.length,
    vehicles: mockVehicles.length,
    files: Object.keys(mockFileStorage).length
  };
}; 