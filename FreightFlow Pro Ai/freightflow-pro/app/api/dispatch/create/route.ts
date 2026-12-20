import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { booking_id } = await req.json();

    // 1. Get booking with related data
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('auto_bookings')
      .select(`
        *,
        quote:auto_quotes(*),
        stg:stg_shipments(*)
      `)
      .eq('id', booking_id)
      .single();

    if (bookingError || !booking) throw new Error('Booking not found');
    if (booking.dispatch_order_created) throw new Error('Dispatch order already exists');

    // 2. Generate dispatch number
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const { count } = await supabaseAdmin
      .from('auto_dispatch_orders')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', booking.tenant_id)
      .gte('created_at', new Date().toISOString().split('T')[0]);
    
    const seq = String((count || 0) + 1).padStart(4, '0');
    const dispatch_number = `DS${datePart}-${seq}`;

    // 3. Calculate timing
    const lfd = booking.stg?.free_time_expires_date;
    const pickupDate = lfd ? new Date(lfd) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    if (lfd) pickupDate.setDate(pickupDate.getDate() - 1);

    // 4. Create dispatch order
    const { data: dispatch, error: dispatchError } = await supabaseAdmin
      .from('auto_dispatch_orders')
      .insert({
        tenant_id: booking.tenant_id,
        dispatch_number,
        booking_id: booking.id,
        quote_id: booking.quote_id,
        customer_id: booking.customer_id,
        stg_shipment_id: booking.stg_shipment_id,
        pickup_location: booking.stg?.warehouse_name,
        pickup_address: booking.stg?.warehouse_address,
        pickup_city: booking.stg?.cfs_station,
        pickup_phone: booking.stg?.warehouse_phone,
        delivery_location: booking.quote?.destination_address,
        delivery_address: booking.quote?.destination_address,
        delivery_city: booking.quote?.destination_port,
        scheduled_pickup_date: pickupDate.toISOString().split('T')[0],
        scheduled_delivery_date: new Date(pickupDate.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        pieces: booking.quote?.pieces,
        pallets: booking.quote?.pallets,
        weight_lbs: booking.quote?.weight_lbs,
        reference_numbers: [booking.booking_number, booking.house_bill_number, booking.stg_job_lot_number].filter(Boolean),
        dispatch_status: 'pending'
      })
      .select()
      .single();

    if (dispatchError) throw dispatchError;

    // 5. Update booking
    await supabaseAdmin
      .from('auto_bookings')
      .update({
        dispatch_order_created: true,
        dispatch_order_id: dispatch.id
      })
      .eq('id', booking_id);

    return NextResponse.json({
      success: true,
      dispatch_id: dispatch.id,
      dispatch_number: dispatch.dispatch_number
    });

  } catch (error: any) {
    console.error('Dispatch creation error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}









