import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { quote_id } = await req.json();

    // 1. Get quote
    const { data: quote, error: quoteError } = await supabaseAdmin
      .from('auto_quotes')
      .select('*')
      .eq('id', quote_id)
      .single();

    if (quoteError || !quote) throw new Error('Quote not found');
    if (quote.quote_status === 'accepted') throw new Error('Quote already accepted');

    // 2. Update quote status
    await supabaseAdmin
      .from('auto_quotes')
      .update({
        quote_status: 'accepted',
        accepted_at: new Date().toISOString()
      })
      .eq('id', quote_id);

    // 3. Generate booking number
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const { count } = await supabaseAdmin
      .from('auto_bookings')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', quote.tenant_id)
      .gte('created_at', new Date().toISOString().split('T')[0]);
    
    const seq = String((count || 0) + 1).padStart(4, '0');
    const booking_number = `BK${datePart}-${seq}`;

    // 4. Create booking
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('auto_bookings')
      .insert({
        tenant_id: quote.tenant_id,
        booking_number,
        quote_id,
        customer_id: quote.customer_id || '00000000-0000-0000-0000-000000000000',
        booking_date: new Date().toISOString().split('T')[0],
        expected_departure_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        expected_arrival_date: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        current_status: 'booked'
      })
      .select()
      .single();

    if (bookingError) throw bookingError;

    return NextResponse.json({
      success: true,
      booking_id: booking.id,
      booking_number: booking.booking_number,
      message: 'Booking created successfully'
    });

  } catch (error: any) {
    console.error('Quote acceptance error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}









