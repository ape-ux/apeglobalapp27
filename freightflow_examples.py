import os
from datetime import date, timedelta
from freightflow_rates_client import (
    FreightFlowRatesClient,
    Address,
    Commodity,
    Stop,
    ShipmentRequest,
    StopType,
    ShipmentType,
    ServiceLevel,
    WeightUnit,
    DimensionUnit,
    TrailerType,
    quick_rate,
    FreightFlowAPIError,
    ValidationError
)

# =============================================================================
# CONFIGURATION
# =============================================================================

# Set your API key here or use environment variable
API_KEY = os.environ.get("FREIGHTFLOW_API_KEY", "your_api_key_here")


# =============================================================================
# EXAMPLE 1: Basic Rate Quote
# =============================================================================

def example_basic_rate():
    """
    Simple rate quote with minimal information
    """
    print("\n" + "="*60)
    print("EXAMPLE 1: Basic Rate Quote")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    # Create a simple commodity
    commodity = Commodity(
        description="General Merchandise",
        weight=500,
        quantity=1,
        length=48,
        width=40,
        height=48,
        freight_class="85",
        package_type="PLT"
    )
    
    # Get rate quotes
    try:
        response = client.get_rate(
            origin_zip="10001",      # New York, NY
            destination_zip="90210", # Beverly Hills, CA
            commodities=[commodity],
            pickup_date=date.today() + timedelta(days=2)
        )
        
        print(f"Quote ID: {response.get('quote_id')}")
        print(f"Status: {response.get('status')}")
        print("\nAvailable Quotes:")
        
        for quote in response.get('quotes', []):
            print(f"  - {quote.get('carrier')}: ${quote.get('total')}")
            
    except FreightFlowAPIError as e:
        print(f"Error: {e.message}")


# =============================================================================
# EXAMPLE 2: Quick Rate (One-liner)
# =============================================================================

def example_quick_rate():
    """
    Fastest way to get a rate quote
    """
    print("\n" + "="*60)
    print("EXAMPLE 2: Quick Rate Quote")
    print("="*60)
    
    try:
        response = quick_rate(
            api_key=API_KEY,
            origin_zip="33139",       # Miami Beach, FL
            destination_zip="77001",  # Houston, TX
            weight=1200,
            dimensions=(48, 48, 60)   # Length x Width x Height
        )
        
        print(f"Response: {response}")
        
    except FreightFlowAPIError as e:
        print(f"Error: {e.message}")


# =============================================================================
# EXAMPLE 3: Multi-Item Shipment
# =============================================================================

def example_multi_item_shipment():
    """
    Rate quote with multiple commodities
    """
    print("\n" + "="*60)
    print("EXAMPLE 3: Multi-Item Shipment")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    # Multiple commodities
    commodities = [
        Commodity(
            description="Electronic Equipment",
            weight=350,
            quantity=2,
            length=48,
            width=40,
            height=36,
            freight_class="92.5",
            package_type="PLT"
        ),
        Commodity(
            description="Machine Parts",
            weight=800,
            quantity=1,
            length=60,
            width=48,
            height=48,
            freight_class="70",
            package_type="CRT"
        ),
        Commodity(
            description="Office Supplies",
            weight=200,
            quantity=4,
            length=24,
            width=24,
            height=24,
            freight_class="100",
            package_type="BOX"
        )
    ]
    
    try:
        response = client.get_rate(
            origin_zip="07102",       # Newark, NJ
            destination_zip="30301",  # Atlanta, GA
            commodities=commodities,
            accessorial_codes=["LFGT", "NOTIFICATION"],  # Liftgate, delivery notification
            service_level=ServiceLevel.STANDARD
        )
        
        print(f"Total items: {len(commodities)}")
        print(f"Total weight: {sum(c.weight * c.quantity for c in commodities)} lbs")
        print(f"Response: {response}")
        
    except FreightFlowAPIError as e:
        print(f"Error: {e.message}")


# =============================================================================
# EXAMPLE 4: Determine Freight Class
# =============================================================================

def example_freight_class():
    """
    Calculate freight class from dimensions
    """
    print("\n" + "="*60)
    print("EXAMPLE 4: Freight Class Determination")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    # Test different density scenarios
    test_cases = [
        {"length": 48, "width": 40, "height": 48, "weight": 2000},  # High density
        {"length": 48, "width": 40, "height": 48, "weight": 500},   # Medium density
        {"length": 48, "width": 40, "height": 72, "weight": 150},   # Low density
    ]
    
    print("\nDensity-Based Freight Class Examples:")
    print("-" * 50)
    
    for case in test_cases:
        # Calculate density locally
        density = client.calculate_density(
            case["length"], case["width"], case["height"], case["weight"]
        )
        local_class = client.calculate_freight_class_local(density)
        
        print(f"\nDimensions: {case['length']}L x {case['width']}W x {case['height']}H")
        print(f"Weight: {case['weight']} lbs")
        print(f"Density: {density:.2f} PCF")
        print(f"Freight Class: {local_class}")
        
        # Also call API for comparison
        try:
            api_result = client.determine_freight_class(
                case["length"], case["width"], case["height"], case["weight"]
            )
            print(f"API Result: {api_result}")
        except FreightFlowAPIError as e:
            print(f"API Error: {e.message}")


# =============================================================================
# EXAMPLE 5: Create Full Shipment
# =============================================================================

def example_create_shipment():
    """
    Create a complete shipment with all details
    """
    print("\n" + "="*60)
    print("EXAMPLE 5: Create Full Shipment")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    # Define origin address (pickup)
    origin_address = Address(
        company_name="Amass Global Network",
        street_address="123 Shipping Lane",
        city="Newark",
        state="NJ",
        zip_code="07102",
        country="US",
        contact_name="John Smith",
        phone="555-123-4567"
    )
    
    # Define destination address (delivery)
    destination_address = Address(
        company_name="ABC Distribution Center",
        street_address="456 Warehouse Blvd",
        city="Los Angeles",
        state="CA",
        zip_code="90001",
        country="US",
        contact_name="Jane Doe",
        phone="555-987-6543"
    )
    
    # Create stops
    pickup = Stop(
        stop_type=StopType.PICKUP,
        address=origin_address,
        appointment_date=date.today() + timedelta(days=3),
        appointment_time_start="08:00",
        appointment_time_end="12:00",
        special_instructions="Dock available. Call 30 min before arrival.",
        reference_numbers=["PO-12345", "REF-ABC"]
    )
    
    delivery = Stop(
        stop_type=StopType.DELIVERY,
        address=destination_address,
        appointment_date=date.today() + timedelta(days=7),
        appointment_time_start="14:00",
        appointment_time_end="18:00",
        special_instructions="Limited access - schedule appointment required."
    )
    
    # Define commodities
    commodities = [
        Commodity(
            description="Industrial Equipment",
            weight=1500,
            quantity=1,
            length=48,
            width=48,
            height=60,
            freight_class="70",
            nmfc_code="123456-02",
            package_type="PLT",
            is_hazmat=False
        )
    ]
    
    # Billing address
    bill_to = Address(
        company_name="Amass Global Network",
        street_address="789 Corporate Dr",
        city="Miami",
        state="FL",
        zip_code="33139",
        country="US"
    )
    
    # Create shipment request
    shipment_request = ShipmentRequest(
        stops=[pickup, delivery],
        commodities=commodities,
        shipment_type=ShipmentType.LTL,
        service_level=ServiceLevel.STANDARD,
        accessorial_codes=["LFGT", "NOTIFICATION", "INSIDE"],
        customer_reference_number="AGN-2024-001234",
        bill_to_address=bill_to,
        special_instructions="Handle with care - fragile equipment"
    )
    
    # Validate before sending
    errors = shipment_request.validate()
    if errors:
        print("Validation errors:")
        for err in errors:
            print(f"  - {err}")
        return
    
    print("Shipment request validated successfully!")
    print(f"\nOrigin: {origin_address.city}, {origin_address.state}")
    print(f"Destination: {destination_address.city}, {destination_address.state}")
    print(f"Total weight: {sum(c.weight * c.quantity for c in commodities)} lbs")
    print(f"Reference: {shipment_request.customer_reference_number}")
    
    # Create shipment (uncomment to actually create)
    # try:
    #     result = client.create_shipment(shipment_request)
    #     print(f"\nShipment created!")
    #     print(f"Shipment ID: {result.get('shipment_id')}")
    #     print(f"Status: {result.get('status')}")
    # except FreightFlowAPIError as e:
    #     print(f"Error: {e.message}")


# =============================================================================
# EXAMPLE 6: Get Shipment Details
# =============================================================================

def example_get_shipment():
    """
    Retrieve shipment details and tracking
    """
    print("\n" + "="*60)
    print("EXAMPLE 6: Get Shipment Details")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    shipment_id = "SHP-TEST-123456"  # Replace with actual ID
    
    try:
        shipment = client.get_shipment(shipment_id)
        
        current = shipment.get('current', {})
        print(f"\nShipment ID: {current.get('shipment_id')}")
        print(f"Status: {current.get('shipment_status')}")
        print(f"Origin: {current.get('origin_zip')}")
        print(f"Destination: {current.get('destination_zip')}")
        
        if current.get('bill_of_lading_url'):
            print(f"BOL: {current.get('bill_of_lading_url')}")
        
        # Show history
        history = shipment.get('shipments', [])
        if history:
            print(f"\nStatus History ({len(history)} events):")
            for event in history[-5:]:  # Last 5 events
                print(f"  - {event.get('shipment_status')} at {event.get('created_at')}")
                
    except FreightFlowAPIError as e:
        print(f"Error: {e.message}")


# =============================================================================
# EXAMPLE 7: Get Accessorials
# =============================================================================

def example_accessorials():
    """
    List available accessorial services
    """
    print("\n" + "="*60)
    print("EXAMPLE 7: Available Accessorials")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    try:
        accessorials = client.get_accessorials()
        
        print("\nAvailable Accessorial Services:")
        print("-" * 40)
        
        if isinstance(accessorials, list):
            for acc in accessorials:
                code = acc.get('code', acc.get('id', 'N/A'))
                desc = acc.get('description', acc.get('name', 'N/A'))
                print(f"  {code}: {desc}")
        else:
            print(f"Response: {accessorials}")
            
    except FreightFlowAPIError as e:
        print(f"Error: {e.message}")


# =============================================================================
# EXAMPLE 8: ZIP Code Autocomplete
# =============================================================================

def example_zip_autocomplete():
    """
    Use ZIP code autocomplete
    """
    print("\n" + "="*60)
    print("EXAMPLE 8: ZIP Code Autocomplete")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    queries = ["1000", "9021", "Miami", "Los Ang"]
    
    for query in queries:
        try:
            result = client.zip_code_autocomplete(query)
            print(f"\nQuery: '{query}'")
            print(f"Results: {result}")
        except FreightFlowAPIError as e:
            print(f"Query '{query}' - Error: {e.message}")


# =============================================================================
# EXAMPLE 9: Error Handling
# =============================================================================

def example_error_handling():
    """
    Demonstrate proper error handling
    """
    print("\n" + "="*60)
    print("EXAMPLE 9: Error Handling")
    print("="*60)
    
    # Test with invalid API key
    bad_client = FreightFlowRatesClient("invalid_key_12345")
    
    print("\nTesting invalid API key...")
    try:
        bad_client.get_accessorials()
    except FreightFlowAPIError as e:
        print(f"Caught error: {type(e).__name__}")
        print(f"Message: {e.message}")
        print(f"Status code: {e.status_code}")
    
    # Test validation error
    print("\nTesting validation error...")
    client = FreightFlowRatesClient(API_KEY)
    
    bad_address = Address(
        city="",           # Invalid - empty
        state="X",         # Invalid - not 2 chars
        zip_code="1234"    # Invalid - not 5 digits
    )
    
    errors = bad_address.validate()
    print(f"Address validation errors: {errors}")
    
    # Test shipment validation
    print("\nTesting shipment validation...")
    bad_shipment = ShipmentRequest(
        stops=[],         # Invalid - no stops
        commodities=[]    # Invalid - no commodities
    )
    
    errors = bad_shipment.validate()
    print(f"Shipment validation errors: {errors}")


# =============================================================================
# EXAMPLE 10: Start Quote Session
# =============================================================================

def example_start_quote():
    """
    Start a quote session with coordinates
    """
    print("\n" + "="*60)
    print("EXAMPLE 10: Start Quote Session")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    # NYC coordinates
    origin_coords = "40.7128,-74.0060"
    # LA coordinates
    destination_coords = "34.0522,-118.2437"
    
    try:
        result = client.start_quote(
            origin_lat_long=origin_coords,
            destination_lat_long=destination_coords,
            items=3
        )
        
        print(f"Quote session started")
        print(f"Result: {result}")
        
    except FreightFlowAPIError as e:
        print(f"Error: {e.message}")


# =============================================================================
# EXAMPLE 11: Health Check
# =============================================================================

def example_health_check():
    """
    Check API health status
    """
    print("\n" + "="*60)
    print("EXAMPLE 11: API Health Check")
    print("="*60)
    
    client = FreightFlowRatesClient(API_KEY)
    
    is_healthy = client.health_check()
    
    if is_healthy:
        print("✓ API is healthy and responding")
    else:
        print("✗ API health check failed")


# =============================================================================
# RUN ALL EXAMPLES
# =============================================================================

def run_all_examples():
    """Run all examples"""
    print("\n" + "="*60)
    print("FREIGHTFLOW PRO - API CLIENT EXAMPLES")
    print("="*60)
    
    # Comment out examples you don't want to run
    example_health_check()
    example_basic_rate()
    example_quick_rate()
    example_multi_item_shipment()
    example_freight_class()
    example_create_shipment()
    # example_get_shipment()  # Needs real shipment ID
    example_accessorials()
    example_zip_autocomplete()
    example_error_handling()
    example_start_quote()
    
    print("\n" + "="*60)
    print("ALL EXAMPLES COMPLETED")
    print("="*60)


if __name__ == "__main__":
    run_all_examples()
