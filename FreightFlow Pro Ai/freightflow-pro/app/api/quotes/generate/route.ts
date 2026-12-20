import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { inquiry_id, tenant_id } = await req.json();

    // 1. Get inquiry
    const { data: inquiry, error: inquiryError } = await supabaseAdmin
      .from('quote_inquiries')
      .select('*')
      .eq('id', inquiry_id)
      .single();

    if (inquiryError || !inquiry) throw new Error('Inquiry not found');

    // 2. Get TMS config
    const { data: tmsConfig } = await supabaseAdmin
      .from('tms_config')
      .select('*')
      .eq('tenant_id', tenant_id || inquiry.tenant_id)
      .eq('is_active', true)
      .single();

    // 3. Generate quote number
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const { count } = await supabaseAdmin
      .from('auto_quotes')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', inquiry.tenant_id)
      .gte('created_at', new Date().toISOString().split('T')[0]);
    
    const seq = String((count || 0) + 1).padStart(4, '0');
    const quote_number = `QT${datePart}-${seq}`;

    // 4. Calculate rates (Mock logic based on spec)
    const pricing = calculateMockRates(inquiry, tmsConfig);

    // 5. Create quote
    const { data: quote, error: quoteError } = await supabaseAdmin
      .from('auto_quotes')
      .insert({
        tenant_id: inquiry.tenant_id,
        quote_number,
        inquiry_id,
        customer_id: inquiry.customer_id,
        origin_port: inquiry.origin_port || inquiry.origin_location,
        destination_port: inquiry.destination_port || inquiry.destination_location,
        commodity_type: inquiry.commodity_type,
        cargo_description: inquiry.cargo_description,
        pieces: inquiry.pieces,
        pallets: inquiry.pallets,
        weight_lbs: inquiry.weight_lbs,
        volume_cbm: inquiry.volume_cbm,
        container_type: inquiry.container_type,
        shipment_type: inquiry.shipment_type,
        service_type: pricing.service_type,
        ocean_freight_rate: pricing.ocean_freight,
        origin_charges: pricing.origin_charges,
        destination_charges: pricing.destination_charges,
        inland_transport: pricing.inland_transport,
        customs_clearance: pricing.customs_clearance,
        fuel_surcharge: pricing.fuel_surcharge,
        subtotal: pricing.subtotal,
        total_amount: pricing.total,
        currency: 'USD',
        quote_valid_from: new Date().toISOString().split('T')[0],
        quote_valid_until: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        quote_status: 'draft'
      })
      .select()
      .single();

    if (quoteError) throw quoteError;

    // 6. Update inquiry
    await supabaseAdmin
      .from('quote_inquiries')
      .update({
        quote_generated: true,
        quote_generated_at: new Date().toISOString(),
        quote_id: quote.id,
        inquiry_status: 'quoted'
      })
      .eq('id', inquiry_id);

    return NextResponse.json({
      success: true,
      quote_id: quote.id,
      quote_number: quote.quote_number,
      total_amount: pricing.total
    });

  } catch (error: any) {
    console.error('Quote generation error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

function calculateMockRates(inquiry: any, tmsConfig: any) {
  const rates = {
    service_type: 'Door-to-Door',
    ocean_freight: 0,
    origin_charges: 150,
    destination_charges: 250,
    inland_transport: 800,
    customs_clearance: 350,
    fuel_surcharge: 0,
    subtotal: 0,
    total: 0
  };

  if (inquiry.shipment_type === 'LCL') {
    const volume = inquiry.volume_cbm || (inquiry.pallets || 1) * 1.5;
    rates.ocean_freight = volume * 45;
  } else {
    rates.ocean_freight = 3500; // FCL default
  }

  rates.fuel_surcharge = rates.ocean_freight * 0.10;
  rates.subtotal = rates.ocean_freight + rates.origin_charges + rates.destination_charges + 
                   rates.inland_transport + rates.customs_clearance + rates.fuel_surcharge;

  const markup = tmsConfig?.markup_percentage || 15;
  rates.total = rates.subtotal * (1 + markup / 100);

  return rates;
}









