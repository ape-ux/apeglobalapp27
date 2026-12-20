import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const STG_API_BASE_URL = 'https://prodapi.stgusa.com/validation';

interface ContainerArrival {
  hbl?: string;
  mbl?: string;
  container_number?: string;
  company_name?: string;
  inland_location?: string;
  terminal?: string;
  vessel_name?: string;
  vessel_eta?: string;
  inland_eta?: string;
  lfd?: string;
  pick_up_date?: string;
  arrival_status?: string;
  cargo_description?: string;
  pieces?: number;
  weight_lbs?: number;
  cbm?: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get API keys and initialize Supabase client
    const stgApiKey = Deno.env.get('STG_VALIDATION_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!stgApiKey) {
      console.error('STG_VALIDATION_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'STG API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Supabase credentials not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'Supabase not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const {
      action,
      customerCode,
      cfsCode,
      hbl,
      mbl,
      containerNumber,
      userId,
      syncToDatabase = true,
    } = await req.json();

    console.log('Arrival tracking request:', {
      action,
      customerCode,
      cfsCode,
      hbl,
      mbl,
      containerNumber,
      userId,
      syncToDatabase,
    });

    let stgData: any = null;
    let endpoint = '';

    // Determine which STG API endpoint to call
    switch (action) {
      case 'syncAllContainers':
        if (!customerCode) {
          return new Response(
            JSON.stringify({ success: false, error: 'customerCode required for syncAllContainers' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        endpoint = `/allcontainers/${customerCode}`;
        break;

      case 'syncContainersByCFS':
        if (!customerCode || !cfsCode) {
          return new Response(
            JSON.stringify({ success: false, error: 'customerCode and cfsCode required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        endpoint = `/allcontainerswcfs/${customerCode}/${cfsCode}`;
        break;

      case 'syncByHBL':
        if (!hbl) {
          return new Response(
            JSON.stringify({ success: false, error: 'hbl required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        endpoint = `/hbl/${hbl}`;
        break;

      case 'syncByMBL':
        if (!mbl) {
          return new Response(
            JSON.stringify({ success: false, error: 'mbl required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        endpoint = `/mbl/${mbl}`;
        break;

      case 'syncByContainer':
        if (!containerNumber) {
          return new Response(
            JSON.stringify({ success: false, error: 'containerNumber required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        endpoint = `/container/${containerNumber}`;
        break;

      case 'getUrgentContainers':
        // Query database directly for urgent containers
        const { data: urgentContainers, error: urgentError } = await supabase
          .rpc('get_urgent_containers', { days_threshold: 3 });

        if (urgentError) {
          console.error('Error fetching urgent containers:', urgentError);
          return new Response(
            JSON.stringify({ success: false, error: urgentError.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: urgentContainers }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      case 'getDispatchAlerts':
        // Get unresolved dispatch alerts
        const { data: alerts, error: alertsError } = await supabase
          .from('dispatch_alerts')
          .select(`
            *,
            container_arrival:container_arrivals(*)
          `)
          .eq('resolved', false)
          .order('priority', { ascending: false })
          .order('created_at', { ascending: false });

        if (alertsError) {
          console.error('Error fetching dispatch alerts:', alertsError);
          return new Response(
            JSON.stringify({ success: false, error: alertsError.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: alerts }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      case 'getNotifications':
        if (!userId) {
          return new Response(
            JSON.stringify({ success: false, error: 'userId required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { data: notifications, error: notifError } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(50);

        if (notifError) {
          console.error('Error fetching notifications:', notifError);
          return new Response(
            JSON.stringify({ success: false, error: notifError.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: notifications }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      case 'markNotificationRead':
        const { notificationId } = await req.json();
        if (!notificationId) {
          return new Response(
            JSON.stringify({ success: false, error: 'notificationId required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { error: updateError } = await supabase
          .from('notifications')
          .update({ status: 'read', read_at: new Date().toISOString() })
          .eq('id', notificationId);

        if (updateError) {
          return new Response(
            JSON.stringify({ success: false, error: updateError.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      default:
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid action' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }

    // Fetch data from STG API if endpoint is set
    if (endpoint) {
      console.log('Calling STG API:', `${STG_API_BASE_URL}${endpoint}`);

      const stgResponse = await fetch(`${STG_API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'STG-VALIDATION-API-KEY': stgApiKey,
          'Content-Type': 'application/json',
        },
      });

      console.log('STG API response status:', stgResponse.status);

      if (!stgResponse.ok) {
        const errorText = await stgResponse.text();
        console.error('STG API error:', errorText);
        return new Response(
          JSON.stringify({
            success: false,
            error: `STG API request failed with status ${stgResponse.status}`,
            details: errorText,
          }),
          { status: stgResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const responseText = await stgResponse.text();
      if (!responseText || responseText.trim() === '') {
        console.log('STG API returned empty response');
        return new Response(
          JSON.stringify({ success: true, data: [], message: 'No containers found' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      stgData = JSON.parse(responseText);
      console.log('STG API response data count:', Array.isArray(stgData) ? stgData.length : 'single object');

      // Sync to database if requested
      if (syncToDatabase) {
        const containers = Array.isArray(stgData) ? stgData : [stgData];
        const syncResults = await syncContainersToDatabase(supabase, containers, userId);

        return new Response(
          JSON.stringify({
            success: true,
            data: stgData,
            syncResults,
            message: `Synced ${syncResults.synced} containers, ${syncResults.created} created, ${syncResults.updated} updated`,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, data: stgData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Should not reach here
    return new Response(
      JSON.stringify({ success: false, error: 'No valid action performed' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in arrival-tracking-api:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

/**
 * Syncs container data from STG to the container_arrivals table
 */
async function syncContainersToDatabase(
  supabase: any,
  containers: any[],
  userId?: string
): Promise<{ synced: number; created: number; updated: number; errors: any[] }> {
  let created = 0;
  let updated = 0;
  const errors: any[] = [];

  for (const container of containers) {
    try {
      // Map STG fields to our schema
      const containerData: Partial<ContainerArrival> & { user_id?: string; stg_raw_data?: any; stg_last_sync?: string } = {
        hbl: container.HBL || container.hbl,
        mbl: container.MBL || container.mbl,
        container_number: container.CONTAINER_NUMBER || container.containerNumber,
        company_name: container.COMPANY_NAME || container.companyName,
        inland_location: container.INLAND || container.inland,
        terminal: container.TERM || container.terminal,
        vessel_name: container.VESSEL || container.vesselName,
        vessel_eta: parseDate(container.VESSEL_ETA || container.vesselEta),
        inland_eta: parseDate(container.INLAND_ETA || container.inlandEta),
        lfd: parseDate(container.LFD || container.lfd),
        pick_up_date: parseDate(container.PICK_UP_DATE || container.pickUpDate),
        cargo_description: container.CARGO_DESCRIPTION || container.cargoDescription,
        pieces: parseInt(container.PIECES || container.pieces) || null,
        weight_lbs: parseFloat(container.WEIGHT || container.weight) || null,
        cbm: parseFloat(container.CBM || container.cbm) || null,
        user_id: userId,
        stg_raw_data: container,
        stg_last_sync: new Date().toISOString(),
      };

      // Determine arrival status based on available data
      if (containerData.pick_up_date) {
        containerData.arrival_status = 'picked_up';
      } else if (containerData.inland_eta && new Date(containerData.inland_eta) <= new Date()) {
        containerData.arrival_status = 'available_for_pickup';
      } else if (containerData.vessel_eta && new Date(containerData.vessel_eta) <= new Date()) {
        containerData.arrival_status = 'vessel_arrived';
      } else {
        containerData.arrival_status = 'in_transit';
      }

      // Skip if no LFD (required field)
      if (!containerData.lfd) {
        console.warn('Skipping container without LFD:', containerData.hbl || containerData.mbl);
        continue;
      }

      // Check if container already exists (match by HBL, MBL, or container number)
      let existingContainer = null;
      if (containerData.hbl) {
        const { data } = await supabase
          .from('container_arrivals')
          .select('id')
          .eq('hbl', containerData.hbl)
          .limit(1)
          .single();
        existingContainer = data;
      } else if (containerData.mbl) {
        const { data } = await supabase
          .from('container_arrivals')
          .select('id')
          .eq('mbl', containerData.mbl)
          .limit(1)
          .single();
        existingContainer = data;
      } else if (containerData.container_number) {
        const { data } = await supabase
          .from('container_arrivals')
          .select('id')
          .eq('container_number', containerData.container_number)
          .limit(1)
          .single();
        existingContainer = data;
      }

      if (existingContainer) {
        // Update existing container
        const { error } = await supabase
          .from('container_arrivals')
          .update(containerData)
          .eq('id', existingContainer.id);

        if (error) {
          console.error('Error updating container:', error);
          errors.push({ container: containerData, error: error.message });
        } else {
          updated++;
        }
      } else {
        // Create new container
        const { error } = await supabase
          .from('container_arrivals')
          .insert(containerData);

        if (error) {
          console.error('Error creating container:', error);
          errors.push({ container: containerData, error: error.message });
        } else {
          created++;
        }
      }
    } catch (error) {
      console.error('Error processing container:', error);
      errors.push({
        container,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  return {
    synced: created + updated,
    created,
    updated,
    errors,
  };
}

/**
 * Parse date string to YYYY-MM-DD format or null
 */
function parseDate(dateStr: any): string | null {
  if (!dateStr) return null;

  try {
    // Handle various date formats from STG API
    // Example formats: "12/15", "2025-12-15", "DDQ 12588251", etc.

    // Remove "DDQ" or other prefixes
    let cleaned = String(dateStr).replace(/^(DDQ|IMO GOODS)\s*/i, '').trim();

    // Try parsing different formats
    if (/^\d{1,2}\/\d{1,2}$/.test(cleaned)) {
      // Format: "12/15" (assuming current year)
      const [month, day] = cleaned.split('/');
      const year = new Date().getFullYear();
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
      // Format: "2025-12-15" (already in correct format)
      return cleaned;
    } else if (/^\d{1,2}-\w{3}$/.test(cleaned)) {
      // Format: "5-Dec" or "05-Dec"
      const [day, monthStr] = cleaned.split('-');
      const monthMap: { [key: string]: string } = {
        Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
        Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12',
      };
      const month = monthMap[monthStr];
      if (month) {
        const year = new Date().getFullYear();
        return `${year}-${month}-${day.padStart(2, '0')}`;
      }
    }

    // Try standard Date parsing as fallback
    const date = new Date(cleaned);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0];
    }

    return null;
  } catch (error) {
    console.error('Error parsing date:', dateStr, error);
    return null;
  }
}
