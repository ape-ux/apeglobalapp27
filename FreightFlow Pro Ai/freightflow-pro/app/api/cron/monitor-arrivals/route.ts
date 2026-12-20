import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    // Basic auth check for cron
    const authHeader = req.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new Response('Unauthorized', { status: 401 });
    }

    // 1. Get all active bookings waiting for arrival
    const { data: bookings, error } = await supabaseAdmin
      .from('auto_bookings')
      .select('*, quote:auto_quotes(*)')
      .in('current_status', ['booked', 'departed', 'in_transit'])
      .eq('stg_linked', false);

    if (error) throw error;

    const stats = { checked: 0, linked: 0, arrived: 0 };

    for (const booking of bookings) {
      stats.checked++;
      if (!booking.house_bill_number) continue;

      // 2. Try to find matching STG shipment by HBL
      const { data: stgShipment } = await supabaseAdmin
        .from('stg_shipments')
        .select('*')
        .eq('house_bill_number', booking.house_bill_number)
        .eq('tenant_id', booking.tenant_id)
        .single();

      if (stgShipment) {
        // 3. Link booking to STG
        await supabaseAdmin
          .from('auto_bookings')
          .update({
            stg_shipment_id: stgShipment.id,
            stg_job_lot_number: stgShipment.job_lot_number,
            stg_linked: true,
            stg_linked_at: new Date().toISOString(),
            arrived_in_us: true,
            us_arrival_date: stgShipment.available_at_cfs_date || new Date().toISOString().split('T')[0],
            us_arrival_port: stgShipment.cfs_station,
            cfs_location: stgShipment.warehouse_name,
            current_status: 'arrived'
          })
          .eq('id', booking.id);

        stats.linked++;
        stats.arrived++;

        // 4. Auto-create dispatch if STG status is ready
        if (['available', 'freight_released'].includes(stgShipment.current_status)) {
          // Trigger dispatch creation
          // In a real app, you might use a background worker or internal API call
          await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/dispatch/create`, {
            method: 'POST',
            body: JSON.stringify({ booking_id: booking.id }),
            headers: { 'Content-Type': 'application/json' }
          });
        }
      }
    }

    return NextResponse.json({ success: true, stats });

  } catch (error: any) {
    console.error('Cron error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}









