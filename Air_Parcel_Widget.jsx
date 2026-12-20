import React, { useState } from 'react';

const Air_Parcel_Widget = () => {
  const [formData, setFormData] = useState({
    serviceType: 'Air',
    serviceLevel: 'Express',
    origin: '',
    destination: '',
    shipDate: '',
    packageType: 'Box',
    pieces: '1',
    weight: '',
    length: '',
    width: '',
    height: '',
    declaredValue: '',
    commodity: '',
    requiresInsurance: false,
    signatureRequired: false,
    saturdayDelivery: false
  });

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);

  const airServiceLevels = [
    { value: 'Express', label: 'Express', transit: '1-2 days', icon: '⚡' },
    { value: 'Priority', label: 'Priority', transit: '2-3 days', icon: '🚀' },
    { value: 'Economy', label: 'Economy', transit: '5-7 days', icon: '📦' }
  ];

  const parcelCarriers = [
    { value: 'FedEx', label: 'FedEx', services: ['Overnight', 'Priority', 'Ground'] },
    { value: 'UPS', label: 'UPS', services: ['Next Day', '2nd Day', 'Ground'] },
    { value: 'DHL', label: 'DHL', services: ['Express', 'Economy'] },
    { value: 'USPS', label: 'USPS', services: ['Priority', 'Express'] }
  ];

  const packageTypes = [
    { value: 'Box', label: 'Box', icon: '📦' },
    { value: 'Envelope', label: 'Envelope', icon: '📨' },
    { value: 'Pak', label: 'Pak', icon: '📋' },
    { value: 'Tube', label: 'Tube', icon: '📜' },
    { value: 'Pallet', label: 'Pallet', icon: '🏗️' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const isAir = formData.serviceType === 'Air';
      setQuote({
        service: formData.serviceType,
        level: formData.serviceLevel,
        rate: (Math.random() * (isAir ? 500 : 100) + (isAir ? 300 : 20)).toFixed(2),
        transit: isAir 
          ? airServiceLevels.find(s => s.value === formData.serviceLevel)?.transit 
          : '2-5 days',
        carrier: isAir ? 'Air Cargo Carrier' : 'Express Parcel Service'
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <div style={{
      fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
      maxWidth: '900px',
      margin: '0 auto',
      padding: '40px 20px',
      background: 'linear-gradient(135deg, #581c87 0%, #7e22ce 100%)',
      minHeight: '100vh'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Bebas+Neue&display=swap');
        
        .air-widget input,
        .air-widget select,
        .air-widget textarea {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .air-widget input:focus,
        .air-widget select:focus,
        .air-widget textarea:focus {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(168, 85, 247, 0.15);
        }
        
        .service-card {
          transition: all 0.3s ease;
          cursor: pointer;
          position: relative;
        }
        
        .service-card::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 12px;
          padding: 2px;
          background: linear-gradient(135deg, #a855f7, #ec4899);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.3s;
        }
        
        .service-card:hover::before {
          opacity: 1;
        }
        
        .service-card:hover {
          transform: translateY(-4px) scale(1.02);
        }
        
        .package-option {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        
        .package-option:hover {
          transform: scale(1.05);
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
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          transition: left 0.7s;
        }
        
        .submit-btn:hover::before {
          left: 100%;
        }
        
        .quote-card {
          animation: fadeInScale 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        .spinner {
          border: 3px solid rgba(168, 85, 247, 0.3);
          border-top-color: #a855f7;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .checkbox-custom {
          appearance: none;
          width: 20px;
          height: 20px;
          border: 2px solid #6b21a8;
          border-radius: 4px;
          background: #2e1065;
          cursor: pointer;
          position: relative;
          transition: all 0.2s;
        }
        
        .checkbox-custom:checked {
          background: #a855f7;
          border-color: #a855f7;
        }
        
        .checkbox-custom:checked::after {
          content: '✓';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: #581c87;
          font-weight: 700;
          font-size: 14px;
        }
      `}</style>

      <div className="air-widget">
        {/* Header */}
        <div style={{
          marginBottom: '40px',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            padding: '8px 20px',
            background: 'rgba(168, 85, 247, 0.15)',
            border: '1px solid rgba(168, 85, 247, 0.4)',
            borderRadius: '20px',
            marginBottom: '16px'
          }}>
            <span style={{
              fontFamily: '"Bebas Neue", sans-serif',
              fontSize: '13px',
              fontWeight: '400',
              color: '#e9d5ff',
              textTransform: 'uppercase',
              letterSpacing: '3px'
            }}>✈️ Express Delivery</span>
          </div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '800',
            color: '#ffffff',
            margin: '0 0 12px 0',
            lineHeight: '1.2'
          }}>Air / Parcel Quote</h1>
          <p style={{
            fontSize: '18px',
            color: '#e9d5ff',
            margin: '0'
          }}>Lightning-fast shipping worldwide</p>
        </div>

        {/* Service Type Toggle */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '32px',
          background: '#6b21a8',
          padding: '6px',
          borderRadius: '12px'
        }}>
          {['Air', 'Parcel'].map((type) => (
            <button
              key={type}
              onClick={() => setFormData(prev => ({ ...prev, serviceType: type }))}
              style={{
                flex: 1,
                padding: '16px',
                border: 'none',
                borderRadius: '8px',
                background: formData.serviceType === type ? 'linear-gradient(135deg, #a855f7, #ec4899)' : 'transparent',
                color: '#ffffff',
                fontSize: '16px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {type === 'Air' ? 'Air Freight' : 'Express Parcel'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Service Level Selection */}
          {formData.serviceType === 'Air' && (
            <div style={{
              background: '#6b21a8',
              borderRadius: '16px',
              padding: '32px',
              marginBottom: '24px',
              border: '1px solid #7e22ce'
            }}>
              <h3 style={{
                color: '#e9d5ff',
                fontSize: '14px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                marginBottom: '24px'
              }}>Service Level</h3>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '16px'
              }}>
                {airServiceLevels.map((service) => (
                  <div
                    key={service.value}
                    onClick={() => setFormData(prev => ({ ...prev, serviceLevel: service.value }))}
                    className="service-card"
                    style={{
                      padding: '24px',
                      background: formData.serviceLevel === service.value 
                        ? 'linear-gradient(135deg, #a855f7, #ec4899)' 
                        : '#2e1065',
                      border: '2px solid',
                      borderColor: formData.serviceLevel === service.value ? 'transparent' : '#581c87',
                      borderRadius: '12px',
                      textAlign: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontSize: '36px', marginBottom: '12px' }}>{service.icon}</div>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      color: '#ffffff',
                      marginBottom: '4px'
                    }}>
                      {service.label}
                    </div>
                    <div style={{
                      fontSize: '13px',
                      color: formData.serviceLevel === service.value ? '#fce7f3' : '#c084fc',
                      fontWeight: '500'
                    }}>
                      {service.transit}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Package Type */}
          <div style={{
            background: '#6b21a8',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #7e22ce'
          }}>
            <h3 style={{
              color: '#e9d5ff',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '24px'
            }}>Package Type</h3>
            
            <div style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              {packageTypes.map((pkg) => (
                <button
                  key={pkg.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, packageType: pkg.value }))}
                  className="package-option"
                  style={{
                    padding: '12px 20px',
                    background: formData.packageType === pkg.value ? '#a855f7' : '#2e1065',
                    border: '2px solid',
                    borderColor: formData.packageType === pkg.value ? '#a855f7' : '#581c87',
                    borderRadius: '10px',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <span>{pkg.icon}</span>
                  {pkg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shipping Details */}
          <div style={{
            background: '#6b21a8',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #7e22ce'
          }}>
            <h3 style={{
              color: '#e9d5ff',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '24px'
            }}>Shipping Details</h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Origin (City, Country)
                </label>
                <input
                  type="text"
                  name="origin"
                  value={formData.origin}
                  onChange={handleInputChange}
                  placeholder="e.g., Miami, USA"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
              
              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Destination (City, Country)
                </label>
                <input
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleInputChange}
                  placeholder="e.g., London, UK"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Ship Date
                </label>
                <input
                  type="date"
                  name="shipDate"
                  value={formData.shipDate}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Number of Pieces
                </label>
                <input
                  type="number"
                  name="pieces"
                  value={formData.pieces}
                  onChange={handleInputChange}
                  placeholder="1"
                  required
                  min="1"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Dimensions & Weight */}
          <div style={{
            background: '#6b21a8',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #7e22ce'
          }}>
            <h3 style={{
              color: '#e9d5ff',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '24px'
            }}>Dimensions & Weight</h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '16px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Length (in)
                </label>
                <input
                  type="number"
                  name="length"
                  value={formData.length}
                  onChange={handleInputChange}
                  placeholder="12"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Width (in)
                </label>
                <input
                  type="number"
                  name="width"
                  value={formData.width}
                  onChange={handleInputChange}
                  placeholder="10"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Height (in)
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder="8"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Weight (lbs)
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="5"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px'
            }}>
              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Commodity Description
                </label>
                <input
                  type="text"
                  name="commodity"
                  value={formData.commodity}
                  onChange={handleInputChange}
                  placeholder="e.g., Documents, Electronics"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#e9d5ff', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Declared Value (USD)
                </label>
                <input
                  type="number"
                  name="declaredValue"
                  value={formData.declaredValue}
                  onChange={handleInputChange}
                  placeholder="500"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#2e1065',
                    border: '1px solid #581c87',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Additional Options */}
          <div style={{
            background: '#6b21a8',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #7e22ce'
          }}>
            <h3 style={{
              color: '#e9d5ff',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '20px'
            }}>Additional Options</h3>
            
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                color: '#e9d5ff',
                fontSize: '15px',
                fontWeight: '500'
              }}>
                <input
                  type="checkbox"
                  name="requiresInsurance"
                  checked={formData.requiresInsurance}
                  onChange={handleInputChange}
                  className="checkbox-custom"
                />
                Requires Additional Insurance
              </label>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                color: '#e9d5ff',
                fontSize: '15px',
                fontWeight: '500'
              }}>
                <input
                  type="checkbox"
                  name="signatureRequired"
                  checked={formData.signatureRequired}
                  onChange={handleInputChange}
                  className="checkbox-custom"
                />
                Signature Required
              </label>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                color: '#e9d5ff',
                fontSize: '15px',
                fontWeight: '500'
              }}>
                <input
                  type="checkbox"
                  name="saturdayDelivery"
                  checked={formData.saturdayDelivery}
                  onChange={handleInputChange}
                  className="checkbox-custom"
                />
                Saturday Delivery
              </label>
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
              background: loading ? '#64748b' : 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
              border: 'none',
              borderRadius: '12px',
              color: '#ffffff',
              fontSize: '18px',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              position: 'relative'
            }}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                Calculating Rates...
              </>
            ) : (
              <>
                Get Express Quote
                <span style={{ fontSize: '20px' }}>✈️</span>
              </>
            )}
          </button>
        </form>

        {/* Quote Result */}
        {quote && (
          <div className="quote-card" style={{
            marginTop: '32px',
            background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
            borderRadius: '16px',
            padding: '32px',
            color: '#ffffff'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <div>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '800',
                  margin: '0 0 4px 0'
                }}>Your {quote.service} Quote</h3>
                <div style={{
                  fontSize: '14px',
                  opacity: 0.9,
                  fontWeight: '500'
                }}>{quote.level}</div>
              </div>
              <div style={{
                fontSize: '36px',
                fontWeight: '800',
                fontFamily: '"Bebas Neue", sans-serif',
                letterSpacing: '1px'
              }}>${quote.rate}</div>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
              paddingTop: '20px',
              borderTop: '2px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div>
                <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '4px', fontWeight: '500' }}>
                  Transit Time
                </div>
                <div style={{ fontSize: '20px', fontWeight: '700' }}>{quote.transit}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', opacity: 0.8', marginBottom: '4px', fontWeight: '500' }}>
                  Carrier
                </div>
                <div style={{ fontSize: '20px', fontWeight: '700' }}>{quote.carrier}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Air_Parcel_Widget;
