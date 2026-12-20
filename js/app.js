// State
let currentView = 'dashboard';

// DOM Elements
const appContent = document.getElementById('app-content');
const pageTitle = document.getElementById('page-title');
const navItems = document.querySelectorAll('.nav-item');

// Router
function handleRoute() {
    const hash = window.location.hash.slice(1) || 'dashboard';
    currentView = hash;

    // Update Nav
    navItems.forEach(item => {
        if (item.getAttribute('href') === `#${hash}`) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Render View
    renderView(hash);
}

// View Renderer
function renderView(view) {
    appContent.innerHTML = ''; // Clear content

    switch (view) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'quote':
            renderQuoteForm();
            break;
        case 'shipments':
            renderShipments();
            break;
        case 'settings': // Internal route for settings
            renderSettings();
            break;
        default:
            renderDashboard();
    }

    // Re-initialize icons
    if (window.lucide) {
        lucide.createIcons();
    }
}

// --- Views ---

function renderDashboard() {
    pageTitle.textContent = 'Dashboard';

    const activeShipmentsCount = MOCK_SHIPMENTS.filter(s => s.status !== 'Delivered').length;
    const totalSpend = '$12,450';

    const html = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-fade-in">
            <!-- Stat Card 1 -->
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div class="flex items-center justify-between mb-4">
                    <div class="p-2 bg-blue-50 rounded-lg text-blue-600">
                        <i data-lucide="truck" class="w-6 h-6"></i>
                    </div>
                    <span class="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+12%</span>
                </div>
                <h3 class="text-slate-500 text-sm font-medium">Active Shipments</h3>
                <p class="text-2xl font-bold text-slate-800 mt-1">${activeShipmentsCount}</p>
            </div>

            <!-- Stat Card 2 -->
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div class="flex items-center justify-between mb-4">
                    <div class="p-2 bg-purple-50 rounded-lg text-purple-600">
                        <i data-lucide="dollar-sign" class="w-6 h-6"></i>
                    </div>
                    <span class="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+5%</span>
                </div>
                <h3 class="text-slate-500 text-sm font-medium">Total Spend (Mo)</h3>
                <p class="text-2xl font-bold text-slate-800 mt-1">${totalSpend}</p>
            </div>

            <!-- Stat Card 3 -->
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div class="flex items-center justify-between mb-4">
                    <div class="p-2 bg-orange-50 rounded-lg text-orange-600">
                        <i data-lucide="alert-circle" class="w-6 h-6"></i>
                    </div>
                    <span class="text-xs font-medium text-slate-500">Action Needed</span>
                </div>
                <h3 class="text-slate-500 text-sm font-medium">Pending Quotes</h3>
                <p class="text-2xl font-bold text-slate-800 mt-1">3</p>
            </div>
        </div>

        <!-- Recent Activity -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in" style="animation-delay: 0.1s">
            <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 class="font-semibold text-slate-800">Recent Shipments</h2>
                <a href="#shipments" class="text-sm text-primary-600 hover:text-primary-700 font-medium">View All</a>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm text-slate-600">
                    <thead class="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                        <tr>
                            <th class="px-6 py-3">ID</th>
                            <th class="px-6 py-3">Origin</th>
                            <th class="px-6 py-3">Destination</th>
                            <th class="px-6 py-3">Status</th>
                            <th class="px-6 py-3">Carrier</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${MOCK_SHIPMENTS.slice(0, 3).map(shipment => `
                            <tr class="hover:bg-slate-50 transition-colors">
                                <td class="px-6 py-4 font-medium text-slate-900">${shipment.id}</td>
                                <td class="px-6 py-4">${shipment.origin}</td>
                                <td class="px-6 py-4">${shipment.destination}</td>
                                <td class="px-6 py-4">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                        ${shipment.status === 'Delivered' ? 'bg-green-100 text-green-800' :
            shipment.status === 'In Transit' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'}">
                                        ${shipment.status}
                                    </span>
                                </td>
                                <td class="px-6 py-4">${shipment.carrier}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    appContent.innerHTML = html;
}

function renderQuoteForm() {
    pageTitle.textContent = 'Get a Quote';

    const html = `
        <div class="max-w-3xl mx-auto animate-fade-in">
            <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6 md:p-8">
                <form id="quote-form" onsubmit="handleQuoteSubmit(event)">
                    <!-- Locations -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1.5">Origin Zip</label>
                            <div class="relative">
                                <i data-lucide="map-pin" class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"></i>
                                <input type="text" name="origin" required placeholder="e.g. 90210" class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1.5">Destination Zip</label>
                            <div class="relative">
                                <i data-lucide="map-pin" class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"></i>
                                <input type="text" name="destination" required placeholder="e.g. 10001" class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all">
                            </div>
                        </div>
                    </div>

                    <!-- Shipment Details -->
                    <div class="mb-8">
                        <h3 class="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4">Freight Details</h3>
                        <div class="bg-slate-50 p-4 rounded-lg border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-slate-700 mb-1.5">Weight (lbs)</label>
                                <input type="number" name="weight" required placeholder="0" class="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-slate-700 mb-1.5">Class</label>
                                <select name="class" class="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all bg-white">
                                    <option>50</option>
                                    <option>60</option>
                                    <option>70</option>
                                    <option selected>85</option>
                                    <option>100</option>
                                    <option>125</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-slate-700 mb-1.5">Pallet Count</label>
                                <input type="number" name="pallets" required value="1" class="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all">
                            </div>
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="flex justify-end">
                        <button type="submit" class="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg shadow-primary-500/30 transition-all transform hover:-translate-y-0.5 flex items-center gap-2">
                            <span>Get Rates</span>
                            <i data-lucide="arrow-right" class="w-5 h-5"></i>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    appContent.innerHTML = html;
}

function handleQuoteSubmit(e) {
    e.preventDefault();

    // Get Form Data
    const formData = {
        originZip: e.target.querySelector('input[name="origin"]').value,
        destZip: e.target.querySelector('input[name="destination"]').value,
        weight: e.target.querySelector('input[name="weight"]').value,
        freightClass: e.target.querySelector('select[name="class"]').value,
        palletCount: e.target.querySelector('input[name="pallets"]').value
    };

    // Simulate loading
    appContent.innerHTML = `
        <div class="flex flex-col items-center justify-center h-64 animate-fade-in">
            <div class="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
            <p class="text-slate-500 font-medium">Finding best rates...</p>
        </div>
    `;

    // Try API first, then Mock
    apiService.getQuote(formData)
        .then(apiResults => {
            if (apiResults && apiResults.length > 0) {
                renderQuoteResults(apiResults);
            } else {
                throw new Error('No API results');
            }
        })
        .catch(err => {
            console.log('Using Mock Data', err);
            setTimeout(() => {
                renderQuoteResults(MOCK_CARRIERS);
                lucide.createIcons();
            }, 1000);
        });
}

function renderQuoteResults(carriers) {
    pageTitle.textContent = 'Quote Results';

    const html = `
        <div class="max-w-4xl mx-auto animate-fade-in">
            <div class="mb-6 flex items-center justify-between">
                <div>
                    <h2 class="text-lg font-semibold text-slate-800">Available Carriers</h2>
                    <p class="text-slate-500 text-sm">Showing options for your shipment</p>
                </div>
                <button onclick="renderQuoteForm()" class="text-sm text-slate-600 hover:text-slate-900 font-medium flex items-center gap-1">
                    <i data-lucide="arrow-left" class="w-4 h-4"></i>
                    Edit Search
                </button>
            </div>

            <div class="space-y-4">
                ${carriers.map((carrier, index) => `
                    <div class="bg-white rounded-xl border border-slate-200 p-4 md:p-6 flex flex-col md:flex-row items-center gap-6 hover:shadow-md transition-shadow animate-fade-in" style="animation-delay: ${index * 0.1}s">
                        <div class="w-full md:w-24 h-16 flex items-center justify-center bg-slate-50 rounded-lg p-2">
                            <img src="${carrier.logo}" alt="${carrier.name}" class="max-h-full max-w-full object-contain grayscale hover:grayscale-0 transition-all" onerror="this.src='https://via.placeholder.com/100x50?text=Carrier'">
                        </div>
                        
                        <div class="flex-1 text-center md:text-left">
                            <h3 class="font-bold text-slate-900 text-lg">${carrier.name}</h3>
                            <div class="flex items-center justify-center md:justify-start gap-4 mt-1 text-sm text-slate-500">
                                <span class="flex items-center gap-1">
                                    <i data-lucide="clock" class="w-4 h-4"></i>
                                    ${carrier.transitTime}
                                </span>
                                <span class="flex items-center gap-1">
                                    <i data-lucide="star" class="w-4 h-4 text-yellow-400 fill-current"></i>
                                    ${carrier.rating}
                                </span>
                            </div>
                        </div>

                        <div class="text-center md:text-right">
                            <p class="text-2xl font-bold text-slate-900">$${carrier.price.toFixed(2)}</p>
                            <p class="text-xs text-slate-500">Fuel Surcharge Included</p>
                        </div>

                        <button onclick="bookShipment('${carrier.id}')" class="w-full md:w-auto bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-lg font-medium transition-colors">
                            Book Now
                        </button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    appContent.innerHTML = html;
    lucide.createIcons();
}

function renderSettings() {
    pageTitle.textContent = 'API Settings';

    const creds = apiService.getCredentials();

    const html = `
        <div class="max-w-xl mx-auto animate-fade-in">
            <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <h2 class="text-lg font-semibold text-slate-800 mb-4">C.H. Robinson API Credentials</h2>
                <p class="text-sm text-slate-500 mb-6">Enter your Client ID and Secret to enable real-time quotes. These are saved locally in your browser.</p>
                
                <form onsubmit="handleSettingsSubmit(event)">
                    <div class="space-y-4 mb-6">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1.5">Client ID</label>
                            <input type="text" name="clientId" value="${creds.clientId || ''}" class="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 outline-none">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1.5">Client Secret</label>
                            <input type="password" name="clientSecret" value="${creds.clientSecret || ''}" class="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 outline-none">
                        </div>
                    </div>

                    <div class="flex justify-end gap-3">
                        <button type="button" onclick="handleRoute()" class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium">Cancel</button>
                        <button type="submit" class="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">Save Credentials</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    appContent.innerHTML = html;
}

function handleSettingsSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    localStorage.setItem('chr_client_id', formData.get('clientId'));
    localStorage.setItem('chr_client_secret', formData.get('clientSecret'));
    alert('Credentials Saved!');
    handleRoute();
}

function bookShipment(carrierId) {
    // Find in mock OR create from ID if dynamic
    let carrier = MOCK_CARRIERS.find(c => c.id === carrierId);
    if (!carrier) {
        // Must be an API carrier
        carrier = {
            id: carrierId,
            name: 'API Carrier',
            price: 0
        };
    }

    if (confirm(`Book shipment with ${carrier.name}?`)) {
        // Add to mock shipments
        MOCK_SHIPMENTS.unshift({
            id: `SHP-${Math.floor(Math.random() * 10000)}`,
            origin: 'Chicago, IL 60601',
            destination: 'Austin, TX 78701',
            status: 'Pending Pickup',
            carrier: carrier.name,
            weight: '1,200 lbs',
            pickupDate: new Date().toISOString().split('T')[0],
            deliveryDate: 'TBD'
        });

        window.location.hash = '#shipments';
    }
}

function renderShipments() {
    pageTitle.textContent = 'My Shipments';

    const html = `
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm text-slate-600">
                    <thead class="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                        <tr>
                            <th class="px-6 py-3">ID</th>
                            <th class="px-6 py-3">Origin</th>
                            <th class="px-6 py-3">Destination</th>
                            <th class="px-6 py-3">Status</th>
                            <th class="px-6 py-3">Carrier</th>
                            <th class="px-6 py-3">Pickup Date</th>
                            <th class="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${MOCK_SHIPMENTS.map(shipment => `
                            <tr class="hover:bg-slate-50 transition-colors">
                                <td class="px-6 py-4 font-medium text-slate-900">${shipment.id}</td>
                                <td class="px-6 py-4">${shipment.origin}</td>
                                <td class="px-6 py-4">${shipment.destination}</td>
                                <td class="px-6 py-4">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                        ${shipment.status === 'Delivered' ? 'bg-green-100 text-green-800' :
            shipment.status === 'In Transit' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'}">
                                        ${shipment.status}
                                    </span>
                                </td>
                                <td class="px-6 py-4">${shipment.carrier}</td>
                                <td class="px-6 py-4">${shipment.pickupDate}</td>
                                <td class="px-6 py-4">
                                    <button class="text-primary-600 hover:text-primary-700 font-medium">Track</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    appContent.innerHTML = html;
}

// Init
window.addEventListener('hashchange', handleRoute);
window.addEventListener('DOMContentLoaded', handleRoute);
