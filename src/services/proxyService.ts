// Proxy service to obfuscate external API calls

import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

// Obfuscated table names to make network requests less obvious
const TABLE_ALIASES = {
  'locations': 'locs',
  'pricing': 'prices',
  'bookings': 'books',
  'payments': 'pays'
} as const;

// Obfuscated column names
const COLUMN_ALIASES = {
  'name_en': 'n',
  'name_tr': 'nt',
  'from_location_id': 'fl',
  'to_location_id': 'tl',
  'ride_type': 'rt',
  'base_price_eur': 'bp',
  'total_price_eur': 'tp',
  'reservation_fee_eur': 'rf',
  'cash_amount_eur': 'ca',
  'passenger_count': 'pc',
  'vehicle_count': 'vc',
  'client_name': 'cn',
  'whatsapp_number': 'wn',
  'trip_date': 'td',
  'trip_time': 'tt',
  'flight_number': 'fn',
  'payment_status': 'ps',
  'created_at': 'ca',
  'updated_at': 'ua'
} as const;

// Proxy for Supabase queries with obfuscation
export class SecureSupabaseProxy {
  private static instance: SecureSupabaseProxy;
  
  static getInstance(): SecureSupabaseProxy {
    if (!SecureSupabaseProxy.instance) {
      SecureSupabaseProxy.instance = new SecureSupabaseProxy();
    }
    return SecureSupabaseProxy.instance;
  }

  // Obfuscate table name
  private obfuscateTable(table: string): string {
    return TABLE_ALIASES[table as keyof typeof TABLE_ALIASES] || table;
  }

  // Obfuscate column names in select string
  private obfuscateColumns(columns: string): string {
    let obfuscated = columns;
    Object.entries(COLUMN_ALIASES).forEach(([original, alias]) => {
      obfuscated = obfuscated.replace(new RegExp(original, 'g'), alias);
    });
    return obfuscated;
  }

  // Secure query method
  async query(table: string, options: {
    select?: string;
    eq?: Record<string, unknown>;
    count?: 'exact' | 'planned' | 'estimated';
    head?: boolean;
    limit?: number;
    order?: string;
  } = {}) {
    const obfuscatedTable = this.obfuscateTable(table);
    const obfuscatedSelect = options.select ? this.obfuscateColumns(options.select) : '*';
    
    logger.debug('Executing secure query', { 
      table: obfuscatedTable, 
      select: obfuscatedSelect 
    });

    let query = supabase?.from(table).select(obfuscatedSelect, options);

    // Apply filters
    if (options.eq) {
      Object.entries(options.eq).forEach(([key, value]) => {
        const obfuscatedKey = this.obfuscateColumns(key);
        query = query?.eq(obfuscatedKey, value);
      });
    }

    // Apply other options
    if (options.limit) {
      query = query?.limit(options.limit);
    }

    if (options.order) {
      const [column, direction] = options.order.split(',');
      const obfuscatedColumn = this.obfuscateColumns(column);
      query = query?.order(obfuscatedColumn, { ascending: direction !== 'desc' });
    }

    try {
      const result = await query;
      logger.debug('Query completed successfully');
      return result;
    } catch (error) {
      logger.error('Query failed:', error);
      throw error;
    }
  }

  // Secure insert method
  async insert(table: string, data: Record<string, unknown>) {
    const obfuscatedTable = this.obfuscateTable(table);
    const obfuscatedData = this.obfuscateObject(data);
    
    logger.debug('Executing secure insert', { table: obfuscatedTable });

    try {
      const result = await supabase?.from(table).insert(obfuscatedData);
      logger.debug('Insert completed successfully');
      return result;
    } catch (error) {
      logger.error('Insert failed:', error);
      throw error;
    }
  }

  // Secure update method
  async update(table: string, data: Record<string, unknown>, conditions: Record<string, unknown>) {
    const obfuscatedTable = this.obfuscateTable(table);
    const obfuscatedData = this.obfuscateObject(data);
    const obfuscatedConditions = this.obfuscateObject(conditions);
    
    logger.debug('Executing secure update', { table: obfuscatedTable });

    let query = supabase?.from(table).update(obfuscatedData);

    // Apply conditions
    Object.entries(obfuscatedConditions).forEach(([key, value]) => {
      query = query?.eq(key, value);
    });

    try {
      const result = await query;
      logger.debug('Update completed successfully');
      return result;
    } catch (error) {
      logger.error('Update failed:', error);
      throw error;
    }
  }

  // Obfuscate object keys
  private obfuscateObject(obj: Record<string, unknown>): Record<string, unknown> {
    const obfuscated: Record<string, unknown> = {};
    Object.entries(obj).forEach(([key, value]) => {
      const obfuscatedKey = this.obfuscateColumns(key);
      obfuscated[obfuscatedKey] = value;
    });
    return obfuscated;
  }
}

// Export singleton instance
export const secureSupabase = SecureSupabaseProxy.getInstance(); 