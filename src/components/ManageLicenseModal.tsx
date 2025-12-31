import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { getApiBaseUrl } from '../utils/api';

interface LicensePurchase {
  id: string;
  serial_no: string;
  tool_name: string;
  invoice_no: string;
  vendor: string;
  cost_per_user: number;
  quantity: number;
  purchased_quantity: number;
  total_cost_inr: number;
  purchase_date: string;
  expiration_date: string;
  currency_code?: string;
  purchase_amount?: number;
  purchase_gst?: number;
}

interface ManageLicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchaseId: string;
  onSuccess: () => void;
}

function ManageLicenseModal({ isOpen, onClose, purchaseId, onSuccess }: ManageLicenseModalProps) {
  const [purchase, setPurchase] = useState<LicensePurchase | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedFields, setEditedFields] = useState({
    invoice_no: '',
    vendor: '',
    tool_name: '',
    quantity: 1,
    purchase_date: '',
    expiration_date: '',
    cost_per_user: 0,
    subtotal: 0,
    gst: 0,
    total: 0
  });

  useEffect(() => {
    if (isOpen && purchaseId) {
      fetchPurchase();
    } else {
      resetState();
    }
  }, [isOpen, purchaseId]);

  useEffect(() => {
    if (purchase) {
      const actualQuantity = purchase.purchased_quantity || purchase.quantity || 0;
      // Fetch values directly from the DB fields as requested
      const subtotal = purchase.purchase_amount !== undefined ? purchase.purchase_amount : ((purchase.cost_per_user || 0) * actualQuantity);
      // Ensure total includes GST for display
      const gst = purchase.purchase_gst !== undefined ? purchase.purchase_gst : (subtotal * 0.18); 
      const total = subtotal + gst;

      setEditedFields({
        invoice_no: purchase.invoice_no || '',
        vendor: purchase.vendor || '',
        tool_name: purchase.tool_name || '',
        quantity: actualQuantity,
        purchase_date: purchase.purchase_date ? purchase.purchase_date.split('T')[0] : '',
        expiration_date: purchase.expiration_date ? purchase.expiration_date.split('T')[0] : '',
        cost_per_user: purchase.cost_per_user || 0,
        subtotal: subtotal,
        gst: gst,
        total: total
      });
      setEditedFields({
        invoice_no: purchase.invoice_no || '',
        vendor: purchase.vendor || '',
        tool_name: purchase.tool_name || '',
        quantity: actualQuantity,
        purchase_date: purchase.purchase_date ? purchase.purchase_date.split('T')[0] : '',
        expiration_date: purchase.expiration_date ? purchase.expiration_date.split('T')[0] : '',
        cost_per_user: purchase.cost_per_user || 0,
        subtotal: subtotal,
        gst: gst,
        total: total
      });
    }
  }, [purchase]);

  const resetState = () => {
    setPurchase(null);
    setError(null);
    setIsEditing(false);
  };

  const fetchPurchase = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${getApiBaseUrl()}/licenses`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.error || 'Failed to fetch licenses');
      const targetLicense = result.data.find((l: LicensePurchase) => l.id === purchaseId);
      if (!targetLicense) throw new Error('License not found');
      setPurchase(targetLicense);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch license');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${getApiBaseUrl()}/licenses/${purchaseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editedFields,
          purchased_quantity: editedFields.quantity,
          total_cost_inr: editedFields.total
        })
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.error || 'Failed to update license');
      setPurchase(result.data);
      setIsEditing(false);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update license');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md overflow-auto max-h-[90vh] shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Manage License</h2>
          <button onClick={onClose} type="button" className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        {error && <div className="bg-red-50 text-red-700 p-3 rounded-md mb-4 border border-red-200">{error}</div>}

        {purchase && (
          <div className="space-y-5">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700">Invoice Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedFields.invoice_no}
                    onChange={(e) => setEditedFields({ ...editedFields, invoice_no: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                ) : (
                  <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded border">{purchase.invoice_no || 'N/A'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700">Vendor</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedFields.vendor}
                    onChange={(e) => setEditedFields({ ...editedFields, vendor: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                ) : (
                  <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded border">{purchase.vendor || 'N/A'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700">Tool Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedFields.tool_name}
                    onChange={(e) => setEditedFields({ ...editedFields, tool_name: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                ) : (
                  <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded border">{purchase.tool_name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700">Purchase quantity</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedFields.quantity}
                    onChange={(e) => setEditedFields({ ...editedFields, quantity: parseInt(e.target.value) || 0 })}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                ) : (
                  <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded border">{editedFields.quantity}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700">Purchase Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editedFields.purchase_date}
                      onChange={(e) => setEditedFields({ ...editedFields, purchase_date: e.target.value })}
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                    />
                  ) : (
                    <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded border">{new Date(purchase.purchase_date).toLocaleDateString()}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700">Expiration Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editedFields.expiration_date}
                      onChange={(e) => setEditedFields({ ...editedFields, expiration_date: e.target.value })}
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                    />
                  ) : (
                    <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded border">{new Date(purchase.expiration_date).toLocaleDateString()}</p>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-2">
                <h3 className="text-sm font-bold text-gray-900 mb-3 border-b pb-1 uppercase tracking-wider">Purchase Details (INR)</h3>
                <div className="space-y-3 bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Per Unit</span>
                    <span className="text-sm font-semibold text-gray-900">{formatCurrency(purchase.cost_per_user)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Subtotal</span>
                    <span className="text-sm font-semibold text-gray-900">{formatCurrency(editedFields.subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">GST</span>
                    <span className="text-sm font-semibold text-gray-900">{formatCurrency(editedFields.gst)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-blue-200">
                    <span className="text-sm font-bold text-blue-800">Total</span>
                    <span className="text-sm font-bold text-blue-800">{formatCurrency(editedFields.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200 flex flex-col space-y-3">
              {isEditing ? (
                <>
                  <button 
                    onClick={() => handleSave()}
                    disabled={loading} 
                    type="button"
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-bold hover:bg-blue-700 disabled:opacity-50 shadow-md transition-all active:transform active:scale-95"
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setIsEditing(false)} 
                    className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-md font-bold hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button 
                  type="button" 
                  onClick={() => setIsEditing(true)} 
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-bold hover:bg-blue-700 shadow-md transition-all active:transform active:scale-95"
                >
                  Edit License
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageLicenseModal;