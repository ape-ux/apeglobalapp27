import { NextRequest, NextResponse } from 'next/server';
import { STGService } from '@/lib/stg';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { shipment_id, release_type, tenant_id } = await req.json();

    if (!shipment_id || !release_type) {
      return NextResponse.json({ success: false, error: 'Shipment ID and Release Type are required' }, { status: 400 });
    }

    const activeTenantId = tenant_id || '00000000-0000-0000-0000-000000000000';

    // 1. Get shipment details
    const { data: shipment, error: shipError } = await supabaseAdmin
      .from('stg_shipments')
      .select('*')
      .eq('id', shipment_id)
      .single();

    if (shipError || !shipment) throw new Error('Shipment not found');

    const stg = new STGService(activeTenantId);
    await stg.init();

    // 2. Call STG Release API
    const releaseResult = await stg.createRelease({
      containerNumber: shipment.container_number,
      hbl: shipment.house_bill_number,
      pieces: shipment.pieces_received
    });

    // 3. Store release record
    await supabaseAdmin
      .from('stg_release_records')
      .insert({
        tenant_id: activeTenantId,
        shipment_id,
        container_number: shipment.container_number,
        house_bill_of_lading: shipment.house_bill_number,
        release_type,
        api_response: releaseResult,
        status: releaseResult.success ? 'success' : 'failed'
      });

    if (releaseResult.success) {
      // 4. Update shipment status
      const updateData: any = {};
      if (release_type === 'freight') updateData.freight_release = true;
      if (release_type === 'customs') updateData.customs_release = true;

      // If both released, set status to ready_for_pickup
      const { data: updatedShipment } = await supabaseAdmin
        .from('stg_shipments')
        .select('*')
        .eq('id', shipment_id)
        .single();
      
      if (updatedShipment && (updatedShipment.customs_release || updateData.customs_release) && 
          (updatedShipment.freight_release || updateData.freight_release)) {
        updateData.current_status = 'ready_for_pickup';
      }

      await supabaseAdmin
        .from('stg_shipments')
        .update(updateData)
        .eq('id', shipment_id);

      // Log status history
      await supabaseAdmin
        .from('stg_shipment_status_history')
        .insert({
          shipment_id,
          status_code: updateData.current_status || shipment.current_status,
          status_description: `Release processed: ${release_type}`,
          status_date_time: new Date().toISOString(),
          location: shipment.cfs_station
        });
    }

    return NextResponse.json({
      success: releaseResult.success,
      message: releaseResult.message,
      data: releaseResult
    });

  } catch (error: any) {
    console.error('STG release error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}









