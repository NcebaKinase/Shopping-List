import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Share, Mail, Users, Copy, Check } from 'lucide-react';
import { RootState } from '../../store/store';
import { shareShoppingList } from '../../store/slices/shoppingSlice';
import { ShoppingList } from '../../types';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Button from '../UI/Button';

interface ShareListModalProps {
  isOpen: boolean;
  onClose: () => void;
  list: ShoppingList;
}

const ShareListModal: React.FC<ShareListModalProps> = ({ isOpen, onClose, list }) => {
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const dispatch = useDispatch();
  const { loading } = useSelector((state: RootState) => state.shopping);

  const shareUrl = `${window.location.origin}/shared/${list.id}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    await dispatch(shareShoppingList({ listId: list.id, email: email.trim() }));
    setEmail('');
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy URL:', error);
    }
  };

  const handleClose = () => {
    setEmail('');
    setCopied(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Share Shopping List" size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="bg-purple-100 p-4 rounded-full w-16 h-16 mx-auto mb-4">
            <Share className="h-8 w-8 text-purple-600 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Share "{list.name}"
          </h3>
          <p className="text-gray-600">
            Collaborate with others by sharing your shopping list
          </p>
        </div>

        {/* Share via Email */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900 flex items-center">
            <Mail className="h-5 w-5 mr-2" />
            Invite by Email
          </h4>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              type="email"
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="friend@example.com"
              icon={<Mail className="h-5 w-5" />}
              required
            />
            <Button
              type="submit"
              loading={loading}
              disabled={!email.trim()}
              className="w-full"
            >
              Send Invitation
            </Button>
          </form>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">Or share with link</span>
          </div>
        </div>

        {/* Share via Link */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900 flex items-center">
            <Copy className="h-5 w-5 mr-2" />
            Share Link
          </h4>
          <div className="flex items-center space-x-3">
            <Input
              value={shareUrl}
              readOnly
              className="flex-1 text-sm"
              onClick={(e) => (e.target as HTMLInputElement).select()}
            />
            <Button
              onClick={handleCopyUrl}
              variant="outline"
              className="flex-shrink-0"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-sm text-gray-600">
            Anyone with this link can view and edit your shopping list
          </p>
        </div>

        {/* Currently Shared With */}
        {list.sharedWith.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Shared With ({list.sharedWith.length})
            </h4>
            <div className="space-y-2">
              {list.sharedWith.map((email, index) => (
                <div key={index} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 p-1 rounded-full">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-sm text-gray-900">{email}</span>
                  </div>
                  <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                    Active
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ShareListModal;