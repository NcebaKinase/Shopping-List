import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingCart, X } from 'lucide-react';
import { RootState } from '../../store/store';
import { createShoppingList } from '../../store/slices/shoppingSlice';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Button from '../UI/Button';

interface CreateListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateListModal: React.FC<CreateListModalProps> = ({ isOpen, onClose }) => {
  const [listName, setListName] = useState('');
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { loading } = useSelector((state: RootState) => state.shopping);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listName.trim() || !user?.id) return;

    await dispatch(createShoppingList({ name: listName.trim(), userId: user.id }));
    setListName('');
    onClose();
  };

  const handleClose = () => {
    setListName('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New Shopping List">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="text-center mb-6">
          <div className="bg-blue-100 p-4 rounded-full w-16 h-16 mx-auto mb-4">
            <ShoppingCart className="h-8 w-8 text-blue-600 mx-auto" />
          </div>
          <p className="text-gray-600">
            Give your new shopping list a memorable name
          </p>
        </div>

        <Input
          label="List Name"
          value={listName}
          onChange={(e) => setListName(e.target.value)}
          placeholder="e.g., Weekly Groceries, Holiday Shopping"
          required
          className="text-lg"
          autoFocus
        />

        <div className="flex space-x-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            disabled={!listName.trim()}
            className="flex-1"
          >
            Create List
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateListModal;