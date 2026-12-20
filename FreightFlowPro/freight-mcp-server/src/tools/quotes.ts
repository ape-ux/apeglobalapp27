import { Tool } from '@modelcontextprotocol/sdk/types.js';

export const quoteTools: Tool[] = [
    {
        name: 'create_freight_quote',
        description: 'Create a new freight quote with origin, destination, and cargo details',
        inputSchema: {
            type: 'object',
            properties: {
                origin: {
                    type: 'object',
                    properties: {
                        address: { type: 'string' },
                        city: { type: 'string' },
                        state: { type: 'string' },
                        zip: { type: 'string' },
                        port_code: { type: 'string', description: 'Port code if port pickup' }
                    },
                    required: ['city', 'state', 'zip']
                },
                destination: {
                    type: 'object',
                    properties: {
                        address: { type: 'string' },
                        city: { type: 'string' },
                        state: { type: 'string' },
                        zip: { type: 'string' }
                    },
                    required: ['city', 'state', 'zip']
                },
                container: {
                    type: 'object',
                    properties: {
                        size: { type: 'string', enum: ['20ST', '40ST', '40HC', '45HC'] },
                        type: { type: 'string', enum: ['dry', 'reefer', 'open_top', 'flat_rack'] },
                        weight_lbs: { type: 'number' },
                        commodity: { type: 'string' },
                        hazmat: { type: 'boolean' }
                    }
                },
                pickup_date: { type: 'string', format: 'date' },
                customer_id: { type: 'string' }
            },
            required: ['origin', 'destination', 'container']
        }
    },

    {
        name: 'get_carrier_rates',
        description: 'Fetch real-time rates from multiple carriers for a shipment',
        inputSchema: {
            type: 'object',
            properties: {
                quote_id: { type: 'string', description: 'Existing quote ID to get rates for' },
                carriers: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Specific carriers to query, or leave empty for all'
                },
                include_spot: { type: 'boolean', description: 'Include spot market rates' }
            },
            required: ['quote_id']
        }
    },

    {
        name: 'recommend_carrier',
        description: 'Get AI-powered carrier recommendation based on multiple factors',
        inputSchema: {
            type: 'object',
            properties: {
                quote_id: { type: 'string' },
                priority: {
                    type: 'string',
                    enum: ['cost', 'speed', 'reliability', 'balanced'],
                    description: 'Optimization priority'
                },
                constraints: {
                    type: 'object',
                    properties: {
                        max_budget: { type: 'number' },
                        max_transit_days: { type: 'number' },
                        min_carrier_rating: { type: 'number' },
                        required_equipment: { type: 'array', items: { type: 'string' } }
                    }
                }
            },
            required: ['quote_id']
        }
    },

    {
        name: 'search_quotes',
        description: 'Search and filter existing quotes',
        inputSchema: {
            type: 'object',
            properties: {
                customer_name: { type: 'string' },
                status: { type: 'string', enum: ['draft', 'pending', 'accepted', 'expired'] },
                date_from: { type: 'string', format: 'date' },
                date_to: { type: 'string', format: 'date' },
                origin_city: { type: 'string' },
                destination_city: { type: 'string' }
            }
        }
    }
];
