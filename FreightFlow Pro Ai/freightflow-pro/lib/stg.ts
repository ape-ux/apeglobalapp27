import axios from 'axios';
import { supabaseAdmin } from './supabase';

// STG API Base URLs (from documentation)
const STG_VALIDATION_URL = 'https://api.stgnetwork.com/validation/v1';
const STG_RELEASE_URL = 'https://api.stgnetwork.com/release/v1';
const STG_GUARANTEE_URL = 'https://api.stgnetwork.com/guarantee/v1';

export class STGService {
  private tenantId: string;
  private config: any;

  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }

  async init() {
    const { data, error } = await supabaseAdmin
      .from('stg_api_credentials')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    this.config = data;
  }

  // Track Shipment by Job-Lot
  async trackByJobLot(jobLot: string) {
    console.log(`Tracking shipment by Job-Lot: ${jobLot}`);
    
    // In a real app, we'd call the STG API
    // const response = await axios.get(`${STG_VALIDATION_URL}/joblot/${jobLot}`, {
    //   headers: { 'Ocp-Apim-Subscription-Key': this.config.validation_api_key }
    // });
    // return response.data;

    // MOCK RESPONSE based on STG documentation
    return {
      jobLotNumber: jobLot,
      houseBillNumber: 'NAVLAX05802',
      masterBillNumber: 'ONEYNB0BCL694700',
      containerNumber: 'KKFU9124680',
      cfsStation: 'Los Angeles',
      warehouseName: 'STG Logistics LAX',
      warehouseAddress: '2201 E. Carson St, Long Beach, CA 90810',
      warehousePhone: '(310) 555-0100',
      piecesReceived: 10,
      palletsReceived: 2,
      weightReceived: 1500,
      volumeReceived: 5.5,
      currentStatus: 'available',
      availableAtCFSDate: new Date().toISOString().split('T')[0],
      freeTimeExpiresDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      holds: [],
      releases: { customs: true, freight: true }
    };
  }

  // Create Freight Release
  async createRelease(params: { containerNumber: string; hbl: string; pieces: number }) {
    console.log(`Creating release for HBL: ${params.hbl}`);
    
    // Mock response
    return {
      success: true,
      releaseId: `REL_${Date.now()}`,
      status: 'confirmed',
      message: 'Freight release created successfully'
    };
  }

  // Get Charges
  async getCharges(jobLot: string) {
    console.log(`Getting charges for Job-Lot: ${jobLot}`);
    
    // Mock response
    return {
      jobLotNumber: jobLot,
      charges: [
        { type: 'Handling', amount: 150, status: 'pending' },
        { type: 'Storage', amount: 0, status: 'waived' }
      ],
      totalAmount: 150
    };
  }

  // Process and Store Shipment Data
  async processShipmentData(stgData: any) {
    const { data: shipment, error: upsertError } = await supabaseAdmin
      .from('stg_shipments')
      .upsert({
        tenant_id: this.tenantId,
        job_lot_number: stgData.jobLotNumber,
        house_bill_number: stgData.houseBillNumber,
        master_bill_number: stgData.masterBillNumber,
        container_number: stgData.containerNumber,
        cfs_station: stgData.cfsStation,
        warehouse_name: stgData.warehouseName,
        warehouse_address: stgData.warehouseAddress,
        warehouse_phone: stgData.warehousePhone,
        pieces_received: stgData.piecesReceived,
        pallets_received: stgData.palletsReceived,
        weight_received: stgData.weightReceived,
        volume_received: stgData.volumeReceived,
        current_status: stgData.currentStatus,
        available_at_cfs_date: stgData.availableAtCFSDate,
        free_time_expires_date: stgData.freeTimeExpiresDate,
        customs_release: stgData.releases?.customs || false,
        freight_release: stgData.releases?.freight || false,
        has_holds: stgData.holds && stgData.holds.length > 0
      }, { onConflict: 'job_lot_number' })
      .select()
      .single();

    if (upsertError) throw upsertError;

    // Log status history
    await supabaseAdmin
      .from('stg_shipment_status_history')
      .insert({
        shipment_id: shipment.id,
        status_code: stgData.currentStatus,
        status_description: `Shipment status updated from STG: ${stgData.currentStatus}`,
        status_date_time: new Date().toISOString(),
        location: stgData.cfsStation
      });

    // Process holds if any
    if (stgData.holds && stgData.holds.length > 0) {
      for (const hold of stgData.holds) {
        await supabaseAdmin
          .from('stg_cargo_holds')
          .upsert({
            shipment_id: shipment.id,
            hold_type_code: hold.code,
            hold_description: hold.description,
            hold_created_date: hold.date,
            is_active: true
          }, { onConflict: 'shipment_id,hold_type_code' });
      }
    }

    return shipment;
  }
}









