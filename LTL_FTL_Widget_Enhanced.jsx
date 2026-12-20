import React, { useState, useEffect } from 'react';

const LTL_FTL_Widget = () => {
  const [unitSystem, setUnitSystem] = useState('imperial'); // imperial or metric
  const [formData, setFormData] = useState({
    serviceType: 'LTL',
    originZip: '',
    originCity: '',
    originState: '',
    destinationZip: '',
    destinationCity: '',
    destinationState: '',
    pickupDate: '',
    originAccessorials: [],
    destinationAccessorials: []
  });

  const [items, setItems] = useState([{
    id: 1,
    weight: '',
    pieces: '',
    length: '',
    width: '',
    height: '',
    freightClass: '',
    commodity: '',
    stackable: true
  }]);

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [zipLoading, setZipLoading] = useState({ origin: false, destination: false });

  const originAccessorialOptions = [
    { code: 'CFS_PU', label: 'CFS Pick Up' },
    { code: 'RES_PU', label: 'Residential' },
    { code: 'LG_PU', label: 'Lift Gate' },
    { code: 'APPT_PU', label: 'Appointment' }
  ];

  const destinationAccessorialOptions = [
    { code: 'CFS_DEL', label: 'CFS Delivery' },
    { code: 'RES_DEL', label: 'Residential' },
    { code: 'LG_DEL', label: 'Lift Gate' },
    { code: 'APPT_DEL', label: 'Appointment' }
  ];

  const freightClasses = [
    { value: '50', label: '50', density: 50 },
    { value: '55', label: '55', density: 42.5 },
    { value: '60', label: '60', density: 32.5 },
    { value: '65', label: '65', density: 26.25 },
    { value: '70', label: '70', density: 18.75 },
    { value: '77.5', label: '77.5', density: 14.25 },
    { value: '85', label: '85', density: 12.75 },
    { value: '92.5', label: '92.5', density: 11.25 },
    { value: '100', label: '100', density: 9.75 },
    { value: '110', label: '110', density: 8.5 },
    { value: '125', label: '125', density: 7.5 },
    { value: '150', label: '150', density: 6.5 },
    { value: '175', label: '175', density: 5.5 },
    { value: '200', label: '200', density: 4.5 },
    { value: '250', label: '250', density: 3.5 },
    { value: '300', label: '300', density: 2.5 },
    { value: '400', label: '400', density: 1.5 },
    { value: '500', label: '500', density: 0.5 }
  ];

  // Unit conversion helpers
  const convertWeight = (value, toMetric) => {
    if (!value) return '';
    return toMetric ? (parseFloat(value) * 0.453592).toFixed(2) : (parseFloat(value) / 0.453592).toFixed(2);
  };

  const convertDimension = (value, toMetric) => {
    if (!value) return '';
    return toMetric ? (parseFloat(value) * 2.54).toFixed(2) : (parseFloat(value) / 2.54).toFixed(2);
  };

  // Calculate freight class based on density
  const calculateFreightClass = (weight, length, width, height, pieces) => {
    if (!weight || !length || !width || !height || !pieces) return '';
    
    let w = parseFloat(weight);
    let l = parseFloat(length);
    let wd = parseFloat(width);
    let h = parseFloat(height);
    let p = parseFloat(pieces);

    // Convert to imperial if metric
    if (unitSystem === 'metric') {
      w = w / 0.453592; // kg to lbs
      l = l / 2.54; // cm to inches
      wd = wd / 2.54;
      h = h / 2.54;
    }

    // Calculate cubic feet per piece, then total
    const cubicInches = l * wd * h * p;
    const cubicFeet = cubicInches / 1728;
    
    if (cubicFeet === 0) return '';
    
    const density = w / cubicFeet; // lbs per cubic foot

    // Find appropriate freight class
    for (const fc of freightClasses) {
      if (density >= fc.density) {
        return fc.value;
      }
    }
    return '500';
  };

  // Auto-update freight class when dimensions change
  useEffect(() => {
    setItems(prevItems => prevItems.map(item => {
      const autoClass = calculateFreightClass(item.weight, item.length, item.width, item.height, item.pieces);
      if (autoClass && !item.manualClass) {
        return { ...item, freightClass: autoClass };
      }
      return item;
    }));
  }, [unitSystem]);

  // ZIP code lookup
  const lookupZip = async (zip, type) => {
    if (zip.length !== 5) return;
    
    setZipLoading(prev => ({ ...prev, [type]: true }));
    
    try {
      const response = await fetch(`https://api.zippopotam.us/us/${zip}`);
      if (response.ok) {
        const data = await response.json();
        const place = data.places[0];
        setFormData(prev => ({
          ...prev,
          [`${type}City`]: place['place name'],
          [`${type}State`]: place['state abbreviation']
        }));
      }
    } catch (error) {
      console.log('ZIP lookup failed');
    } finally {
      setZipLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  // Handle ZIP input changes
  const handleZipChange = (e, type) => {
    const { value } = e.target;
    const cleanValue = value.replace(/\D/g, '').slice(0, 5);
    setFormData(prev => ({ ...prev, [`${type}Zip`]: cleanValue }));
    
    if (cleanValue.length === 5) {
      lookupZip(cleanValue, type);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (id, field, value) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        
        // Auto-calculate freight class if not manually set
        if (['weight', 'length', 'width', 'height', 'pieces'].includes(field)) {
          const autoClass = calculateFreightClass(
            field === 'weight' ? value : updated.weight,
            field === 'length' ? value : updated.length,
            field === 'width' ? value : updated.width,
            field === 'height' ? value : updated.height,
            field === 'pieces' ? value : updated.pieces
          );
          if (autoClass && !updated.manualClass) {
            updated.freightClass = autoClass;
          }
        }
        
        // Mark as manual if user changes freight class directly
        if (field === 'freightClass') {
          updated.manualClass = true;
        }
        
        return updated;
      }
      return item;
    }));
  };

  const addItem = () => {
    const newId = Math.max(...items.map(i => i.id)) + 1;
    setItems(prev => [...prev, {
      id: newId,
      weight: '',
      pieces: '',
      length: '',
      width: '',
      height: '',
      freightClass: '',
      commodity: '',
      stackable: true
    }]);
  };

  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleAccessorialToggle = (code, type) => {
    const field = type === 'origin' ? 'originAccessorials' : 'destinationAccessorials';
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(code)
        ? prev[field].filter(a => a !== code)
        : [...prev[field], code]
    }));
  };

  const toggleUnitSystem = () => {
    const toMetric = unitSystem === 'imperial';
    
    setItems(prev => prev.map(item => ({
      ...item,
      weight: convertWeight(item.weight, toMetric),
      length: convertDimension(item.length, toMetric),
      width: convertDimension(item.width, toMetric),
      height: convertDimension(item.height, toMetric)
    })));
    
    setUnitSystem(toMetric ? 'metric' : 'imperial');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      const totalWeight = items.reduce((sum, item) => sum + (parseFloat(item.weight) || 0), 0);
      setQuote({
        service: formData.serviceType,
        rate: (Math.random() * 1000 + 500).toFixed(2),
        transit: Math.floor(Math.random() * 5 + 2),
        carrier: 'FreightFlow Carrier',
        totalWeight: totalWeight.toFixed(2),
        pieces: items.reduce((sum, item) => sum + (parseInt(item.pieces) || 0), 0)
      });
      setLoading(false);
    }, 1500);
  };

  const weightUnit = unitSystem === 'imperial' ? 'lbs' : 'kg';
  const dimUnit = unitSystem === 'imperial' ? 'in' : 'cm';

  return (
    <div className="font-sans w-full max-w-sm mx-auto p-4 bg-gradient-to-br from-slate-900 to-slate-800 min-h-screen text-xs">
      {/* Header */}
      <div className="mb-4 text-center">
        <div className="inline-block px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full mb-2">
          <span className="font-mono text-[10px] font-bold text-amber-500 uppercase tracking-wider">
            🚚 Land Freight
          </span>
        </div>
        <h1 className="text-xl font-bold text-white mb-1">LTL / FTL Quote</h1>
        <p className="text-slate-400 text-[11px]">Instant truckload rates</p>
      </div>

      {/* Unit Toggle */}
      <div className="flex justify-center mb-4">
        <div className="flex bg-slate-800 rounded-lg p-0.5 border border-slate-700">
          <button
            type="button"
            onClick={() => unitSystem !== 'imperial' && toggleUnitSystem()}
            className={`px-3 py-1.5 rounded-md text-[10px] font-semibold transition-all ${
              unitSystem === 'imperial' ? 'bg-amber-500 text-slate-900' : 'text-slate-400'
            }`}
          >
            Imperial (lbs/in)
          </button>
          <button
            type="button"
            onClick={() => unitSystem !== 'metric' && toggleUnitSystem()}
            className={`px-3 py-1.5 rounded-md text-[10px] font-semibold transition-all ${
              unitSystem === 'metric' ? 'bg-amber-500 text-slate-900' : 'text-slate-400'
            }`}
          >
            Metric (kg/cm)
          </button>
        </div>
      </div>

      {/* Service Type Toggle */}
      <div className="flex gap-2 mb-4 bg-slate-800 p-1 rounded-lg">
        {['LTL', 'FTL'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, serviceType: type }))}
            className={`flex-1 py-2 rounded-md text-[11px] font-semibold transition-all ${
              formData.serviceType === type
                ? 'bg-amber-500 text-slate-900'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {type === 'LTL' ? 'Less Than Truckload' : 'Full Truckload'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Origin Section */}
        <div className="bg-slate-800 rounded-xl p-4 mb-3 border border-slate-700">
          <h3 className="text-amber-500 text-[10px] font-bold uppercase tracking-wider mb-3">
            Origin
          </h3>
          
          <div className="grid grid-cols-3 gap-2 mb-2">
            <div className="col-span-1">
              <label className="text-slate-400 text-[10px] font-medium block mb-1">ZIP</label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.originZip}
                  onChange={(e) => handleZipChange(e, 'origin')}
                  placeholder="90210"
                  required
                  className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                />
                {zipLoading.origin && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
                )}
              </div>
            </div>
            <div className="col-span-1">
              <label className="text-slate-400 text-[10px] font-medium block mb-1">City</label>
              <input
                type="text"
                name="originCity"
                value={formData.originCity}
                onChange={handleInputChange}
                placeholder="City"
                className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
              />
            </div>
            <div className="col-span-1">
              <label className="text-slate-400 text-[10px] font-medium block mb-1">State</label>
              <input
                type="text"
                name="originState"
                value={formData.originState}
                onChange={handleInputChange}
                placeholder="ST"
                maxLength={2}
                className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all uppercase"
              />
            </div>
          </div>

          {/* Origin Accessorials */}
          <div className="mt-3">
            <label className="text-slate-400 text-[10px] font-medium block mb-2">Services</label>
            <div className="flex flex-wrap gap-1.5">
              {originAccessorialOptions.map((acc) => (
                <button
                  key={acc.code}
                  type="button"
                  onClick={() => handleAccessorialToggle(acc.code, 'origin')}
                  className={`px-2 py-1 rounded-full text-[9px] font-medium transition-all border ${
                    formData.originAccessorials.includes(acc.code)
                      ? 'bg-amber-500 border-amber-500 text-slate-900'
                      : 'bg-slate-900 border-slate-600 text-slate-400 hover:border-amber-500/50'
                  }`}
                >
                  {formData.originAccessorials.includes(acc.code) ? '✓ ' : ''}{acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Destination Section */}
        <div className="bg-slate-800 rounded-xl p-4 mb-3 border border-slate-700">
          <h3 className="text-amber-500 text-[10px] font-bold uppercase tracking-wider mb-3">
            Destination
          </h3>
          
          <div className="grid grid-cols-3 gap-2 mb-2">
            <div className="col-span-1">
              <label className="text-slate-400 text-[10px] font-medium block mb-1">ZIP</label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.destinationZip}
                  onChange={(e) => handleZipChange(e, 'destination')}
                  placeholder="10001"
                  required
                  className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                />
                {zipLoading.destination && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
                )}
              </div>
            </div>
            <div className="col-span-1">
              <label className="text-slate-400 text-[10px] font-medium block mb-1">City</label>
              <input
                type="text"
                name="destinationCity"
                value={formData.destinationCity}
                onChange={handleInputChange}
                placeholder="City"
                className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
              />
            </div>
            <div className="col-span-1">
              <label className="text-slate-400 text-[10px] font-medium block mb-1">State</label>
              <input
                type="text"
                name="destinationState"
                value={formData.destinationState}
                onChange={handleInputChange}
                placeholder="ST"
                maxLength={2}
                className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all uppercase"
              />
            </div>
          </div>

          {/* Destination Accessorials */}
          <div className="mt-3">
            <label className="text-slate-400 text-[10px] font-medium block mb-2">Services</label>
            <div className="flex flex-wrap gap-1.5">
              {destinationAccessorialOptions.map((acc) => (
                <button
                  key={acc.code}
                  type="button"
                  onClick={() => handleAccessorialToggle(acc.code, 'destination')}
                  className={`px-2 py-1 rounded-full text-[9px] font-medium transition-all border ${
                    formData.destinationAccessorials.includes(acc.code)
                      ? 'bg-amber-500 border-amber-500 text-slate-900'
                      : 'bg-slate-900 border-slate-600 text-slate-400 hover:border-amber-500/50'
                  }`}
                >
                  {formData.destinationAccessorials.includes(acc.code) ? '✓ ' : ''}{acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pickup Date */}
        <div className="bg-slate-800 rounded-xl p-4 mb-3 border border-slate-700">
          <label className="text-slate-400 text-[10px] font-medium block mb-1">Pickup Date</label>
          <input
            type="date"
            name="pickupDate"
            value={formData.pickupDate}
            onChange={handleInputChange}
            required
            className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
          />
        </div>

        {/* Line Items */}
        <div className="bg-slate-800 rounded-xl p-4 mb-3 border border-slate-700">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-amber-500 text-[10px] font-bold uppercase tracking-wider">
              Freight Items ({items.length})
            </h3>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-1 px-2 py-1 bg-amber-500/20 border border-amber-500/50 rounded-md text-amber-500 text-[10px] font-semibold hover:bg-amber-500/30 transition-all"
            >
              <span className="text-sm">+</span> Add Item
            </button>
          </div>

          {items.map((item, index) => (
            <div key={item.id} className={`${index > 0 ? 'mt-4 pt-4 border-t border-slate-700' : ''}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-300 text-[10px] font-semibold">Item #{index + 1}</span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-red-400 text-[10px] hover:text-red-300"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 mb-2">
                <div>
                  <label className="text-slate-400 text-[9px] font-medium block mb-1">Weight ({weightUnit})</label>
                  <input
                    type="number"
                    value={item.weight}
                    onChange={(e) => handleItemChange(item.id, 'weight', e.target.value)}
                    placeholder="500"
                    required
                    className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[9px] font-medium block mb-1">Pieces</label>
                  <input
                    type="number"
                    value={item.pieces}
                    onChange={(e) => handleItemChange(item.id, 'pieces', e.target.value)}
                    placeholder="1"
                    required
                    className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[9px] font-medium block mb-1">
                    Class
                    <span className="text-amber-500 ml-1">(auto)</span>
                  </label>
                  <select
                    value={item.freightClass}
                    onChange={(e) => handleItemChange(item.id, 'freightClass', e.target.value)}
                    className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                  >
                    <option value="">--</option>
                    {freightClasses.map(fc => (
                      <option key={fc.value} value={fc.value}>{fc.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-2">
                <div>
                  <label className="text-slate-400 text-[9px] font-medium block mb-1">L ({dimUnit})</label>
                  <input
                    type="number"
                    value={item.length}
                    onChange={(e) => handleItemChange(item.id, 'length', e.target.value)}
                    placeholder="48"
                    required
                    className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[9px] font-medium block mb-1">W ({dimUnit})</label>
                  <input
                    type="number"
                    value={item.width}
                    onChange={(e) => handleItemChange(item.id, 'width', e.target.value)}
                    placeholder="40"
                    required
                    className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[9px] font-medium block mb-1">H ({dimUnit})</label>
                  <input
                    type="number"
                    value={item.height}
                    onChange={(e) => handleItemChange(item.id, 'height', e.target.value)}
                    placeholder="48"
                    required
                    className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div className="col-span-3">
                  <label className="text-slate-400 text-[9px] font-medium block mb-1">Commodity</label>
                  <input
                    type="text"
                    value={item.commodity}
                    onChange={(e) => handleItemChange(item.id, 'commodity', e.target.value)}
                    placeholder="General Freight"
                    required
                    className="w-full p-2 bg-slate-900 border border-slate-600 rounded-md text-white text-[11px] outline-none focus:border-amber-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[9px] font-medium block mb-1">Stack</label>
                  <button
                    type="button"
                    onClick={() => handleItemChange(item.id, 'stackable', !item.stackable)}
                    className={`w-full p-2 rounded-md text-[10px] font-semibold border transition-all ${
                      item.stackable
                        ? 'bg-green-500/20 border-green-500/50 text-green-400'
                        : 'bg-red-500/20 border-red-500/50 text-red-400'
                    }`}
                  >
                    {item.stackable ? 'Yes' : 'No'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            loading
              ? 'bg-slate-600 cursor-not-allowed text-slate-300'
              : 'bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-400 hover:to-amber-500 shadow-lg shadow-amber-500/25'
          }`}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin"></div>
              Calculating...
            </>
          ) : (
            <>
              Get Quote
              <span>→</span>
            </>
          )}
        </button>
      </form>

      {/* Quote Result */}
      {quote && (
        <div className="mt-4 bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl p-4 text-slate-900">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-bold">{quote.service} Quote</h3>
            <div className="text-2xl font-bold font-mono">${quote.rate}</div>
          </div>
          
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-900/20 text-[10px]">
            <div>
              <div className="opacity-70 mb-0.5">Transit</div>
              <div className="font-bold">{quote.transit} Days</div>
            </div>
            <div>
              <div className="opacity-70 mb-0.5">Weight</div>
              <div className="font-bold">{quote.totalWeight} {weightUnit}</div>
            </div>
            <div>
              <div className="opacity-70 mb-0.5">Pieces</div>
              <div className="font-bold">{quote.pieces}</div>
            </div>
          </div>
          
          <div className="mt-3 flex gap-2">
            <button className="flex-1 py-2 bg-slate-900 text-white rounded-lg text-[11px] font-semibold hover:bg-slate-800 transition-colors">
              Book Now
            </button>
            <button className="flex-1 py-2 bg-white/20 text-slate-900 rounded-lg text-[11px] font-semibold hover:bg-white/30 transition-colors">
              Email Quote
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LTL_FTL_Widget;
