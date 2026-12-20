import React, { useState } from 'react';

const LCL_FCL_Widget = () => {
  const [formData, setFormData] = useState({
    serviceType: 'FCL',
    containerType: '20ST',
    origin: '',
    destination: '',
    portOfLoading: '',
    portOfDischarge: '',
    readyDate: '',
    commodity: '',
    hsCode: '',
    weight: '',
    volume: '',
    incoterm: 'FOB',
    cargoValue: '',
    hazmat: false
  });

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);

  const containerTypes = [
    { value: '20ST', label: "20' Standard", icon: '📦' },
    { value: '40ST', label: "40' Standard", icon: '📦📦' },
    { value: '40HC', label: "40' High Cube", icon: '📦📦' },
    { value: '45HC', label: "45' High Cube", icon: '📦📦📦' },
    { value: '20RF', label: "20' Reefer", icon: '❄️' },
    { value: '40RF', label: "40' Reefer", icon: '❄️❄️' }
  ];

  const incoterms = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'];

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
      setQuote({
        service: formData.serviceType,
        container: containerTypes.find(c => c.value === formData.containerType)?.label,
        rate: (Math.random() * 3000 + 2000).toFixed(2),
        transit: Math.floor(Math.random() * 15 + 20),
        carrier: 'Ocean Carrier Line'
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <div style={{
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      maxWidth: '900px',
      margin: '0 auto',
      padding: '40px 20px',
      background: 'linear-gradient(135deg, #0c4a6e 0%, #164e63 100%)',
      minHeight: '100vh'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Rajdhani:wght@700&display=swap');
        
        .ocean-widget input,
        .ocean-widget select,
        .ocean-widget textarea {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .ocean-widget input:focus,
        .ocean-widget select:focus,
        .ocean-widget textarea:focus {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(6, 182, 212, 0.15);
        }
        
        .container-card {
          transition: all 0.3s ease;
          cursor: pointer;
        }
        
        .container-card:hover {
          transform: translateY(-4px);
        }
        
        .wave-animation {
          position: relative;
          overflow: hidden;
        }
        
        .wave-animation::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.1), transparent);
          animation: wave 2s infinite;
        }
        
        @keyframes wave {
          0% { left: -100%; }
          100% { left: 100%; }
        }
        
        .submit-btn {
          position: relative;
          overflow: hidden;
        }
        
        .submit-btn::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        
        .submit-btn:hover::after {
          width: 300px;
          height: 300px;
        }
        
        .quote-card {
          animation: slideUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .spinner {
          border: 3px solid rgba(6, 182, 212, 0.3);
          border-top-color: #06b6d4;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="ocean-widget">
        {/* Header */}
        <div style={{
          marginBottom: '40px',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            padding: '8px 20px',
            background: 'rgba(6, 182, 212, 0.1)',
            border: '1px solid rgba(6, 182, 212, 0.3)',
            borderRadius: '20px',
            marginBottom: '16px'
          }}>
            <span style={{
              fontFamily: '"Rajdhani", sans-serif',
              fontSize: '12px',
              fontWeight: '700',
              color: '#06b6d4',
              textTransform: 'uppercase',
              letterSpacing: '2px'
            }}>🌊 Ocean Freight</span>
          </div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '700',
            color: '#ffffff',
            margin: '0 0 12px 0',
            lineHeight: '1.2'
          }}>LCL / FCL Quote</h1>
          <p style={{
            fontSize: '18px',
            color: '#a5f3fc',
            margin: '0'
          }}>Global container shipping rates in seconds</p>
        </div>

        {/* Service Type Toggle */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '32px',
          background: '#164e63',
          padding: '6px',
          borderRadius: '12px'
        }}>
          {['FCL', 'LCL'].map((type) => (
            <button
              key={type}
              onClick={() => setFormData(prev => ({ ...prev, serviceType: type }))}
              style={{
                flex: 1,
                padding: '16px',
                border: 'none',
                borderRadius: '8px',
                background: formData.serviceType === type ? '#06b6d4' : 'transparent',
                color: formData.serviceType === type ? '#0c4a6e' : '#a5f3fc',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {type === 'FCL' ? 'Full Container Load' : 'Less Than Container'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Container Selection */}
          {formData.serviceType === 'FCL' && (
            <div style={{
              background: '#164e63',
              borderRadius: '16px',
              padding: '32px',
              marginBottom: '24px',
              border: '1px solid #155e75'
            }}>
              <h3 style={{
                color: '#06b6d4',
                fontSize: '14px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                marginBottom: '24px'
              }}>Container Type</h3>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '16px'
              }}>
                {containerTypes.map((container) => (
                  <div
                    key={container.value}
                    onClick={() => setFormData(prev => ({ ...prev, containerType: container.value }))}
                    className="container-card"
                    style={{
                      padding: '20px',
                      background: formData.containerType === container.value ? '#06b6d4' : '#0c4a6e',
                      border: '2px solid',
                      borderColor: formData.containerType === container.value ? '#06b6d4' : '#155e75',
                      borderRadius: '12px',
                      textAlign: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>{container.icon}</div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: formData.containerType === container.value ? '#0c4a6e' : '#a5f3fc'
                    }}>
                      {container.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Route Details */}
          <div style={{
            background: '#164e63',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #155e75'
          }}>
            <h3 style={{
              color: '#06b6d4',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '24px'
            }}>Route & Ports</h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Origin Country/City
                </label>
                <input
                  type="text"
                  name="origin"
                  value={formData.origin}
                  onChange={handleInputChange}
                  placeholder="e.g., Shanghai, China"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
              
              <div>
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Destination Country/City
                </label>
                <input
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleInputChange}
                  placeholder="e.g., Los Angeles, USA"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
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
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Port of Loading (POL)
                </label>
                <input
                  type="text"
                  name="portOfLoading"
                  value={formData.portOfLoading}
                  onChange={handleInputChange}
                  placeholder="e.g., CNSHA (Shanghai)"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
              
              <div>
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Port of Discharge (POD)
                </label>
                <input
                  type="text"
                  name="portOfDischarge"
                  value={formData.portOfDischarge}
                  onChange={handleInputChange}
                  placeholder="e.g., USLAX (Los Angeles)"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                Cargo Ready Date
              </label>
              <input
                type="date"
                name="readyDate"
                value={formData.readyDate}
                onChange={handleInputChange}
                required
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  background: '#0c4a6e',
                  border: '1px solid #155e75',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '15px',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Cargo Details */}
          <div style={{
            background: '#164e63',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            border: '1px solid #155e75'
          }}>
            <h3 style={{
              color: '#06b6d4',
              fontSize: '14px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '24px'
            }}>Cargo Information</h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Commodity Description
                </label>
                <input
                  type="text"
                  name="commodity"
                  value={formData.commodity}
                  onChange={handleInputChange}
                  placeholder="e.g., Electronics, Textiles"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  HS Code (Optional)
                </label>
                <input
                  type="text"
                  name="hsCode"
                  value={formData.hsCode}
                  onChange={handleInputChange}
                  placeholder="e.g., 8471.30"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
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
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Total Weight (kg)
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="15000"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Volume (CBM)
                </label>
                <input
                  type="number"
                  name="volume"
                  value={formData.volume}
                  onChange={handleInputChange}
                  placeholder="25"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Cargo Value (USD)
                </label>
                <input
                  type="number"
                  name="cargoValue"
                  value={formData.cargoValue}
                  onChange={handleInputChange}
                  placeholder="50000"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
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
                <label style={{ color: '#a5f3fc', fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
                  Incoterm
                </label>
                <select
                  name="incoterm"
                  value={formData.incoterm}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: '#0c4a6e',
                    border: '1px solid #155e75',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                >
                  {incoterms.map(term => (
                    <option key={term} value={term}>{term}</option>
                  ))}
                </select>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                paddingBottom: '14px'
              }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                  color: '#a5f3fc',
                  fontSize: '15px',
                  fontWeight: '500'
                }}>
                  <input
                    type="checkbox"
                    name="hazmat"
                    checked={formData.hazmat}
                    onChange={handleInputChange}
                    style={{
                      width: '20px',
                      height: '20px',
                      cursor: 'pointer'
                    }}
                  />
                  Hazardous Materials (DG)
                </label>
              </div>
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
              background: loading ? '#475569' : 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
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
                Fetching Ocean Rates...
              </>
            ) : (
              <>
                Get Instant Quote
                <span style={{ fontSize: '20px' }}>⚓</span>
              </>
            )}
          </button>
        </form>

        {/* Quote Result */}
        {quote && (
          <div className="quote-card" style={{
            marginTop: '32px',
            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
            borderRadius: '16px',
            padding: '32px',
            color: '#0c4a6e'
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
                  fontWeight: '700',
                  margin: '0 0 4px 0'
                }}>Your {quote.service} Quote</h3>
                <div style={{
                  fontSize: '14px',
                  opacity: 0.8
                }}>{quote.container}</div>
              </div>
              <div style={{
                fontSize: '36px',
                fontWeight: '700',
                fontFamily: '"Rajdhani", sans-serif'
              }}>${quote.rate}</div>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
              paddingTop: '20px',
              borderTop: '2px solid rgba(12, 74, 110, 0.2)'
            }}>
              <div>
                <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '4px' }}>Transit Time</div>
                <div style={{ fontSize: '20px', fontWeight: '700' }}>{quote.transit} Days</div>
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

export default LCL_FCL_Widget;
