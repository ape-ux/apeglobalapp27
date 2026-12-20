import React, { useState } from 'react';

const LTL_FTL_Widget = () => {
  const [formData, setFormData] = useState({
    serviceType: 'LTL',
    origin: '',
    destination: '',
    pickupDate: '',
    weight: '',
    pieces: '',
    length: '',
    width: '',
    height: '',
    freightClass: '',
    commodity: '',
    accessorials: [],
    stackable: true
  });

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);

  const accessorialOptions = [
    'Liftgate Pickup',
    'Liftgate Delivery',
    'Residential Pickup',
    'Residential Delivery',
    'Inside Pickup',
    'Inside Delivery',
    'Limited Access',
    'Trade Show',
    'Construction Site'
  ];

  const freightClasses = [
    { value: '50', label: 'Class 50 (>50 lbs/ft³)' },
    { value: '55', label: 'Class 55 (35-50 lbs/ft³)' },
    { value: '60', label: 'Class 60 (30-35 lbs/ft³)' },
    { value: '65', label: 'Class 65 (22.5-30 lbs/ft³)' },
    { value: '70', label: 'Class 70 (15-22.5 lbs/ft³)' },
    { value: '77.5', label: 'Class 77.5 (13.5-15 lbs/ft³)' },
    { value: '85', label: 'Class 85 (12-13.5 lbs/ft³)' },
    { value: '92.5', label: 'Class 92.5 (10.5-12 lbs/ft³)' },
    { value: '100', label: 'Class 100 (9-10.5 lbs/ft³)' },
    { value: '110', label: 'Class 110 (8-9 lbs/ft³)' },
    { value: '125', label: 'Class 125 (7-8 lbs/ft³)' },
    { value: '150', label: 'Class 150 (6-7 lbs/ft³)' },
    { value: '175', label: 'Class 175 (5-6 lbs/ft³)' },
    { value: '200', label: 'Class 200 (4-5 lbs/ft³)' },
    { value: '250', label: 'Class 250 (3-4 lbs/ft³)' },
    { value: '300', label: 'Class 300 (2-3 lbs/ft³)' },
    { value: '400', label: 'Class 400 (1-2 lbs/ft³)' },
    { value: '500', label: 'Class 500 (<1 lb/ft³)' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAccessorialToggle = (accessorial) => {
    setFormData(prev => ({
      ...prev,
      accessorials: prev.accessorials.includes(accessorial)
        ? prev.accessorials.filter(a => a !== accessorial)
        : [...prev.accessorials, accessorial]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setQuote({
        service: formData.serviceType,
        rate: (Math.random() * 1000 + 500).toFixed(2),
        transit: Math.floor(Math.random() * 5 + 2),
        carrier: 'Sample Carrier'
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <div style={{
      fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
      maxWidth: '900px',
      margin: '0 auto',
      padding: '40px 20px',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      minHeight: '100vh'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Mono:wght@700&display=swap');
        
        .truck-widget input,
        .truck-widget select,
        .truck-widget textarea {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .truck-widget input:focus,
        .truck-widget select:focus,
        .truck-widget textarea:focus {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(245, 158, 11, 0.15);
        }
        
        .accessorial-chip {
          transition: all 0.2s ease;
        }
        
        .accessorial-chip:hover {
          transform: translateY(-2px);
        }
        
        .submit-btn {
          position: relative;
          overflow: hidden;
        }
        
        .submit-btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transition: left 0.5s;
        }
        
        .submit-btn:hover::before {
          left: 100%;
        }
        
        .quote-card {
          animation: slideUp 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .spinner {
          border: 3px solid rgba(245, 158, 11, 0.3);
          border-top-color: #f59e0b;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="truck-widget">
        {/* Header */}
        <div style={{
          marginBottom: '40px',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            padding: '8px 20px',
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: '20px',
            marginBottom: '16px'
          }}>
            <span style={{
              fontFamily: '"Space Mono", monospace',
              fontSize: '12px',
              fontWeight: '700',
              color: '#f59e0b',
              textTransform: 'uppercase',
              letterSpacing: '2px'
            }}>🚚 Land Freight</span>
          </div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '700',
            color: '#ffffff',
            margin: '0 0 12px 0',
            lineHeight: '1.2'
          }}>LTL / FTL Quote</h1>
          <p style={{
            fontSize: '18px',
            color: '#94a3b8',
            margin: '0'
          }}>Get instant rates for truckload shipments</p>
        </div>

        {/* Service Type Toggle */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '32px',
          background: '#1e293b',
          padding: '6px',
          borderRadius: '12px'
        }}>
          {['LTL', 'FTL'].map((type) => (
            <button
              key={type}
              onClick={() => setFormData(prev => ({ ...prev, serviceType: type }))}
              style={{
                flex: 1,
                padding: '16px',
                border: 'none',
                borderRadius: '8px',
                background: formData.serviceType === type ? '#f59e0b' : 'transparent',
                color: formData.serviceType === type ? '#0f172a' : '#cbd5e1',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {type === 'LTL' ? 'Less Than Truckload' : 'Full Truckload'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Location Section */}
          <div style={{
            background: '#1e293b',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #334155'
          }}>
            <h3 style={{
              color: '#f59e0b',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '24px'
            }}>Route Details</h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Origin ZIP/City
                </label>
                <input
                  type="text"
                  name="origin"
                  value={formData.origin}
                  onChange={handleInputChange}
                  placeholder="e.g., 90210 or Los Angeles, CA"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
              
              <div>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Destination ZIP/City
                </label>
                <input
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleInputChange}
                  placeholder="e.g., 10001 or New York, NY"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                Pickup Date
              </label>
              <input
                type="date"
                name="pickupDate"
                value={formData.pickupDate}
                onChange={handleInputChange}
                required
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  background: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '15px',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Freight Details */}
          <div style={{
            background: '#1e293b',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #334155'
          }}>
            <h3 style={{
              color: '#f59e0b',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '24px'
            }}>Freight Specifications</h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Weight (lbs)
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="2000"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
              
              <div>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Pieces
                </label>
                <input
                  type="number"
                  name="pieces"
                  value={formData.pieces}
                  onChange={handleInputChange}
                  placeholder="4"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Freight Class
                </label>
                <select
                  name="freightClass"
                  value={formData.freightClass}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                >
                  <option value="">Select Class</option>
                  {freightClasses.map(fc => (
                    <option key={fc.value} value={fc.value}>{fc.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Length (in)
                </label>
                <input
                  type="number"
                  name="length"
                  value={formData.length}
                  onChange={handleInputChange}
                  placeholder="48"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
              
              <div>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Width (in)
                </label>
                <input
                  type="number"
                  name="width"
                  value={formData.width}
                  onChange={handleInputChange}
                  placeholder="40"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Height (in)
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder="48"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ color: '#cbd5e1', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                Commodity Description
              </label>
              <input
                type="text"
                name="commodity"
                value={formData.commodity}
                onChange={handleInputChange}
                placeholder="e.g., Electronics, Furniture, Auto Parts"
                required
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  background: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '15px',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Accessorials */}
          <div style={{
            background: '#1e293b',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #334155'
          }}>
            <h3 style={{
              color: '#f59e0b',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '16px'
            }}>Additional Services</h3>
            
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              {accessorialOptions.map((acc) => (
                <button
                  key={acc}
                  type="button"
                  onClick={() => handleAccessorialToggle(acc)}
                  className="accessorial-chip"
                  style={{
                    padding: '10px 18px',
                    background: formData.accessorials.includes(acc) ? '#f59e0b' : '#0f172a',
                    border: '1px solid',
                    borderColor: formData.accessorials.includes(acc) ? '#f59e0b' : '#334155',
                    borderRadius: '20px',
                    color: formData.accessorials.includes(acc) ? '#0f172a' : '#cbd5e1',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  {formData.accessorials.includes(acc) ? '✓ ' : ''}{acc}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="submit-btn"
            style={{
              width: '100%',
              padding: '18px',
              background: loading ? '#64748b' : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              border: 'none',
              borderRadius: '12px',
              color: '#ffffff',
              fontSize: '18px',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px'
            }}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                Calculating Rate...
              </>
            ) : (
              <>
                Get Instant Quote
                <span style={{ fontSize: '20px' }}>→</span>
              </>
            )}
          </button>
        </form>

        {/* Quote Result */}
        {quote && (
          <div className="quote-card" style={{
            marginTop: '32px',
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            borderRadius: '16px',
            padding: '32px',
            color: '#0f172a'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{
                fontSize: '24px',
                fontWeight: '700',
                margin: 0
              }}>Your {quote.service} Quote</h3>
              <div style={{
                fontSize: '36px',
                fontWeight: '700',
                fontFamily: '"Space Mono", monospace'
              }}>${quote.rate}</div>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
              paddingTop: '20px',
              borderTop: '2px solid rgba(15, 23, 42, 0.2)'
            }}>
              <div>
                <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '4px' }}>Transit Time</div>
                <div style={{ fontSize: '20px', fontWeight: '700' }}>{quote.transit} Business Days</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', opacity: 0.8', marginBottom: '4px' }}>Carrier</div>
                <div style={{ fontSize: '20px', fontWeight: '700' }}>{quote.carrier}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LTL_FTL_Widget;
