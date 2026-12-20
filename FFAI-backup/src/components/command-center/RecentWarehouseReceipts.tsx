import { useNavigate } from 'react-router-dom';

const receipts = [
  {
    id: 'WR23205',
    details: '12 Pallets / Electronics',
  },
  {
    id: 'WR23204',
    details: '2 Crates / Machinery',
  },
  {
    id: 'WR23203',
    details: '50 Boxes / Apparel',
  },
];

export function RecentWarehouseReceipts() {
  const navigate = useNavigate();

  const handleViewReceipt = (receiptId: string) => {
    navigate(`/lcl/inventory?wr=${receiptId}`);
  };

  return (
    <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-slide-up" style={{ animationDelay: '250ms' }}>
      <h3 className="text-base font-semibold text-foreground mb-4">Recent Warehouse Receipts</h3>

      <div className="space-y-3">
        {receipts.map((receipt) => (
          <div
            key={receipt.id}
            className="flex items-center justify-between py-2 border-b border-border last:border-0"
          >
            <div>
              <p className="text-sm font-medium text-foreground">{receipt.id}</p>
              <p className="text-xs text-muted-foreground">{receipt.details}</p>
            </div>
            <button 
              onClick={() => handleViewReceipt(receipt.id)}
              className="text-xs text-primary font-medium hover:underline"
            >
              View
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
