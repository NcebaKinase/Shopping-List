import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Package, Hash, FileText, Tag, Image } from 'lucide-react';
import { RootState } from '../../store/store';
import { addItemToList } from '../../store/slices/shoppingSlice';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Button from '../UI/Button';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  listId: string;
}

const AddItemModal: React.FC<AddItemModalProps> = ({ isOpen, onClose, listId }) => {
  const [itemData, setItemData] = useState({
    name: '',
    quantity: 1,
    notes: '',
    category: 'Other',
    image: '',
  });

  const dispatch = useDispatch();
  const { loading } = useSelector((state: RootState) => state.shopping);

  const categories = [
    'Groceries', 'Electronics', 'Clothing', 'Home', 'Health', 'Books', 'Other'
  ];

  const sampleImages = [
    'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
    'https://images.pexels.com/photos/459005/pexels-photo-459005.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
    'https://images.pexels.com/photos/209439/pexels-photo-209439.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
    'https://images.pexels.com/photos/2536965/pexels-photo-2536965.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
    'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemData.name.trim()) return;

    await dispatch(addItemToList({ 
      listId, 
      item: {
        ...itemData,
        name: itemData.name.trim(),
        completed: false,
      }
    }));
    
    setItemData({
      name: '',
      quantity: 1,
      notes: '',
      category: 'Other',
      image: '',
    });
    onClose();
  };

  const handleClose = () => {
    setItemData({
      name: '',
      quantity: 1,
      notes: '',
      category: 'Other',
      image: '',
    });
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setItemData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 1 : value
    }));
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Item" size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Input
              name="name"
              label="Item Name"
              value={itemData.name}
              onChange={handleChange}
              icon={<Package className="h-5 w-5" />}
              placeholder="e.g., Milk, iPhone, T-shirt"
              required
              autoFocus
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                name="quantity"
                type="number"
                label="Quantity"
                value={itemData.quantity}
                onChange={handleChange}
                icon={<Hash className="h-5 w-5" />}
                min="1"
                required
              />

              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">
                  Category
                </label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <select
                    name="category"
                    value={itemData.category}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                Notes (optional)
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                <textarea
                  name="notes"
                  value={itemData.notes}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3 py-2 rounded-lg border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  rows={3}
                  placeholder="Any additional notes..."
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Input
              name="image"
              label="Image URL (optional)"
              value={itemData.image}
              onChange={handleChange}
              icon={<Image className="h-5 w-5" />}
              placeholder="https://example.com/image.jpg"
            />

            {/* Image Preview */}
            {itemData.image && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Preview</label>
                <img
                  src={itemData.image}
                  alt="Item preview"
                  className="w-full h-32 object-cover rounded-lg border"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
            )}

            {/* Sample Images */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Or choose a sample image:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {sampleImages.map((imageUrl, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setItemData(prev => ({ ...prev, image: imageUrl }))}
                    className="relative overflow-hidden rounded-lg border-2 border-transparent hover:border-blue-500 transition-colors"
                  >
                    <img
                      src={imageUrl}
                      alt={`Sample ${index + 1}`}
                      className="w-full h-16 object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-3 pt-6 border-t">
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
            disabled={!itemData.name.trim()}
            className="flex-1"
          >
            Add Item
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddItemModal;