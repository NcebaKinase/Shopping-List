import React, { Component } from 'react';
import { connect } from 'react-redux';
import { ArrowLeft, Plus, Search, Share, Settings, CheckSquare, Square, Trash2, Edit3, Users, Calendar } from 'lucide-react';
import { RootState } from '../../store/store';
import { ShoppingList, ShoppingItem } from '../../types';
import { updateItemInList, deleteItemFromList, updateShoppingList, shareShoppingList } from '../../store/slices/shoppingSlice';
import Button from '../UI/Button';
import Input from '../UI/Input';
import AddItemModal from './AddItemModal';
import ShareListModal from './ShareListModal';

interface ShoppingListDetailsProps {
  currentList: ShoppingList | null;
  onBack: () => void;
  updateItemInList: (data: { listId: string; itemId: string; updates: Partial<ShoppingItem> }) => void;
  deleteItemFromList: (data: { listId: string; itemId: string }) => void;
  updateShoppingList: (list: ShoppingList) => void;
  shareShoppingList: (data: { listId: string; email: string }) => void;
}

interface ShoppingListDetailsState {
  searchTerm: string;
  sortBy: 'name' | 'category' | 'completed';
  showAddModal: boolean;
  showShareModal: boolean;
  editingListName: boolean;
  newListName: string;
}

// This is the third required class component
class ShoppingListDetails extends Component<ShoppingListDetailsProps, ShoppingListDetailsState> {
  constructor(props: ShoppingListDetailsProps) {
    super(props);
    this.state = {
      searchTerm: '',
      sortBy: 'name',
      showAddModal: false,
      showShareModal: false,
      editingListName: false,
      newListName: props.currentList?.name || '',
    };
  }

  componentDidUpdate(prevProps: ShoppingListDetailsProps) {
    if (prevProps.currentList?.name !== this.props.currentList?.name) {
      this.setState({ newListName: this.props.currentList?.name || '' });
    }
  }

  handleToggleComplete = (itemId: string, completed: boolean) => {
    if (!this.props.currentList) return;
    this.props.updateItemInList({
      listId: this.props.currentList.id,
      itemId,
      updates: { completed }
    });
  };

  handleDeleteItem = (itemId: string) => {
    if (!this.props.currentList) return;
    if (window.confirm('Are you sure you want to delete this item?')) {
      this.props.deleteItemFromList({
        listId: this.props.currentList.id,
        itemId
      });
    }
  };

  handleSaveListName = () => {
    if (!this.props.currentList || !this.state.newListName.trim()) return;
    
    this.props.updateShoppingList({
      ...this.props.currentList,
      name: this.state.newListName.trim()
    });
    this.setState({ editingListName: false });
  };

  getFilteredAndSortedItems = () => {
    if (!this.props.currentList) return [];

    let items = this.props.currentList.items.filter(item =>
      item.name.toLowerCase().includes(this.state.searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(this.state.searchTerm.toLowerCase())
    );

    return items.sort((a, b) => {
      switch (this.state.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'category':
          return a.category.localeCompare(b.category);
        case 'completed':
          return a.completed === b.completed ? 0 : a.completed ? 1 : -1;
        default:
          return 0;
      }
    });
  };

  getCategoryColor = (category: string) => {
    const colors = {
      'Groceries': 'bg-green-100 text-green-800',
      'Electronics': 'bg-blue-100 text-blue-800',
      'Clothing': 'bg-purple-100 text-purple-800',
      'Home': 'bg-yellow-100 text-yellow-800',
      'Health': 'bg-red-100 text-red-800',
      'Books': 'bg-indigo-100 text-indigo-800',
      'Other': 'bg-gray-100 text-gray-800',
    };
    return colors[category as keyof typeof colors] || colors.Other;
  };

  render() {
    const { currentList, onBack } = this.props;
    const { searchTerm, sortBy, showAddModal, showShareModal, editingListName, newListName } = this.state;

    if (!currentList) {
      return (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">No list selected</p>
        </div>
      );
    }

    const items = this.getFilteredAndSortedItems();
    const completedItems = currentList.items.filter(item => item.completed).length;
    const totalItems = currentList.items.length;
    const completionPercentage = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={onBack}
                className="!p-2"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              
              <div className="flex-1">
                {editingListName ? (
                  <div className="flex items-center space-x-2">
                    <Input
                      value={newListName}
                      onChange={(e) => this.setState({ newListName: e.target.value })}
                      className="text-2xl font-bold"
                      onKeyPress={(e) => e.key === 'Enter' && this.handleSaveListName()}
                      autoFocus
                    />
                    <Button size="sm" onClick={this.handleSaveListName}>
                      Save
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        this.setState({ editingListName: false, newListName: currentList.name });
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <h1 className="text-2xl font-bold text-gray-900">{currentList.name}</h1>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => this.setState({ editingListName: true })}
                      className="!p-1"
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                  <span className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    Updated {new Date(currentList.updatedAt).toLocaleDateString()}
                  </span>
                  {currentList.shared && (
                    <span className="flex items-center text-purple-600">
                      <Users className="h-4 w-4 mr-1" />
                      Shared with {currentList.sharedWith.length} people
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => this.setState({ showShareModal: true })}
              >
                <Share className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button onClick={() => this.setState({ showAddModal: true })}>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium text-gray-900">
                {completedItems} of {totalItems} items completed
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Search and Sort */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => this.setState({ searchTerm: e.target.value })}
                icon={<Search className="h-5 w-5" />}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              {['name', 'category', 'completed'].map(option => (
                <Button
                  key={option}
                  variant={sortBy === option ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => this.setState({ sortBy: option as 'name' | 'category' | 'completed' })}
                  className="capitalize"
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Items List */}
        <div className="bg-white rounded-lg shadow-sm border">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">
                {searchTerm ? 'No items found matching your search' : 'No items in this list yet'}
              </p>
              <Button onClick={() => this.setState({ showAddModal: true })}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Item
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {items.map(item => (
                <div key={item.id} className="p-4 flex items-center space-x-4 hover:bg-gray-50 transition-colors">
                  <button
                    onClick={() => this.handleToggleComplete(item.id, !item.completed)}
                    className="flex-shrink-0 text-blue-600 hover:text-blue-700"
                  >
                    {item.completed ? <CheckSquare className="h-5 w-5" /> : <Square className="h-5 w-5" />}
                  </button>
                  
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-medium ${item.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {item.name}
                    </h3>
                    <div className="flex items-center space-x-3 mt-1">
                      <span className="text-sm text-gray-500">Qty: {item.quantity}</span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${this.getCategoryColor(item.category)}`}>
                        {item.category}
                      </span>
                    </div>
                    {item.notes && (
                      <p className="text-sm text-gray-600 mt-1">{item.notes}</p>
                    )}
                  </div>
                  
                  <button
                    onClick={() => this.handleDeleteItem(item.id)}
                    className="flex-shrink-0 text-red-600 hover:text-red-700 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <AddItemModal
          isOpen={showAddModal}
          onClose={() => this.setState({ showAddModal: false })}
          listId={currentList.id}
        />

        <ShareListModal
          isOpen={showShareModal}
          onClose={() => this.setState({ showShareModal: false })}
          list={currentList}
        />
      </div>
    );
  }
}

const mapStateToProps = (state: RootState) => ({
  currentList: state.shopping.currentList,
});

const mapDispatchToProps = {
  updateItemInList,
  deleteItemFromList,
  updateShoppingList,
  shareShoppingList,
};

export default connect(mapStateToProps, mapDispatchToProps)(ShoppingListDetails);