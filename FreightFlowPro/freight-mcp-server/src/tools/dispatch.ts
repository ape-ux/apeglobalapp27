import { Tool } from '@modelcontextprotocol/sdk/types.js';

export const dispatchTools: Tool[] = [
    {
        name: 'create_dispatch',
        description: 'Create a dispatch/shipment from an accepted quote',
        inputSchema: {
            type: 'object',
            properties: {
                quote_id: { type: 'string' },
                carrier_id: { type: 'string' },
                container_number: { type: 'string' },
                pickup_appointment: { type: 'string', format: 'date-time' },
                delivery_appointment: { type: 'string', format: 'date-time' }
            },
            required: ['quote_id', 'carrier_id']
        }
    },

    {
        name: 'update_dispatch_status',
        description: 'Update the status of a dispatch',
        inputSchema: {
            type: 'object',
            properties: {
                dispatch_id: { type: 'string' },
                status: {
                    type: 'string',
                    enum: ['pending', 'dispatched', 'at_pickup', 'in_transit',
                        'at_delivery', 'delivered', 'completed', 'cancelled']
                },
                location: {
                    type: 'object',
                    properties: {
                        lat: { type: 'number' },
                        lng: { type: 'number' },
                        address: { type: 'string' }
                    }
                },
                notes: { type: 'string' }
            },
            required: ['dispatch_id', 'status']
        }
    },

    {
        name: 'get_dispatch_board',
        description: 'Get the dispatch board showing all active shipments',
        inputSchema: {
            type: 'object',
            properties: {
                date: { type: 'string', format: 'date' },
                view: { type: 'string', enum: ['day', 'week', 'month'] },
                carrier_id: { type: 'string' },
                status_filter: { type: 'array', items: { type: 'string' } }
            }
        }
    },

    {
        name: 'optimize_route',
        description: 'Optimize route for multi-stop deliveries',
        inputSchema: {
            type: 'object',
            properties: {
                dispatch_ids: { type: 'array', items: { type: 'string' } },
                start_location: { type: 'object' },
                end_location: { type: 'object' },
                constraints: {
                    type: 'object',
                    properties: {
                        appointment_windows: { type: 'boolean' },
                        driver_hours: { type: 'number' },
                        avoid_tolls: { type: 'boolean' }
                    }
                }
            },
            required: ['dispatch_ids']
        }
    }
];
