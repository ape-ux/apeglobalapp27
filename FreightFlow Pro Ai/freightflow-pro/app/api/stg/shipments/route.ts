import { NextRequest, NextResponse } from 'next/server';
import { STGService } from '@/lib/stg';

export async function POST(req: NextRequest) {
  try {
    const { identifier, type, tenant_id } = await req.json();

    if (!identifier) {
      return NextResponse.json({ success: false, error: 'Identifier is required' }, { status: 400 });
    }

    // Default tenant for demo
    const activeTenantId = tenant_id || '00000000-0000-0000-0000-000000000000';

    const stg = new STGService(activeTenantId);
    await stg.init();

    let stgData;
    if (type === 'hbl') {
      // In real scenario, call stg.trackByHBL(identifier)
      stgData = await stg.trackByJobLot(identifier); // Reusing mock for now
    } else {
      stgData = await stg.trackByJobLot(identifier);
    }

    const shipment = await stg.processShipmentData(stgData);

    return NextResponse.json({
      success: true,
      shipment,
      message: 'Shipment tracked and stored successfully'
    });

  } catch (error: any) {
    console.error('STG tracking error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenant_id = searchParams.get('tenant_id') || '00000000-0000-0000-0000-000000000000';
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const { data: { createClient } } = await import('@supabase/supabase-js');
    const { supabaseAdmin } = await import('@/lib/supabase');

    let query = supabaseAdmin
      .from('stg_shipments')
      .select('*, stg_shipment_status_history(*)')
      .eq('tenant_id', tenant_id);

    if (status) {
      query = query.eq('current_status', status);
    }

    if (search) {
      query = query.or(`job_lot_number.ilike.%${search}%,house_bill_number.ilike.%${search}%,container_number.ilike.%${search}%`);
    }

    const { data: shipments, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, shipments });

  } catch (error: any) {
    console.error('STG list error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}









