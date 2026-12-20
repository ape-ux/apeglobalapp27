# 🚗 Door Delivery Inquiry & Quote System

Automated door delivery quote generation system with TAI integration, STG cost calculation, and customer portal.

-----

## 📋 System Overview

This comprehensive system automatically:

1. ✉️ Receives door delivery inquiries via email
2. 📍 Geocodes delivery locations and finds nearest STG facility
3. 💰 Generates quotes using TAI Cloud API
4. 📂 Creates files in TAI system
5. 🧮 Calculates total costs (Ocean + Inland + STG + IPI)
6. 📧 Sends professional quotes to customers and internal team
7. 🌐 Provides customer portal for quote tracking
8. ✅ Handles quote acceptance workflow

-----

## 🏗️ Architecture

```
┌─────────────────┐
│  Email Inquiry  │
│   (Customer)    │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│   Email Parser Webhook  │
│   (SendGrid/Mailgun)    │
└────────┬────────────────┘
         │
         ▼
┌──────────────────────────────┐
│      Xano Backend            │
│  ┌────────────────────────┐  │
│  │  Parse Email Content   │  │
│  └──────────┬─────────────┘  │
│             ▼                │
│  ┌────────────────────────┐  │
│  │  Geocode ZIP → Coords  │  │
│  └──────────┬─────────────┘  │
│             ▼                │
│  ┌────────────────────────┐  │
│  │  Find Closest STG      │  │
│  └──────────┬─────────────┘  │
│             ▼                │
│  ┌────────────────────────┐  │
│  │  Get TAI Quote         │  │
│  │  Create TAI File       │  │
│  └──────────┬─────────────┘  │
│             ▼                │
│  ┌────────────────────────┐  │
│  │  Calculate Total Costs │  │
│  │  (STG + IPI)           │  │
│  └──────────┬─────────────┘  │
│             ▼                │
│  ┌────────────────────────┐  │
│  │  Save to Database      │  │
│  └──────────┬─────────────┘  │
│             ▼                │
│  ┌────────────────────────┐  │
│  │  Send Email Responses  │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
         │
         ├──────────────────┐
         ▼                  ▼
┌─────────────────┐  ┌──────────────────┐
│    Customer     │  │  Internal Team   │
│  (Quote Email)  │  │  equotes@amass   │
└─────────────────┘  └──────────────────┘
         │
         ▼
┌─────────────────────────┐
│   Customer Portal       │
│   (React/TypeScript)    │
│   - Track Quote         │
│   - Accept/Reject       │
│   - View Details        │
└─────────────────────────┘
```

-----

## 📦 Project Files

### Core Backend (Xano)

- **door_delivery_inquiry_system.md** - Complete XanoScript implementation
  - Email parsing functions
  - TAI API integration
  - Cost calculation logic
  - Email sending functions
  - Main orchestration workflow
- **database_setup.sql** - Database schema and sample data
  - `shipments` table structure
  - `stg_locations` table with 40+ locations
  - `ipi_costs` table with fee structure
  - Indexes for performance
  - Sample queries
- **additional_api_endpoints.md** - Customer-facing API endpoints
  - `/api/search_quotes` - Quote lookup
  - `/api/accept_quote` - Quote acceptance
  - `/api/reject_quote` - Quote rejection
  - `/api/quote_stats` - Analytics (admin)
  - `/api/update_quote` - Quote editing (admin)

### Frontend

- **QuoteTracker.tsx** - React customer portal component
  - Quote search by shipment ID, email, or VIN
  - Detailed quote view
  - Quote acceptance workflow
  - Cost breakdown display
  - Responsive design with Tailwind CSS

### Documentation

- **implementation_guide.md** - Step-by-step setup instructions
  - Phase-by-phase implementation
  - Testing procedures
  - Troubleshooting guide
  - Performance optimization
  - Security considerations

-----

## 🚀 Quick Start

### Prerequisites

- Xano account (paid plan recommended)
- Google Maps API key (Geocoding API enabled)
- TAI Cloud API access
- Email service (SendGrid, Mailgun, or similar)
- Domain for email forwarding (optional but recommended)

### Setup (45 minutes)

1. **Database Setup** (15 min)
   ```bash
   # In Xano, create tables from database_setup.sql
   - Create shipments table
   - Create stg_locations table
   - Create ipi_costs table
   - Import sample data
   ```

2. **Environment Variables** (5 min)
   ```
   GOOGLE_MAPS_API_KEY=your_key_here
   TAI_API_KEY=your_tai_key
   TAI_BASE_URL=https://api.taicloud.com
   EMAIL_SERVICE_URL=https://api.sendgrid.com/v3/mail/send
   EMAIL_SERVICE_API_KEY=your_sendgrid_key
   ```

3. **Create Xano Functions** (20 min)
   - Copy functions from door_delivery_inquiry_system.md
   - Create in order: utilities → API integrations → business logic
   - Create main endpoint: `/api/parse_delivery_inquiry`

4. **Email Webhook** (10 min)
   - Set up email forwarding to parse@yourdomain.com
   - Configure webhook in SendGrid/Mailgun
   - Point to Xano endpoint
   - Test with sample email

5. **Customer Portal** (optional)
   - Deploy QuoteTracker.tsx component
   - Configure API endpoints in component
   - Add to your website

-----

## 📧 Email Format

Send inquiries to your configured email address:

```
To: quotes@yourdomain.com
Subject: Door Delivery Quote Request

Name: John Smith
Email: john.smith@example.com
Phone: (555) 123-4567

Vehicle Details:
Year: 2020
Make: Toyota
Model: Camry
VIN: 4T1B11HK1LU123456
Type: Sedan

Delivery Information:
Address: 123 Main Street
City: Los Angeles
Zip Code: 90001

Please provide a quote for door delivery.
```

**System automatically:**

- Parses all details
- Geocodes ZIP code
- Finds nearest STG facility (LAX-LB01 for 90001)
- Gets TAI quote for LAX port
- Calculates STG + IPI costs
- Sends quote to customer
- Sends copy to equotes@amass-amb.com
- Creates shipment record with unique ID

-----

## 💡 Key Features

### Intelligent Location Routing

- Geocodes delivery ZIP codes to precise coordinates
- Finds closest STG facility using Haversine formula
- Automatically selects LAX or NYC port based on STG location
- Calculates accurate inland transport costs

### TAI Integration

- Real-time quote generation via TAI Cloud API
- Automatic file creation in TAI system
- Reference linking between systems
- RORO (Roll-on/Roll-off) service support

### Cost Calculation

- **Ocean Freight**: From TAI quote
- **Inland Transport**: From TAI quote
- **STG (Storage)**: Based on facility and estimated days
- **IPI (Import Processing)**: Based on vehicle type and port
- **Total**: Automatic calculation with breakdown

### Professional Quotes

- Branded HTML email templates
- Detailed cost breakdown
- 30-day validity period
- Shipment and TAI file numbers
- Delivery and vehicle information
- Call-to-action buttons

### Customer Portal

- Search by shipment ID, email, or VIN
- View complete quote details
- Accept/reject quotes online
- Mobile-responsive design
- Real-time status updates

-----

## 📊 Database Structure

### Shipments Table

Primary table storing all quote requests and details:

- Customer information
- Vehicle details
- Delivery location (geocoded)
- STG facility assignment
- Cost breakdown
- TAI integration data
- Quote status tracking

### STG Locations Table

40+ storage facilities across USA:

- **West Coast (LAX)**: CA, NV, AZ (18 locations)
- **East Coast (NYC)**: NY, NJ, CT, PA, MA, MD, DC (22 locations)
- Each with coordinates, rates, free days

### IPI Costs Table

Import processing fees by:

- Port (LAX vs NYC)
- Vehicle type (sedan, SUV, truck, etc.)
- Current rates: $95-$195

-----

## 🔧 API Endpoints

### Public Endpoints

```
GET  /api/search_quotes?shipment_id=DLV-xxx
POST /api/accept_quote
POST /api/reject_quote
```

### Webhook Endpoint

```
POST /api/parse_delivery_inquiry
```

### Admin Endpoints (Auth Required)

```
GET  /api/quote_stats?date_from=2024-01-01
PUT  /api/update_quote
```

-----

## 🧪 Testing

### Test Email Processing

```bash
# Send test email or use Xano test panel
curl -X POST "https://your-instance.xano.io/api/parse_delivery_inquiry" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "test@example.com",
    "text_body": "Name: Test User\nEmail: test@example.com\nZip Code: 90001\nYear: 2020\nMake: Toyota\nModel: Camry\nVIN: 4T1B11HK1LU123456"
  }'
```

### Expected Result

- ✅ Email parsed successfully
- ✅ ZIP 90001 geocoded to LA coordinates
- ✅ Closest STG: LAX-LB01 (Long Beach)
- ✅ TAI quote generated
- ✅ TAI file created
- ✅ Costs calculated (Ocean + Inland + STG + IPI)
- ✅ Emails sent to customer and equotes@amass-amb.com
- ✅ Database record created with shipment ID

-----

## 📈 Performance

### Response Times

- Email to quote generation: < 10 seconds
- Quote lookup: < 500ms
- Quote acceptance: < 1 second

### Optimization Features

- Geocoding result caching (24 hours)
- STG location caching (1 hour)
- Database indexes on key fields
- Efficient distance calculations
- Batch processing support (optional)

-----

## 🔐 Security

### Implemented

- ✅ Input sanitization
- ✅ VIN format validation
- ✅ ZIP code regex validation
- ✅ API key environment variables
- ✅ HTTPS only
- ✅ Error handling & logging

### Recommended

- Rate limiting (100 requests/hour per IP)
- Authentication for admin endpoints
- CAPTCHA for customer portal
- Regular API key rotation
- Data encryption at rest
- GDPR/CCPA compliance

-----

## 🎯 Customization

### Adjust STG Rates

```sql
UPDATE stg_locations
SET daily_storage_rate = 30.00
WHERE location_code = 'LAX-LB01';
```

### Add New STG Location

```sql
INSERT INTO stg_locations (
  location_code, location_name, city, state,
  lat, lng, port_affiliation, daily_storage_rate
) VALUES (
  'LAX-NEW01', 'New Facility', 'Sacramento', 'CA',
  38.5816, -121.4944, 'LAX', 22.00
);
```

### Update IPI Fees

```sql
UPDATE ipi_costs
SET base_ipi_fee = 135.00
WHERE port = 'LAX' AND vehicle_type = 'sedan';
```

### Modify Email Template

Edit `sendQuoteEmail` function in Xano to customize HTML/text

-----

## 📱 Mobile Support

The customer portal (QuoteTracker.tsx) is fully responsive:

- ✅ Mobile-first design
- ✅ Touch-friendly buttons
- ✅ Readable on small screens
- ✅ Fast loading times
- ✅ Progressive web app ready

-----

## 🔄 Workflow States

```
PENDING → SENT → ACCEPTED
   ↓               ↓
REJECTED ← ← ← ← ← ┘
```

### Status Transitions

- **PENDING**: Quote created, not yet sent
- **SENT**: Email sent to customer
- **ACCEPTED**: Customer accepted quote
- **REJECTED**: Customer declined quote

-----

## 📞 Support & Notifications

### Customer Emails

- Initial quote (with 30-day validity)
- Quote acceptance confirmation
- Follow-up if quote updated

### Internal Emails

- Copy of customer quote to equotes@amass-amb.com
- Quote acceptance alerts (with $ amount in subject)
- Quote rejection notifications (with reason)
- Error notifications

-----

## 🚧 Future Enhancements

### Phase 2 Ideas

- [ ] Multi-vehicle quotes in single email
- [ ] PDF quote generation & attachment
- [ ] SMS notifications via Twilio
- [ ] Dynamic port selection (cheapest quote)
- [ ] Payment integration (Stripe/PayPal)
- [ ] Booking confirmation workflow
- [ ] Shipment tracking portal
- [ ] Customer accounts & history
- [ ] Admin dashboard with analytics
- [ ] WhatsApp integration
- [ ] AI-powered email parsing (Claude API)
- [ ] Automated follow-up sequences

### Advanced Features

- [ ] Multi-language support
- [ ] Currency conversion
- [ ] Insurance quotes
- [ ] Customs clearance integration
- [ ] Document upload (title, registration)
- [ ] Photo upload (vehicle condition)
- [ ] Calendar integration (pickup scheduling)
- [ ] Live chat support

-----

## 📚 Documentation

- `door_delivery_inquiry_system.md` - Technical implementation
- `database_setup.sql` - Database schema & data
- `additional_api_endpoints.md` - API reference
- `implementation_guide.md` - Setup & deployment
- `QuoteTracker.tsx` - Frontend component
- This overview - System summary

-----

## 🤝 Contributing

To extend this system:

1. **Add new STG locations** - Update database_setup.sql
2. **Modify cost structure** - Update calculation functions
3. **Enhance email templates** - Edit sendQuoteEmail function
4. **Add analytics** - Create new reporting endpoints
5. **Improve UI** - Customize QuoteTracker.tsx

-----

## ⚡ Quick Commands

```bash
# Test email parsing
curl -X POST "https://YOUR_INSTANCE.xano.io/api/parse_delivery_inquiry" \
  -H "Content-Type: application/json" \
  -d @test_email.json

# Search for quote
curl "https://YOUR_INSTANCE.xano.io/api/search_quotes?email=customer@example.com"

# Get stats (last 30 days)
curl "https://YOUR_INSTANCE.xano.io/api/quote_stats" \
  -H "Authorization: Bearer YOUR_KEY"
```

-----

## 🎉 Success Metrics

Once deployed, track:

- **Quote Volume**: Daily/weekly inquiries processed
- **Response Time**: Seconds from email to quote sent
- **Acceptance Rate**: % of sent quotes that are accepted
- **Average Quote Value**: Revenue per quote
- **Port Distribution**: LAX vs NYC routing
- **Top Vehicle Types**: Most common vehicles
- **Geographic Coverage**: Top delivery cities

-----

## 💪 Why This System Rocks

1. **Fully Automated** - Zero manual quote generation
2. **Instant Response** - Quotes in seconds, not hours
3. **Accurate Pricing** - Real-time TAI rates + precise costs
4. **Professional** - Branded, detailed quote emails
5. **Customer-Friendly** - Online portal for tracking
6. **Scalable** - Handles unlimited volume
7. **Integrated** - Connects email → TAI → database → customer
8. **Extensible** - Easy to add features and customize

-----

## 🙏 Credits

Built with:

- **Xano** - Backend & database
- **TAI Cloud** - Freight quotes & file management
- **Google Maps** - Geocoding
- **SendGrid** - Email delivery
- **React** - Customer portal
- **Tailwind CSS** - UI styling

-----

## 📧 Contact

Questions or issues?
Email: equotes@amass-amb.com

-----

**Ready to revolutionize your door delivery quotes?** Follow the implementation guide and launch in under an hour! 🚀
