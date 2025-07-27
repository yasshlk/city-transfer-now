import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

// Driver registration data interface
export interface DriverRegistrationData {
  // Personal Information
  fullName: string;
  whatsapp: string;
  email?: string;
  
  // Driver Information
  licenseNumber: string;
  experience: string;
  
  // Vehicle Information
  vehicleBrand: string;
  licensePlate: string;
  seats: string;
  hasAC: boolean;
  
  // Languages and Services
  languages: string[];
  airportTransfers: boolean;
  
  // Operation Hours
  operationStartTime: string;
  operationEndTime: string;
  
  // Availability
  availableDays: {
    monday: boolean;
    tuesday: boolean;
    wednesday: boolean;
    thursday: boolean;
    friday: boolean;
    saturday: boolean;
    sunday: boolean;
  };
  
  // Files
  licenseFile?: File;
  idFile?: File;
  
  // Terms
  acceptTerms: boolean;
}

// Driver record interface matching database
export interface DriverRecord {
  id: number;
  full_name: string;
  phone: string;
  email?: string;
  license_number: string;
  years_experience: number;
  languages: string[];
  service_areas: string[];
  operation_start_time?: string;
  operation_end_time?: string;
  available_days?: string[];
  is_active: boolean;
  rating: number;
  total_rides: number;
  created_at: string;
  updated_at: string;
}

// Vehicle record interface
export interface VehicleRecord {
  id: number;
  driver_id: number;
  brand_model: string;
  license_plate: string;
  seat_count: number;
  has_ac: boolean;
  vehicle_type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Driver document interface
export interface DriverDocument {
  id: number;
  driver_id: number;
  document_type: 'license' | 'id' | 'other';
  file_name: string;
  file_url: string;
  file_size?: number;
  mime_type?: string;
  uploaded_at: string;
  is_verified: boolean;
  verified_by?: string;
  verified_at?: string;
  notes?: string;
}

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

// Convert languages and services to service areas array
const convertLanguagesAndServicesToServiceAreas = (languages: string[], airportTransfers: boolean): string[] => {
  const areas: string[] = [];
  
  // Add language-based service areas
  if (languages.includes('en')) areas.push('english_speaking');
  if (languages.includes('tr')) areas.push('turkish_speaking');
  if (languages.includes('gr')) areas.push('greek_speaking');
  if (languages.includes('de')) areas.push('german_speaking');
  if (languages.includes('ru')) areas.push('russian_speaking');
  
  // Add airport transfer service
  if (airportTransfers) areas.push('airport_transfers');
  
  return areas;
};

// Convert available days to schedule string
const convertAvailableDaysToSchedule = (availableDays: DriverRegistrationData['availableDays']): string => {
  const days = [];
  if (availableDays.monday) days.push('monday');
  if (availableDays.tuesday) days.push('tuesday');
  if (availableDays.wednesday) days.push('wednesday');
  if (availableDays.thursday) days.push('thursday');
  if (availableDays.friday) days.push('friday');
  if (availableDays.saturday) days.push('saturday');
  if (availableDays.sunday) days.push('sunday');
  
  return days.join(', ');
};

// Upload file to Supabase storage
const uploadFile = async (file: File, folder: string): Promise<string | null> => {
  try {
    if (!supabase) {
      logger.error('Supabase client not initialized');
      return null;
    }

    logger.info('Starting file upload', { 
      fileName: file.name, 
      fileSize: file.size, 
      fileType: file.type,
      folder 
    });

    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `${folder}/${fileName}`;
    
    logger.info('Uploading file to path:', filePath);
    
    const { data, error } = await supabase.storage
      .from('driver-documents')
      .upload(filePath, file);
    
    if (error) {
      logger.error('File upload failed:', error);
      logger.error('Upload error details:', {
        message: error.message,
        name: error.name
      });
      return null;
    }
    
    logger.info('File uploaded successfully, returning file path');
    
    // For private buckets, we store the file path and generate URLs on-demand
    // This is more secure and flexible than storing public URLs
    return filePath;
  } catch (error) {
    logger.error('File upload error:', error);
    logger.error('Upload exception details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    return null;
  }
};

// Generate URL for accessing a file from private bucket
export const getFileUrl = async (filePath: string): Promise<string | null> => {
  try {
    if (!supabase) {
      logger.error('Supabase client not initialized');
      return null;
    }

    // For private buckets, we need to generate a signed URL
    const { data, error } = await supabase.storage
      .from('driver-documents')
      .createSignedUrl(filePath, 3600); // 1 hour expiry
    
    if (error) {
      logger.error('Failed to generate signed URL:', error);
      return null;
    }
    
    return data.signedUrl;
  } catch (error) {
    logger.error('Error generating file URL:', error);
    return null;
  }
};

// Get file URL with fallback to public URL if signed URL fails
export const getFileUrlWithFallback = async (filePath: string): Promise<string | null> => {
  try {
    // Try signed URL first (for private bucket)
    const signedUrl = await getFileUrl(filePath);
    if (signedUrl) {
      return signedUrl;
    }
    
    // Fallback to public URL (in case bucket is public)
    if (!supabase) {
      return null;
    }
    
    const { data } = supabase.storage
      .from('driver-documents')
      .getPublicUrl(filePath);
    
    return data.publicUrl;
  } catch (error) {
    logger.error('Error getting file URL with fallback:', error);
    return null;
  }
};

// Register a new driver
export const registerDriver = async (data: DriverRegistrationData): Promise<{
  success: boolean;
  driverId?: number;
  vehicleId?: number;
  error?: string;
}> => {
  try {
    logger.info('Starting driver registration process');
    
    // Validate required fields
    if (!data.fullName || !data.whatsapp || !data.licenseNumber || !data.acceptTerms) {
      throw new Error('Missing required fields');
    }
    
    // Upload files if provided
    let licenseUrl: string | null = null;
    let idUrl: string | null = null;
    
    if (data.licenseFile) {
      try {
        licenseUrl = await uploadFile(data.licenseFile, 'licenses');
        if (!licenseUrl) {
          throw new Error('Failed to upload license file - upload returned null');
        }
      } catch (error) {
        logger.error('License file upload error:', error);
        throw new Error(`License upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
    
    if (data.idFile) {
      try {
        idUrl = await uploadFile(data.idFile, 'identifications');
        if (!idUrl) {
          throw new Error('Failed to upload ID file - upload returned null');
        }
      } catch (error) {
        logger.error('ID file upload error:', error);
        throw new Error(`ID upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
    
    // Convert available days to array
    const availableDaysArray = Object.entries(data.availableDays)
      .filter(([_, isAvailable]) => isAvailable)
      .map(([day, _]) => day);

    // Prepare driver data (without file URLs since your table doesn't have those fields)
    const driverData = {
      full_name: data.fullName,
      phone: data.whatsapp,
      email: data.email || null,
      license_number: data.licenseNumber,
      years_experience: convertExperienceToYears(data.experience),
      languages: data.languages.length > 0 ? data.languages : ['en'], // Use selected languages or default to English
      service_areas: convertLanguagesAndServicesToServiceAreas(data.languages, data.airportTransfers),
      operation_start_time: data.operationStartTime,
      operation_end_time: data.operationEndTime,
      available_days: availableDaysArray.length > 0 ? availableDaysArray : ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      is_active: false, // New drivers start as inactive until approved
      approval_status: 'pending', // New drivers start with pending approval
      rating: 5.00,
      total_rides: 0
    };
    
    // Check for existing drivers before insertion
    logger.info('Checking for existing drivers');
    if (!supabase) {
      throw new Error('Supabase client not initialized');
    }
    
    // Check if driver already exists by phone number
    const { data: existingDriverByPhone, error: checkPhoneError } = await supabase
      .from('drivers')
      .select('id')
      .eq('phone', data.whatsapp)
      .single();
    
    if (checkPhoneError && checkPhoneError.code !== 'PGRST116') {
      logger.error('Error checking existing driver by phone:', checkPhoneError);
      throw new Error('Failed to check existing driver');
    }
    
    if (existingDriverByPhone) {
      throw new Error('Driver with this phone number already exists');
    }

    // Check if driver already exists by license number
    const { data: existingDriverByLicense, error: checkLicenseError } = await supabase
      .from('drivers')
      .select('id')
      .eq('license_number', data.licenseNumber)
      .single();
    
    if (checkLicenseError && checkLicenseError.code !== 'PGRST116') {
      logger.error('Error checking existing driver by license:', checkLicenseError);
      throw new Error('Failed to check existing driver');
    }
    
    if (existingDriverByLicense) {
      throw new Error('Driver with this license number already exists');
    }

    // Check if vehicle already exists by license plate
    const { data: existingVehicle, error: checkVehicleError } = await supabase
      .from('vehicles')
      .select('id')
      .eq('license_plate', data.licensePlate)
      .single();
    
    if (checkVehicleError && checkVehicleError.code !== 'PGRST116') {
      logger.error('Error checking existing vehicle by license plate:', checkVehicleError);
      throw new Error('Failed to check existing vehicle');
    }
    
    if (existingVehicle) {
      throw new Error('Vehicle with this license plate already exists');
    }
    
    // Insert driver record
    logger.info('Inserting driver record');
    
    const { data: driverResult, error: driverError } = await supabase
      .from('drivers')
      .insert(driverData)
      .select()
      .single();
    
    if (driverError || !driverResult) {
      logger.error('Driver insertion failed:', driverError);
      throw new Error('Failed to create driver record');
    }
    
    const driverId = driverResult.id;
    logger.info('Driver record created successfully', { driverId });
    
    // Prepare vehicle data
    const vehicleData = {
      driver_id: driverId,
      brand_model: data.vehicleBrand,
      license_plate: data.licensePlate,
      seat_count: parseInt(data.seats) || 4,
      has_ac: data.hasAC,
      vehicle_type: 'sedan', // Default type
      is_active: true
    };
    
    // Insert vehicle record
    logger.info('Inserting vehicle record');
    const { data: vehicleResult, error: vehicleError } = await supabase
      .from('vehicles')
      .insert(vehicleData)
      .select()
      .single();
    
    if (vehicleError || !vehicleResult) {
      logger.error('Vehicle insertion failed:', vehicleError);
      // Clean up driver record if vehicle creation fails
      await supabase.from('drivers').delete().eq('id', driverId);
      throw new Error('Failed to create vehicle record');
    }
    
    const vehicleId = vehicleResult.id;
    logger.info('Vehicle record created successfully', { vehicleId });
    
    // Store documents in the driver_documents table
    if (licenseUrl) {
      try {
        const { data: licenseDoc, error: licenseError } = await supabase
          .rpc('add_driver_document', {
            driver_id: driverId,
            document_type: 'license',
            file_name: data.licenseFile?.name || 'license.pdf',
            file_url: licenseUrl,
            file_size: data.licenseFile?.size || null,
            mime_type: data.licenseFile?.type || null
          });
        
        if (licenseError) {
          logger.error('Failed to store license document:', licenseError);
        } else {
          logger.info('License document stored successfully');
        }
      } catch (error) {
        logger.error('Error storing license document:', error);
      }
    }
    
    if (idUrl) {
      try {
        const { data: idDoc, error: idError } = await supabase
          .rpc('add_driver_document', {
            driver_id: driverId,
            document_type: 'id',
            file_name: data.idFile?.name || 'id.pdf',
            file_url: idUrl,
            file_size: data.idFile?.size || null,
            mime_type: data.idFile?.type || null
          });
        
        if (idError) {
          logger.error('Failed to store ID document:', idError);
        } else {
          logger.info('ID document stored successfully');
        }
      } catch (error) {
        logger.error('Error storing ID document:', error);
      }
    }
    
    logger.info('Driver registration completed successfully');
    
    return {
      success: true,
      driverId,
      vehicleId
    };
    
  } catch (error) {
    logger.error('Driver registration failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Get driver by ID
export const getDriverById = async (driverId: number): Promise<DriverRecord | null> => {
  try {
    if (!supabase) {
      logger.error('Supabase client not initialized');
      return null;
    }

    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('id', driverId)
      .single();
    
    if (error) {
      logger.error('Failed to fetch driver:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    logger.error('Error fetching driver:', error);
    return null;
  }
};

// Get driver's vehicle
export const getDriverVehicle = async (driverId: number): Promise<VehicleRecord | null> => {
  try {
    if (!supabase) {
      logger.error('Supabase client not initialized');
      return null;
    }

    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('driver_id', driverId)
      .eq('is_active', true)
      .single();
    
    if (error) {
      logger.error('Failed to fetch driver vehicle:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    logger.error('Error fetching driver vehicle:', error);
    return null;
  }
};

// Update driver status (activate/deactivate)
export const updateDriverStatus = async (
  driverId: number, 
  isActive: boolean
): Promise<boolean> => {
  try {
    if (!supabase) {
      logger.error('Supabase client not initialized');
      return false;
    }

    const { error } = await supabase
      .from('drivers')
      .update({ is_active: isActive })
      .eq('id', driverId);
    
    if (error) {
      logger.error('Failed to update driver status:', error);
      return false;
    }
    
    logger.info('Driver status updated successfully', { driverId, isActive });
    return true;
  } catch (error) {
    logger.error('Error updating driver status:', error);
    return false;
  }
};

// Get all active drivers
export const getActiveDrivers = async (): Promise<DriverRecord[]> => {
  try {
    if (!supabase) {
      logger.error('Supabase client not initialized');
      return [];
    }

    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    
    if (error) {
      logger.error('Failed to fetch active drivers:', error);
      return [];
    }
    
    return data || [];
  } catch (error) {
    logger.error('Error fetching active drivers:', error);
    return [];
  }
};

// Get driver documents
export const getDriverDocuments = async (driverId: number): Promise<DriverDocument[]> => {
  try {
    if (!supabase) {
      logger.error('Supabase client not initialized');
      return [];
    }

    const { data, error } = await supabase
      .rpc('get_driver_documents', { driver_id: driverId });
    
    if (error) {
      logger.error('Failed to fetch driver documents:', error);
      return [];
    }
    
    return data || [];
  } catch (error) {
    logger.error('Error fetching driver documents:', error);
    return [];
  }
};

// Get driver with documents
export const getDriverWithDocuments = async (driverId: number): Promise<{
  driver: DriverRecord | null;
  documents: DriverDocument[];
  vehicle: VehicleRecord | null;
}> => {
  try {
    const [driver, documents, vehicle] = await Promise.all([
      getDriverById(driverId),
      getDriverDocuments(driverId),
      getDriverVehicle(driverId)
    ]);

    return {
      driver,
      documents,
      vehicle
    };
  } catch (error) {
    logger.error('Error fetching driver with documents:', error);
    return {
      driver: null,
      documents: [],
      vehicle: null
    };
  }
};

// Test storage bucket access
export const testStorageAccess = async (): Promise<{
  success: boolean;
  error?: string;
  bucketExists?: boolean;
}> => {
  try {
    if (!supabase) {
      return { success: false, error: 'Supabase client not initialized' };
    }

    logger.info('Testing storage bucket access...');
    
    // Try to list files in the bucket to test access
    const { data: files, error } = await supabase.storage
      .from('driver-documents')
      .list('', { limit: 1 });
    
    if (error) {
      logger.error('Storage bucket access test failed:', error);
      return { 
        success: false, 
        error: `Storage access failed: ${error.message}`,
        bucketExists: false
      };
    }
    
    logger.info('Storage bucket access test successful');
    return { 
      success: true, 
      bucketExists: true 
    };
  } catch (error) {
    logger.error('Storage access test error:', error);
    return { 
      success: false, 
      error: `Storage test error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      bucketExists: false
    };
  }
}; 