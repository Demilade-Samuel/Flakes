import React, { useState } from 'react';
import { Shield, UserPlus, UserMinus, Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAsyncOperation } from '../hooks/useAsyncOperation';

interface AdminManagementProps {
  onClose: () => void;
}

const AdminManagement: React.FC<AdminManagementProps> = ({ onClose }) => {
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const addAdminOperation = useAsyncOperation(async (email: string) => {
    console.log('addAdminOperation: Starting admin addition');
    // First, find the user by email
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, is_admin')
      .eq('id', (await supabase.auth.admin.getUserByEmail(email)).data.user?.id)
      .single();

    if (userError) {
      throw new Error('User not found with that email address');
    }

    if (userData.is_admin) {
      throw new Error('User is already an admin');
    }

    // Update admin status
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ is_admin: true })
      .eq('id', userData.id);

    if (updateError) {
      throw new Error('Failed to update admin status');
    }

    console.log('addAdminOperation: Admin added successfully');
    return { email, name: `${userData.first_name} ${userData.last_name}` };
  }, { timeout: 15000 });

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!newAdminEmail.trim()) return;

    try {
      const result = await addAdminOperation.run(newAdminEmail.trim());
      if (result) {
        setMessage({
          type: 'success',
          text: `Successfully added ${result.name} (${result.email}) as admin`
        });
        setNewAdminEmail('');
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to add admin'
      });
    }
  };

  return (
    <div className="bg-white rounded-lg p-6 max-w-md w-full">
      <div className="flex items-center mb-6">
        <Shield className="h-6 w-6 text-red-500 mr-2" />
        <h3 className="text-xl font-bold text-gray-900">Admin Management</h3>
      </div>

      {/* Add New Admin */}
      <form onSubmit={handleAddAdmin} className="space-y-4">
        <div>
          <label htmlFor="adminEmail" className="block text-sm font-medium text-gray-700 mb-2">
            <Mail className="inline h-4 w-4 mr-1" />
            Add New Admin by Email
          </label>
          <input
            type="email"
            id="adminEmail"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
            placeholder="admin@example.com"
            required
          />
        </div>

        <button
          type="submit"
          disabled={addAdminOperation.loading}
          className="w-full bg-red-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {addAdminOperation.loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Adding Admin...
            </div>
          ) : (
            <>
              <UserPlus className="inline h-4 w-4 mr-2" />
              Add Admin
            </>
          )}
        </button>
      </form>

      {/* Message Display */}
      {message && (
        <div className={`mt-4 p-4 rounded-lg flex items-center ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
          )}
          <span className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {message.text}
          </span>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="font-medium text-blue-800 mb-2">Instructions:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Enter the email address of an existing user</li>
          <li>• The user must have already created an account</li>
          <li>• They will immediately gain admin privileges</li>
          <li>• Only existing admins can add new admins</li>
        </ul>
      </div>

      <button
        onClick={onClose}
        className="w-full mt-4 bg-gray-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors"
      >
        Close
      </button>
    </div>
  );
};

export default AdminManagement;