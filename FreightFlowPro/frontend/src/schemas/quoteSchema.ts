import { z } from 'zod';

export const customerServiceSchema = z.object({
    customerId: z.string().min(1, 'Customer is required'),
    customerName: z.string().min(1, 'Customer name is required'),
    serviceType: z.enum(['port_drayage', 'transload', 'OTR', 'LTL']),
});

export const locationSchema = z.object({
    origin: z.object({
        address: z.string().min(1, 'Origin address is required'),
        city: z.string().min(1, 'City is required'),
        state: z.string().min(2, 'State is required'),
        zip: z.string().min(5, 'Zip code is required'),
        country: z.string().default('USA'),
        portCode: z.string().optional(),
    }),
    destination: z.object({
        address: z.string().min(1, 'Destination address is required'),
        city: z.string().min(1, 'City is required'),
        state: z.string().min(2, 'State is required'),
        zip: z.string().min(5, 'Zip code is required'),
        country: z.string().default('USA'),
    }),
    pickupDate: z.string().min(1, 'Pickup date is required'),
    deliveryDate: z.string().optional(),
});

export const cargoSchema = z.object({
    containerSize: z.enum(['20', '40', '40HC', '45']),
    containerType: z.enum(['dry', 'reefer', 'flat_rack', 'open_top', 'tank']),
    weight: z.number().min(1, 'Weight is required'),
    commodity: z.string().min(1, 'Commodity is required'),
    isHazmat: z.boolean().default(false),
    hazmatClass: z.string().optional(),
    specialRequirements: z.array(z.string()).optional(),
});

export const pricingSchema = z.object({
    baseRate: z.number().min(0, 'Base rate must be positive'),
    fuelSurcharge: z.number().min(0),
    chassisFee: z.number().min(0),
    portCongestionFee: z.number().min(0),
    tolls: z.number().min(0),
    customLineItems: z.array(z.object({
        id: z.string(),
        description: z.string(),
        quantity: z.number(),
        unitPrice: z.number(),
        total: z.number(),
    })).optional(),
    marginPercent: z.number().min(0).max(100),
});

export const quoteWizardSchema = z.object({
    ...customerServiceSchema.shape,
    ...locationSchema.shape,
    ...cargoSchema.shape,
    ...pricingSchema.shape,
});

export type QuoteWizardData = z.infer<typeof quoteWizardSchema>;
