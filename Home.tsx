import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, Filter, Grid, List as ListIcon } from 'lucide-react';
import { RootState } from '../store/store';
import { fetchShoppingLists, setSearchTerm, setSortBy, setSortOrder } from '../store/slices/shoppingSlice';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';
import ShoppingListCard from '../components/Shopping/ShoppingListCard';
import CreateListModal from '../components/Shopping/CreateListModal';
import ShoppingListDetails from '../components/Shopping/ShoppingListDetails';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const Home: React.FC = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useSelector((state: RootState) => state.auth);
  const { lists, loading, searchTerm, sortBy, sortOrder, currentList } = useSelector((state: RootState) => state.shopping);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchShoppingLists(user.id));
    }
  }, [dispatch, user?.id]);

  // URL synchronization
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlSort = searchParams.get('sort') || 'name';
    const urlOrder = searchParams.get('order') || 'asc';

    if (urlSearch !== searchTerm) {
      dispatch(setSearchTerm(urlSearch));
    }
    if (urlSort !== sortBy) {
      dispatch(setSortBy(urlSort as 'name' | 'category' | 'date'));
    }
    if (urlOrder !== sortOrder) {
      dispatch(setSortOrder(urlOrder as 'asc' | 'desc'));
    }
  }, [searchParams, searchTerm, sortBy, sortOrder, dispatch]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    dispatch(setSearchTerm(value));
    
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set('search', value);
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (newSortBy: 'name' | 'category' | 'date') => {
    const newOrder = sortBy === newSortBy && sortOrder === 'asc' ? 'desc' : 'asc';
    dispatch(setSortBy(newSortBy));
    dispatch(setSortOrder(newOrder));

    const newParams = new URLSearchParams(searchParams);
    newParams.set('sort', newSortBy);
    newParams.set('order', newOrder);
    setSearchParams(newParams);
  };

  const filteredAndSortedLists = React.useMemo(() => {
    let filtered = lists.filter(list =>
      list.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      list.items.some(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );

    return filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'date':
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case 'category':
          const aCategories = [...new Set(a.items.map(item => item.category))].join(', ');
          const bCategories = [...new Set(b.items.map(item => item.category))].join(', ');
          comparison = aCategories.localeCompare(bCategories);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [lists, searchTerm, sortBy, sortOrder]);

  if (showDetails && currentList) {
    return <ShoppingListDetails onBack={() => setShowDetails(false)} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Shopping Lists</h1>
          <p className="text-gray-600 mt-1">
            {lists.length} list{lists.length !== 1 ? 's' : ''} • Welcome back, {user?.name}!
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="flex-shrink-0">
          <Plus className="h-5 w-5 mr-2" />
          New List
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search lists and items..."
              value={searchTerm}
              onChange={handleSearchChange}
              icon={<Search className="h-5 w-5" />}
              className="w-full"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Filter className="h-4 w-4" />
              <span>Sort by:</span>
            </div>
            
            {['name', 'date', 'category'].map((option) => (
              <Button
                key={option}
                variant={sortBy === option ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleSortChange(option as 'name' | 'category' | 'date')}
                className="capitalize"
              >
                {option === 'date' ? 'Date Updated' : option}
                {sortBy === option && (
                  <span className="ml-1">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </Button>
            ))}

            <div className="h-6 w-px bg-gray-300" />

            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="!p-2"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="!p-2 ml-1"
              >
                <ListIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Lists */}
      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredAndSortedLists.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-gray-100 p-6 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-4">
            <ListIcon className="h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? 'No lists found' : 'No shopping lists yet'}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm 
              ? 'Try adjusting your search terms'
              : 'Create your first shopping list to get started'
            }
          </p>
          {!searchTerm && (
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-5 w-5 mr-2" />
              Create Your First List
            </Button>
          )}
        </div>
      ) : (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'space-y-4'
        }>
          {filteredAndSortedLists.map((list) => (
            <ShoppingListCard
              key={list.id}
              list={list}
              viewMode={viewMode}
              onViewDetails={() => setShowDetails(true)}
            />
          ))}
        </div>
      )}

      <CreateListModal 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
};

export default Home;