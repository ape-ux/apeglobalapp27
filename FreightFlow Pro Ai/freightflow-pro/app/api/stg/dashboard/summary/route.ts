import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenant_id = searchParams.get('tenant_id') || '00000000-0000-0000-0000-000000000000';

    // 1. Get total counts by status
    const { data: statusCounts, error: statusError } = await supabaseAdmin
      .from('stg_shipments')
      .select('current_status')
      .eq('tenant_id', tenant_id);

    if (statusError) throw statusError;

    const summary: any = {
      total: statusCounts.length,
      pending: 0,
      in_transit: 0,
      available: 0,
      ready_for_pickup: 0,
      picked_up: 0,
      delivered: 0,
      on_hold: 0,
      pending_customs: 0,
      pending_freight: 0,
      expiring_soon: 0,
      expired: 0
    };

    // 2. Get detailed flags
    const { data: details, error: detailsError } = await supabaseAdmin
      .from('stg_shipments')
      .select('current_status, has_holds, customs_release, freight_release, free_time_expires_date')
      .eq('tenant_id', tenant_id);

    if (detailsError) throw detailsError;

    const now = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(now.getDate() + 3);

    details.forEach(s => {
      // Basic status counts
      if (summary[s.current_status] !== undefined) {
        summary[s.current_status]++;
      }

      // Flags
      if (s.has_holds) summary.on_hold++;
      if (!s.customs_release) summary.pending_customs++;
      if (!s.freight_release) summary.pending_freight++;

      // Free time
      if (s.free_time_expires_date) {
        const expires = new Date(s.free_time_expires_date);
        if (expires < now) {
          summary.expired++;
        } else if (expires <= threeDaysFromNow) {
          summary.expiring_soon++;
        }
      }
    });

    // 3. Get recent exceptions
    const { data: exceptions } = await supabaseAdmin
      .from('stg_exceptions')
      .select('*, shipment:stg_shipments(job_lot_number)')
      .eq('tenant_id', tenant_id)
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(5);

    return NextResponse.json({
      success: true,
      summary,
      recent_exceptions: exceptions || []
    });

  } catch (error: any) {
    console.error('STG dashboard error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}









