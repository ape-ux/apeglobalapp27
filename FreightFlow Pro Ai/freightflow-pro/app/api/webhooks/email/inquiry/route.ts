import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import Anthropic from '@anthropic-ai/sdk';

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(req: NextRequest) {
  try {
    const emailData = await req.json();
    
    // In a real scenario, we'd get the tenant_id from a header or config
    // For this demo/implementation, we'll use a default or find it by inbound email
    const inboundEmail = emailData.to?.[0]?.email || emailData.to || '';
    
    // Find tenant config
    const { data: config } = await supabaseAdmin
      .from('email_service_config')
      .select('tenant_id')
      .eq('inbound_email_address', inboundEmail)
      .single();
      
    const tenant_id = config?.tenant_id || '00000000-0000-0000-0000-000000000000';

    const from_email = emailData.from_email || emailData.from || '';
    const from_name = emailData.from_name || '';
    const subject = emailData.subject || '';
    const body_text = emailData.text || '';
    const body_html = emailData.html || '';
    const message_id = emailData.message_id || `msg_${Date.now()}`;

    // 1. Store raw inquiry
    const { data: inquiry, error: insertError } = await supabaseAdmin
      .from('quote_inquiries')
      .insert({
        tenant_id,
        email_message_id: message_id,
        from_email,
        from_name,
        subject,
        email_body_text: body_text,
        email_body_html: body_html,
        inquiry_status: 'received'
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // 2. Parse email with AI
    let parsedData: any = { confidence_score: 0 };
    try {
      const prompt = `
        You are an expert freight forwarder assistant. Parse this shipping inquiry email and extract key information.

        Email Content:
        ${body_text}

        Extract and return ONLY a JSON object with these fields:
        {
          "origin": "city or port name",
          "origin_country": "country",
          "destination": "city or port name",
          "destination_country": "country",
          "commodity": "type of cargo",
          "shipment_type": "LCL or FCL or Air",
          "pieces": number or null,
          "pallets": number or null,
          "weight": number in lbs or null,
          "container_type": "20GP or 40GP or 40HC or null",
          "urgency": "urgent or standard or economy",
          "special_requirements": "any special notes",
          "confidence_score": 0-100 (how confident you are in the extraction)
        }

        Return ONLY valid JSON, no other text.
      `;

      if (process.env.ANTHROPIC_API_KEY) {
        const msg = await anthropic.messages.create({
          model: "claude-3-5-sonnet-20240620",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        });

        const content = msg.content[0].type === 'text' ? msg.content[0].text : '';
        const jsonStr = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        parsedData = JSON.parse(jsonStr);
      }
    } catch (aiError) {
      console.error('AI parsing failed:', aiError);
    }

    // 3. Try to match customer
    const { data: customer } = await supabaseAdmin
      .from('companies')
      .select('id')
      .eq('email', from_email)
      .single();

    // 4. Update inquiry with parsed data
    await supabaseAdmin
      .from('quote_inquiries')
      .update({
        ai_parsed: true,
        ai_parsed_at: new Date().toISOString(),
        ai_confidence_score: parsedData.confidence_score,
        origin_location: parsedData.origin,
        destination_location: parsedData.destination,
        commodity_type: parsedData.commodity,
        pieces: parsedData.pieces,
        pallets: parsedData.pallets,
        weight_lbs: parsedData.weight,
        shipment_type: parsedData.shipment_type || 'LCL',
        customer_id: customer?.id || null,
        customer_matched_at: customer ? new Date().toISOString() : null,
        inquiry_status: 'parsed',
        ai_response_payload: parsedData
      })
      .eq('id', inquiry.id);

    // 5. Auto-generate quote if confidence is high
    if (parsedData.confidence_score >= 70) {
      // Trigger quote generation (could be an internal function call or a queue)
      // For now, we'll return the inquiry_id so the client/caller knows it's being processed
    }

    return NextResponse.json({
      success: true,
      inquiry_id: inquiry.id,
      message: 'Email inquiry received and processed'
    });

  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}









