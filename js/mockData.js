const MOCK_SHIPMENTS = [
    {
        id: 'SHP-1001',
        origin: 'Chicago, IL 60601',
        destination: 'Austin, TX 78701',
        status: 'In Transit',
        carrier: 'FedEx Freight',
        weight: '1,200 lbs',
        pickupDate: '2023-11-18',
        deliveryDate: '2023-11-21'
    },
    {
        id: 'SHP-1002',
        origin: 'Miami, FL 33101',
        destination: 'Seattle, WA 98101',
        status: 'Pending Pickup',
        carrier: 'XPO Logistics',
        weight: '850 lbs',
        pickupDate: '2023-11-20',
        deliveryDate: '2023-11-25'
    },
    {
        id: 'SHP-1003',
        origin: 'New York, NY 10001',
        destination: 'Boston, MA 02108',
        status: 'Delivered',
        carrier: 'Estes Express',
        weight: '2,400 lbs',
        pickupDate: '2023-11-15',
        deliveryDate: '2023-11-16'
    }
];

const MOCK_CARRIERS = [
    {
        id: 'c1',
        name: 'FedEx Freight',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/FedEx_Corporation_-_Logo.svg/2560px-FedEx_Corporation_-_Logo.svg.png',
        transitTime: '2 Days',
        price: 450.00,
        rating: 4.8
    },
    {
        id: 'c2',
        name: 'XPO Logistics',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/XPO_Logistics_logo.svg/2560px-XPO_Logistics_logo.svg.png',
        transitTime: '3 Days',
        price: 380.50,
        rating: 4.5
    },
    {
        id: 'c3',
        name: 'Old Dominion',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Old_Dominion_Freight_Line_logo.svg/2560px-Old_Dominion_Freight_Line_logo.svg.png',
        transitTime: '2 Days',
        price: 495.00,
        rating: 4.9
    },
    {
        id: 'c4',
        name: 'YRC Freight',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/YRC_Freight_logo.svg/2560px-YRC_Freight_logo.svg.png',
        transitTime: '4 Days',
        price: 320.00,
        rating: 4.2
    }
];
