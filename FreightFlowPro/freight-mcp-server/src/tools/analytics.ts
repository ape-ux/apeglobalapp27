import { Tool } from '@modelcontextprotocol/sdk/types.js';

export const analyticsTools: Tool[] = [
    {
        name: 'get_gross_profit_report',
        description: 'Generate gross profit report for a date range',
        inputSchema: {
            type: 'object',
            properties: {
                start_date: { type: 'string', format: 'date' },
                end_date: { type: 'string', format: 'date' },
                group_by: { type: 'string', enum: ['customer', 'carrier', 'lane', 'day', 'week', 'month'] },
                location: { type: 'string', enum: ['NYC', 'LAX', 'ALL'] }
            },
            required: ['start_date', 'end_date']
        }
    },

    {
        name: 'analyze_lane_performance',
        description: 'Analyze performance metrics for a specific lane',
        inputSchema: {
            type: 'object',
            properties: {
                origin_region: { type: 'string' },
                destination_region: { type: 'string' },
                time_period_days: { type: 'number', default: 90 }
            },
            required: ['origin_region', 'destination_region']
        }
    },

    {
        name: 'get_carrier_scorecard',
        description: 'Get performance scorecard for a carrier',
        inputSchema: {
            type: 'object',
            properties: {
                carrier_id: { type: 'string' },
                time_period_days: { type: 'number', default: 90 }
            },
            required: ['carrier_id']
        }
    }
];
