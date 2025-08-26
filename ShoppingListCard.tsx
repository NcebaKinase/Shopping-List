import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Calendar, Users, ShoppingBag, MoreHorizontal, Eye, Edit, Share, Trash2 } from 'lucide-react';
import { ShoppingList } from '../../types';
import { setCurrentList, deleteShoppingList } from '../../store/slices/shoppingSlice';
import Button from '../UI/Button';

interface ShoppingListCardProps {
  list: ShoppingList;
  viewMode: 'grid' | 'list';
  onViewDetails: () => void;
  setCurrentList: (list: ShoppingList) => void;
  deleteShoppingList: (listId: string) => void;
}

interface ShoppingListCardState {
  showActions: boolean;
}

// This is another required class component
class ShoppingListCard extends Component<ShoppingListCardProps, ShoppingListCardState> {
  constructor(props: ShoppingListCardProps) {
    super(props);
    this.state = {
      showActions: false,
    };
  }

  handleViewDetails = () => {
    this.props.setCurrentList(this.props.list);
    this.props.onViewDetails();
  };

  handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this shopping list?')) {
      this.props.deleteShoppingList(this.props.list.id);
    }
  };

  getCategoryColors = () => {
    const categories = [...new Set(this.props.list.items.map(item => item.category))];
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-yellow-100 text-yellow-800',
      'bg-purple-100 text-purple-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800',
    ];
    return categories.slice(0, 3).map((category, index) => ({
      category,
      color: colors[index % colors.length],
    }));
  };

  render() {
    const { list, viewMode } = this.props;
    const { showActions } = this.state;
    const completedItems = list.items.filter(item => item.completed).length;
    const totalItems = list.items.length;
    const completionPercentage = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;
    const categoryColors = this.getCategoryColors();

    if (viewMode === 'list') {
      return (
        <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-all duration-200 cursor-pointer">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              <div className="flex-shrink-0">
                <div className="bg-blue-100 p-3 rounded-full">
                  <ShoppingBag className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 truncate">{list.name}</h3>
                <div className="flex items-center space-x-4 mt-1">
                  <span className="text-sm text-gray-500">
                    {totalItems} item{totalItems !== 1 ? 's' : ''} • {completedItems} completed
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(list.updatedAt).toLocaleDateString()}
                  </span>
                  {list.shared && (
                    <span className="inline-flex items-center text-sm text-purple-600">
                      <Users className="h-4 w-4 mr-1" />
                      Shared
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <Button variant="outline" size="sm" onClick={this.handleViewDetails}>
                <Eye className="h-4 w-4 mr-1" />
                View
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                {list.name}
              </h3>
              <div className="flex items-center text-sm text-gray-500 space-x-4">
                <span className="flex items-center">
                  <ShoppingBag className="h-4 w-4 mr-1" />
                  {totalItems} item{totalItems !== 1 ? 's' : ''}
                </span>
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {new Date(list.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => this.setState({ showActions: !showActions })}
                className="!p-2"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
              
              {showActions && (
                <div className="absolute right-0 top-10 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 min-w-[150px]">
                  <button
                    onClick={this.handleViewDetails}
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full text-left"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </button>
                  <button
                    onClick={this.handleDelete}
                    className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Progress</span>
              <span className="text-gray-900 font-medium">
                {completedItems}/{totalItems} ({Math.round(completionPercentage)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          {/* Categories */}
          {categoryColors.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {categoryColors.map(({ category, color }) => (
                <span
                  key={category}
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}
                >
                  {category}
                </span>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            {list.shared ? (
              <div className="flex items-center text-sm text-purple-600">
                <Users className="h-4 w-4 mr-1" />
                <span>Shared with {list.sharedWith.length} people</span>
              </div>
            ) : (
              <div className="flex items-center text-sm text-gray-500">
                <Users className="h-4 w-4 mr-1" />
                <span>Private list</span>
              </div>
            )}
            
            <Button
              size="sm"
              onClick={this.handleViewDetails}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

const mapDispatchToProps = {
  setCurrentList,
  deleteShoppingList,
};

export default connect(null, mapDispatchToProps)(ShoppingListCard);