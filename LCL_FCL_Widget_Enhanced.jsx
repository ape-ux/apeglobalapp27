import React, { useState, useEffect } from 'react';

const LCL_FCL_Widget = () => {
  const [unitSystem, setUnitSystem] = useState('metric'); // metric default for ocean
  const [formData, setFormData] = useState({
    serviceType: 'FCL',
    containerType: '20ST',
    containerQty: 1,
    originCountry: '',
    originCity: '',
    destinationCountry: '',
    destinationCity: '',
    portOfLoading: '',
    portOfDischarge: '',
    readyDate: '',
    incoterm: 'FOB',
    cargoValue: '',
    hazmat: false,
    originServices: [],
    destinationServices: []
  });

  const [items, setItems] = useState([{
    id: 1,
    commodity: '',
    hsCode: '',
    weight: '',
    length: '',
    width: '',
    height: '',
    pieces: '',
    packageType: 'PLT',
    stackable: true
  }]);

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [portSearch, setPortSearch] = useState({ pol: [], pod: [] });

  const containerTypes = [
    { value: '20ST', label: "20' Std", teu: 1 },
    { value: '40ST', label: "40' Std", teu: 2 },
    { value: '40HC', label: "40' HC", teu: 2 },
    { value: '45HC', label: "45' HC", teu: 2.25 },
    { value: '20RF', label: "20' RF", teu: 1 },
    { value: '40RF', label: "40' RF", teu: 2 }
  ];

  const packageTypes = [
    { value: 'PLT', label: 'Pallet' },
    { value: 'CTN', label: 'Carton' },
    { value: 'CRT', label: 'Crate' },
    { value: 'DRM', label: 'Drum' },
    { value: 'BAG', label: 'Bag' },
    { value: 'BDL', label: 'Bundle' }
  ];

  const incoterms = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'];

  const originServiceOptions = [
    { code: 'CFS_PU', label: 'CFS Pick Up' },
    { code: 'FACTORY_PU', label: 'Factory Pick Up' },
    { code: 'LG_PU', label: 'Lift Gate' },
    { code: 'APPT_PU', label: 'Appointment' }
  ];

  const destinationServiceOptions = [
    { code: 'CFS_DEL', label: 'CFS Delivery' },
    { code: 'DOOR_DEL', label: 'Door Delivery' },
    { code: 'LG_DEL', label: 'Lift Gate' },
    { code: 'APPT_DEL', label: 'Appointment' }
  ];

  // Common ports for autocomplete
  const commonPorts = [
    { code: 'CNSHA', name: 'Shanghai', country: 'China' },
    { code: 'CNNGB', name: 'Ningbo', country: 'China' },
    { code: 'CNYTN', name: 'Yantian', country: 'China' },
    { code: 'HKHKG', name: 'Hong Kong', country: 'Hong Kong' },
    { code: 'SGSIN', name: 'Singapore', country: 'Singapore' },
    { code: 'KRPUS', name: 'Busan', country: 'South Korea' },
    { code: 'JPYOK', name: 'Yokohama', country: 'Japan' },
    { code: 'TWTPE', name: 'Taipei', country: 'Taiwan' },
    { code: 'VNSGN', name: 'Ho Chi Minh', country: 'Vietnam' },
    { code: 'THBKK', name: 'Bangkok', country: 'Thailand' },
    { code: 'USLAX', name: 'Los Angeles', country: 'USA' },
    { code: 'USLGB', name: 'Long Beach', country: 'USA' },
    { code: 'USOAK', name: 'Oakland', country: 'USA' },
    { code: 'USSEA', name: 'Seattle', country: 'USA' },
    { code: 'USNYC', name: 'New York', country: 'USA' },
    { code: 'USSAV', name: 'Savannah', country: 'USA' },
    { code: 'USHOU', name: 'Houston', country: 'USA' },
    { code: 'NLRTM', name: 'Rotterdam', country: 'Netherlands' },
    { code: 'DEHAM', name: 'Hamburg', country: 'Germany' },
    { code: 'BEANR', name: 'Antwerp', country: 'Belgium' },
    { code: 'GBFXT', name: 'Felixstowe', country: 'UK' }
  ];

  // Unit conversion helpers
  const convertWeight = (value, toImperial) => {
    if (!value) return '';
    return toImperial ? (parseFloat(value) * 2.20462).toFixed(2) : (parseFloat(value) / 2.20462).toFixed(2);
  };

  const convertDimension = (value, toImperial) => {
    if (!value) return '';
    return toImperial ? (parseFloat(value) / 2.54).toFixed(2) : (parseFloat(value) * 2.54).toFixed(2);
  };

  const toggleUnitSystem = () => {
    const toImperial = unitSystem === 'metric';
    
    setItems(prev => prev.map(item => ({
      ...item,
      weight: convertWeight(item.weight, toImperial),
      length: convertDimension(item.length, toImperial),
      width: convertDimension(item.width, toImperial),
      height: convertDimension(item.height, toImperial)
    })));
    
    setUnitSystem(toImperial ? 'imperial' : 'metric');
  };

  // Port search
  const searchPorts = (query, type) => {
    if (query.length < 2) {
      setPortSearch(prev => ({ ...prev, [type]: [] }));
      return;
    }
    
    const results = commonPorts.filter(port => 
      port.code.toLowerCase().includes(query.toLowerCase()) ||
      port.name.toLowerCase().includes(query.toLowerCase()) ||
      port.country.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 5);
    
    setPortSearch(prev => ({ ...prev, [type]: results }));
  };

  const selectPort = (port, type) => {
    const field = type === 'pol' ? 'portOfLoading' : 'portOfDischarge';
    setFormData(prev => ({ ...prev, [field]: `${port.code} - ${port.name}` }));
    setPortSearch(prev => ({ ...prev, [type]: [] }));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Trigger port search
    if (name === 'portOfLoading') searchPorts(value, 'pol');
    if (name === 'portOfDischarge') searchPorts(value, 'pod');
  };

  const handleItemChange = (id, field, value) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const addItem = () => {
    const newId = Math.max(...items.map(i => i.id)) + 1;
    setItems(prev => [...prev, {
      id: newId,
      commodity: '',
      hsCode: '',
      weight: '',
      length: '',
      width: '',
      height: '',
      pieces: '',
      packageType: 'PLT',
      stackable: true
    }]);
  };

  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleServiceToggle = (code, type) => {
    const field = type === 'origin' ? 'originServices' : 'destinationServices';
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(code)
        ? prev[field].filter(a => a !== code)
        : [...prev[field], code]
    }));
  };

  // Calculate totals
  const calculateTotals = () => {
    let totalWeight = 0;
    let totalCBM = 0;
    let totalPieces = 0;

    items.forEach(item => {
      let w = parseFloat(item.weight) || 0;
      let l = parseFloat(item.length) || 0;
      let wd = parseFloat(item.width) || 0;
      let h = parseFloat(item.height) || 0;
      let p = parseFloat(item.pieces) || 0;

      // Convert to metric for CBM calculation
      if (unitSystem === 'imperial') {
        w = w / 2.20462;
        l = l * 2.54;
        wd = wd * 2.54;
        h = h * 2.54;
      }

      totalWeight += w;
      totalCBM += (l * wd * h * p) / 1000000; // cm³ to m³
      totalPieces += p;
    });

    return { totalWeight, totalCBM, totalPieces };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const totals = calculateTotals();
    
    setTimeout(() => {
      const baseRate = formData.serviceType === 'FCL' 
        ? (Math.random() * 2000 + 1500) * formData.containerQty
        : totals.totalCBM * (Math.random() * 50 + 80);
      
      setQuote({
        service: formData.serviceType,
        container: formData.serviceType === 'FCL' 
          ? `${formData.containerQty}x ${containerTypes.find(c => c.value === formData.containerType)?.label}`
          : `${totals.totalCBM.toFixed(2)} CBM`,
        rate: baseRate.toFixed(2),
        transit: Math.floor(Math.random() * 10 + 18),
        carrier: 'Ocean Carrier Line',
        totalWeight: totals.totalWeight.toFixed(2),
        totalCBM: totals.totalCBM.toFixed(2),
        pieces: totals.totalPieces
      });
      setLoading(false);
    }, 1500);
  };

  const weightUnit = unitSystem === 'imperial' ? 'lbs' : 'kg';
  const dimUnit = unitSystem === 'imperial' ? 'in' : 'cm';
  const totals = calculateTotals();

  return (
    <div className="font-sans w-full max-w-sm mx-auto p-4 bg-gradient-to-br from-sky-900 to-cyan-900 min-h-screen text-xs">
      {/* Header */}
      <div className="mb-4 text-center">
        <div className="inline-block px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full mb-2">
          <span className="font-mono text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
            🌊 Ocean Freight
          </span>
        </div>
        <h1 className="text-xl font-bold text-white mb-1">LCL / FCL Quote</h1>
        <p className="text-cyan-200 text-[11px]">Global container rates</p>
      </div>

      {/* Unit Toggle */}
      <div className="flex justify-center mb-4">
        <div className="flex bg-sky-800 rounded-lg p-0.5 border border-sky-700">
          <button
            type="button"
            onClick={() => unitSystem !== 'metric' && toggleUnitSystem()}
            className={`px-3 py-1.5 rounded-md text-[10px] font-semibold transition-all ${
              unitSystem === 'metric' ? 'bg-cyan-500 text-sky-900' : 'text-cyan-300'
            }`}
          >
            Metric (kg/cm)
          </button>
          <button
            type="button"
            onClick={() => unitSystem !== 'imperial' && toggleUnitSystem()}
            className={`px-3 py-1.5 rounded-md text-[10px] font-semibold transition-all ${
              unitSystem === 'imperial' ? 'bg-cyan-500 text-sky-900' : 'text-cyan-300'
            }`}
          >
            Imperial (lbs/in)
          </button>
        </div>
      </div>

      {/* Service Type Toggle */}
      <div className="flex gap-2 mb-4 bg-sky-800 p-1 rounded-lg">
        {['FCL', 'LCL'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, serviceType: type }))}
            className={`flex-1 py-2 rounded-md text-[11px] font-semibold transition-all ${
              formData.serviceType === type
                ? 'bg-cyan-500 text-sky-900'
                : 'text-cyan-300 hover:text-white'
            }`}
          >
            {type === 'FCL' ? 'Full Container' : 'Less Than Container'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Container Selection - FCL Only */}
        {formData.serviceType === 'FCL' && (
          <div className="bg-sky-800 rounded-xl p-4 mb-3 border border-sky-700">
            <h3 className="text-cyan-400 text-[10px] font-bold uppercase tracking-wider mb-3">
              Container
            </h3>
            
            <div className="grid grid-cols-3 gap-2 mb-3">
              {containerTypes.map((container) => (
                <button
                  key={container.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, containerType: container.value }))}
                  className={`p-2 rounded-lg text-[10px] font-semibold transition-all border ${
                    formData.containerType === container.value
                      ? 'bg-cyan-500 border-cyan-500 text-sky-900'
                      : 'bg-sky-900 border-sky-600 text-cyan-300 hover:border-cyan-500/50'
                  }`}
                >
                  {container.label}
                </button>
              ))}
            </div>

            <div>
              <label className="text-cyan-300 text-[10px] font-medium block mb-1">Quantity</label>
              <input
                type="number"
                name="containerQty"
                value={formData.containerQty}
                onChange={handleInputChange}
                min="1"
                className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
              />
            </div>
          </div>
        )}

        {/* Origin Section */}
        <div className="bg-sky-800 rounded-xl p-4 mb-3 border border-sky-700">
          <h3 className="text-cyan-400 text-[10px] font-bold uppercase tracking-wider mb-3">
            Origin
          </h3>
          
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <label className="text-cyan-300 text-[10px] font-medium block mb-1">Country</label>
              <input
                type="text"
                name="originCountry"
                value={formData.originCountry}
                onChange={handleInputChange}
                placeholder="China"
                className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
              />
            </div>
            <div>
              <label className="text-cyan-300 text-[10px] font-medium block mb-1">City</label>
              <input
                type="text"
                name="originCity"
                value={formData.originCity}
                onChange={handleInputChange}
                placeholder="Shanghai"
                className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
              />
            </div>
          </div>

          <div className="relative mb-3">
            <label className="text-cyan-300 text-[10px] font-medium block mb-1">Port of Loading (POL)</label>
            <input
              type="text"
              name="portOfLoading"
              value={formData.portOfLoading}
              onChange={handleInputChange}
              placeholder="Search port..."
              required
              className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
            />
            {portSearch.pol.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-sky-900 border border-sky-600 rounded-md shadow-lg max-h-32 overflow-y-auto">
                {portSearch.pol.map(port => (
                  <button
                    key={port.code}
                    type="button"
                    onClick={() => selectPort(port, 'pol')}
                    className="w-full px-3 py-2 text-left text-[10px] text-cyan-200 hover:bg-sky-800 transition-colors"
                  >
                    <span className="font-semibold text-cyan-400">{port.code}</span> - {port.name}, {port.country}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Origin Services */}
          <div>
            <label className="text-cyan-300 text-[10px] font-medium block mb-2">Services</label>
            <div className="flex flex-wrap gap-1.5">
              {originServiceOptions.map((acc) => (
                <button
                  key={acc.code}
                  type="button"
                  onClick={() => handleServiceToggle(acc.code, 'origin')}
                  className={`px-2 py-1 rounded-full text-[9px] font-medium transition-all border ${
                    formData.originServices.includes(acc.code)
                      ? 'bg-cyan-500 border-cyan-500 text-sky-900'
                      : 'bg-sky-900 border-sky-600 text-cyan-300 hover:border-cyan-500/50'
                  }`}
                >
                  {formData.originServices.includes(acc.code) ? '✓ ' : ''}{acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Destination Section */}
        <div className="bg-sky-800 rounded-xl p-4 mb-3 border border-sky-700">
          <h3 className="text-cyan-400 text-[10px] font-bold uppercase tracking-wider mb-3">
            Destination
          </h3>
          
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <label className="text-cyan-300 text-[10px] font-medium block mb-1">Country</label>
              <input
                type="text"
                name="destinationCountry"
                value={formData.destinationCountry}
                onChange={handleInputChange}
                placeholder="USA"
                className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
              />
            </div>
            <div>
              <label className="text-cyan-300 text-[10px] font-medium block mb-1">City</label>
              <input
                type="text"
                name="destinationCity"
                value={formData.destinationCity}
                onChange={handleInputChange}
                placeholder="Los Angeles"
                className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
              />
            </div>
          </div>

          <div className="relative mb-3">
            <label className="text-cyan-300 text-[10px] font-medium block mb-1">Port of Discharge (POD)</label>
            <input
              type="text"
              name="portOfDischarge"
              value={formData.portOfDischarge}
              onChange={handleInputChange}
              placeholder="Search port..."
              required
              className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
            />
            {portSearch.pod.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-sky-900 border border-sky-600 rounded-md shadow-lg max-h-32 overflow-y-auto">
                {portSearch.pod.map(port => (
                  <button
                    key={port.code}
                    type="button"
                    onClick={() => selectPort(port, 'pod')}
                    className="w-full px-3 py-2 text-left text-[10px] text-cyan-200 hover:bg-sky-800 transition-colors"
                  >
                    <span className="font-semibold text-cyan-400">{port.code}</span> - {port.name}, {port.country}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Destination Services */}
          <div>
            <label className="text-cyan-300 text-[10px] font-medium block mb-2">Services</label>
            <div className="flex flex-wrap gap-1.5">
              {destinationServiceOptions.map((acc) => (
                <button
                  key={acc.code}
                  type="button"
                  onClick={() => handleServiceToggle(acc.code, 'destination')}
                  className={`px-2 py-1 rounded-full text-[9px] font-medium transition-all border ${
                    formData.destinationServices.includes(acc.code)
                      ? 'bg-cyan-500 border-cyan-500 text-sky-900'
                      : 'bg-sky-900 border-sky-600 text-cyan-300 hover:border-cyan-500/50'
                  }`}
                >
                  {formData.destinationServices.includes(acc.code) ? '✓ ' : ''}{acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Shipping Details */}
        <div className="bg-sky-800 rounded-xl p-4 mb-3 border border-sky-700">
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <label className="text-cyan-300 text-[10px] font-medium block mb-1">Ready Date</label>
              <input
                type="date"
                name="readyDate"
                value={formData.readyDate}
                onChange={handleInputChange}
                required
                className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
              />
            </div>
            <div>
              <label className="text-cyan-300 text-[10px] font-medium block mb-1">Incoterm</label>
              <select
                name="incoterm"
                value={formData.incoterm}
                onChange={handleInputChange}
                className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
              >
                {incoterms.map(term => (
                  <option key={term} value={term}>{term}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-cyan-300 text-[10px] font-medium block mb-1">Cargo Value (USD)</label>
              <input
                type="number"
                name="cargoValue"
                value={formData.cargoValue}
                onChange={handleInputChange}
                placeholder="50000"
                className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer text-cyan-300 text-[10px] font-medium">
                <input
                  type="checkbox"
                  name="hazmat"
                  checked={formData.hazmat}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded"
                />
                Hazmat (DG)
              </label>
            </div>
          </div>
        </div>

        {/* Cargo Items */}
        <div className="bg-sky-800 rounded-xl p-4 mb-3 border border-sky-700">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-cyan-400 text-[10px] font-bold uppercase tracking-wider">
              Cargo Items ({items.length})
            </h3>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-1 px-2 py-1 bg-cyan-500/20 border border-cyan-500/50 rounded-md text-cyan-400 text-[10px] font-semibold hover:bg-cyan-500/30 transition-all"
            >
              <span className="text-sm">+</span> Add Item
            </button>
          </div>

          {items.map((item, index) => (
            <div key={item.id} className={`${index > 0 ? 'mt-4 pt-4 border-t border-sky-700' : ''}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-cyan-200 text-[10px] font-semibold">Item #{index + 1}</span>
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

              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">Commodity</label>
                  <input
                    type="text"
                    value={item.commodity}
                    onChange={(e) => handleItemChange(item.id, 'commodity', e.target.value)}
                    placeholder="Electronics"
                    required
                    className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">HS Code</label>
                  <input
                    type="text"
                    value={item.hsCode}
                    onChange={(e) => handleItemChange(item.id, 'hsCode', e.target.value)}
                    placeholder="8471.30"
                    className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-2">
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">Weight ({weightUnit})</label>
                  <input
                    type="number"
                    value={item.weight}
                    onChange={(e) => handleItemChange(item.id, 'weight', e.target.value)}
                    placeholder="500"
                    required
                    className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">Pieces</label>
                  <input
                    type="number"
                    value={item.pieces}
                    onChange={(e) => handleItemChange(item.id, 'pieces', e.target.value)}
                    placeholder="10"
                    required
                    className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">Package</label>
                  <select
                    value={item.packageType}
                    onChange={(e) => handleItemChange(item.id, 'packageType', e.target.value)}
                    className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
                  >
                    {packageTypes.map(pt => (
                      <option key={pt.value} value={pt.value}>{pt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">L ({dimUnit})</label>
                  <input
                    type="number"
                    value={item.length}
                    onChange={(e) => handleItemChange(item.id, 'length', e.target.value)}
                    placeholder="120"
                    required
                    className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">W ({dimUnit})</label>
                  <input
                    type="number"
                    value={item.width}
                    onChange={(e) => handleItemChange(item.id, 'width', e.target.value)}
                    placeholder="80"
                    required
                    className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">H ({dimUnit})</label>
                  <input
                    type="number"
                    value={item.height}
                    onChange={(e) => handleItemChange(item.id, 'height', e.target.value)}
                    placeholder="100"
                    required
                    className="w-full p-2 bg-sky-900 border border-sky-600 rounded-md text-white text-[11px] outline-none focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-cyan-300 text-[9px] font-medium block mb-1">Stack</label>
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

          {/* Totals Summary */}
          <div className="mt-4 pt-3 border-t border-sky-600">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-cyan-400 text-[9px] font-medium">Total Weight</div>
                <div className="text-white text-[11px] font-bold">{totals.totalWeight.toFixed(1)} {weightUnit}</div>
              </div>
              <div>
                <div className="text-cyan-400 text-[9px] font-medium">Total CBM</div>
                <div className="text-white text-[11px] font-bold">{totals.totalCBM.toFixed(2)} m³</div>
              </div>
              <div>
                <div className="text-cyan-400 text-[9px] font-medium">Total Pieces</div>
                <div className="text-white text-[11px] font-bold">{totals.totalPieces}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            loading
              ? 'bg-slate-600 cursor-not-allowed text-slate-300'
              : 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white hover:from-cyan-400 hover:to-cyan-500 shadow-lg shadow-cyan-500/25'
          }`}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-cyan-300/30 border-t-cyan-300 rounded-full animate-spin"></div>
              Fetching Rates...
            </>
          ) : (
            <>
              Get Quote ⚓
            </>
          )}
        </button>
      </form>

      {/* Quote Result */}
      {quote && (
        <div className="mt-4 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-xl p-4 text-sky-900">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="text-base font-bold">{quote.service} Quote</h3>
              <div className="text-[10px] opacity-80">{quote.container}</div>
            </div>
            <div className="text-2xl font-bold font-mono">${quote.rate}</div>
          </div>
          
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-sky-900/20 text-[10px]">
            <div>
              <div className="opacity-70 mb-0.5">Transit</div>
              <div className="font-bold">{quote.transit} Days</div>
            </div>
            <div>
              <div className="opacity-70 mb-0.5">Weight</div>
              <div className="font-bold">{quote.totalWeight} kg</div>
            </div>
            <div>
              <div className="opacity-70 mb-0.5">Volume</div>
              <div className="font-bold">{quote.totalCBM} CBM</div>
            </div>
          </div>
          
          <div className="mt-3 flex gap-2">
            <button className="flex-1 py-2 bg-sky-900 text-white rounded-lg text-[11px] font-semibold hover:bg-sky-800 transition-colors">
              Book Now
            </button>
            <button className="flex-1 py-2 bg-white/20 text-sky-900 rounded-lg text-[11px] font-semibold hover:bg-white/30 transition-colors">
              Email Quote
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LCL_FCL_Widget;
