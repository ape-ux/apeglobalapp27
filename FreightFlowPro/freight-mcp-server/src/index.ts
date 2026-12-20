import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { quoteTools, dispatchTools, analyticsTools } from './tools/index.js';
import { XanoClient } from './clients/xano.js';
import { SupabaseClient } from './clients/supabase.js';
import dotenv from 'dotenv';

dotenv.config();

const server = new Server(
    { name: 'freightflow-mcp', version: '1.0.0' },
    { capabilities: { tools: {}, resources: {} } }
);

const xano = new XanoClient(process.env.XANO_API_URL, process.env.XANO_API_KEY);
const supabase = new SupabaseClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// List all available tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [...quoteTools, ...dispatchTools, ...analyticsTools]
}));

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    switch (name) {
        case 'create_freight_quote':
            return await handleCreateQuote(args);
        case 'get_carrier_rates':
            return await handleGetCarrierRates(args);
        case 'recommend_carrier':
            return await handleRecommendCarrier(args);
        case 'create_dispatch':
            return await handleCreateDispatch(args);
        case 'update_dispatch_status':
            return await handleUpdateDispatchStatus(args);
        case 'get_dispatch_board':
            return await handleGetDispatchBoard(args);
        case 'get_gross_profit_report':
            return await handleGrossProfitReport(args);
        default:
            throw new Error(`Unknown tool: ${name}`);
    }
});

// Tool Handlers
async function handleCreateQuote(args: any) {
    // Calculate distance
    const distance = await getGoogleMapsDistance(args.origin, args.destination);

    // Get base rates
    const rates = await xano.post('/api/v1/quotes/calculate', {
        ...args,
        distance_miles: distance.miles
    });

    // Create quote in database
    const quote = await supabase
        .from('quotes')
        .insert({
            quote_number: generateQuoteNumber(),
            customer_id: args.customer_id,
            origin: args.origin,
            destination: args.destination,
            container_info: args.container,
            pickup_date: args.pickup_date,
            rates: rates,
            status: 'draft'
        })
        .select()
        .single();

    return {
        content: [{
            type: 'text',
            text: JSON.stringify({
                success: true,
                quote_id: quote.data.id,
                quote_number: quote.data.quote_number,
                estimated_rate: rates.total,
                distance_miles: distance.miles,
                transit_days: Math.ceil(distance.miles / 500) + 1
            }, null, 2)
        }]
    };
}

async function handleRecommendCarrier(args: any) {
    // Get quote details
    const quote = await supabase
        .from('quotes')
        .select('*, carrier_quotes')
        .eq('id', args.quote_id)
        .single();

    // Get carrier performance data
    const carrierPerformance = await supabase
        .from('carrier_performance_view')
        .select('*');

    // Build recommendation using Claude (Mocked for now)
    const analysis = {
        topChoice: 'Mock Carrier',
        reasoning: 'Best price and reliability',
        alternatives: [],
        risks: [],
        potentialSavings: 0
    };

    return {
        content: [{
            type: 'text',
            text: JSON.stringify({
                recommendation: analysis.topChoice,
                reasoning: analysis.reasoning,
                alternatives: analysis.alternatives,
                risk_factors: analysis.risks,
                savings_opportunity: analysis.potentialSavings
            }, null, 2)
        }]
    };
}

// Placeholder handlers
async function handleGetCarrierRates(args: any) { return { content: [{ type: 'text', text: 'Not implemented' }] }; }
async function handleCreateDispatch(args: any) { return { content: [{ type: 'text', text: 'Not implemented' }] }; }
async function handleUpdateDispatchStatus(args: any) { return { content: [{ type: 'text', text: 'Not implemented' }] }; }
async function handleGetDispatchBoard(args: any) { return { content: [{ type: 'text', text: 'Not implemented' }] }; }
async function handleGrossProfitReport(args: any) { return { content: [{ type: 'text', text: 'Not implemented' }] }; }

// Helpers
async function getGoogleMapsDistance(origin: any, destination: any) {
    return { miles: 100 }; // Mock
}

function generateQuoteNumber() {
    return 'Q-' + Date.now();
}

// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('FreightFlow MCP Server running');
}

main().catch(console.error);
