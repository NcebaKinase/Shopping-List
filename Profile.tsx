import React, { Component } from 'react';
import { connect } from 'react-redux';
import { User, Mail, Phone, Lock, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { RootState } from '../store/store';
import { updateProfile, updatePassword, clearError } from '../store/slices/authSlice';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';

interface ProfileProps {
  user: any;
  loading: boolean;
  error: string | null;
  updateProfile: (data: any) => void;
  updatePassword: (data: any) => void;
  clearError: () => void;
}

interface ProfileState {
  activeTab: 'profile' | 'password';
  profileData: {
    name: string;
    surname: string;
    email: string;
    cellNumber: string;
  };
  passwordData: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  };
  validationErrors: {[key: string]: string};
  showSuccessMessage: boolean;
}

// This is one of the required class components
class Profile extends Component<ProfileProps, ProfileState> {
  constructor(props: ProfileProps) {
    super(props);
    this.state = {
      activeTab: 'profile',
      profileData: {
        name: props.user?.name || '',
        surname: props.user?.surname || '',
        email: props.user?.email || '',
        cellNumber: props.user?.cellNumber || '',
      },
      passwordData: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      },
      validationErrors: {},
      showSuccessMessage: false,
    };
  }

  componentDidUpdate(prevProps: ProfileProps) {
    if (prevProps.loading && !this.props.loading && !this.props.error) {
      this.setState({ 
        showSuccessMessage: true,
        passwordData: {
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }
      });
      setTimeout(() => {
        this.setState({ showSuccessMessage: false });
      }, 3000);
    }
  }

  componentWillUnmount() {
    this.props.clearError();
  }

  validateProfileForm = () => {
    const { profileData } = this.state;
    const errors: {[key: string]: string} = {};

    if (!profileData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!profileData.surname.trim()) {
      errors.surname = 'Surname is required';
    }

    if (!profileData.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(profileData.email)) {
      errors.email = 'Email is invalid';
    }

    if (!profileData.cellNumber.trim()) {
      errors.cellNumber = 'Cell number is required';
    } else if (!/^(\+27|0)[6-8][0-9]{8}$/.test(profileData.cellNumber)) {
      errors.cellNumber = 'Please enter a valid South African cell number';
    }

    this.setState({ validationErrors: errors });
    return Object.keys(errors).length === 0;
  };

  validatePasswordForm = () => {
    const { passwordData } = this.state;
    const errors: {[key: string]: string} = {};

    if (!passwordData.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }

    if (!passwordData.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      errors.newPassword = 'Password must be at least 6 characters';
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    this.setState({ validationErrors: errors });
    return Object.keys(errors).length === 0;
  };

  handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    this.setState(prevState => ({
      profileData: { ...prevState.profileData, [name]: value },
      validationErrors: { ...prevState.validationErrors, [name]: '' }
    }));
  };

  handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    this.setState(prevState => ({
      passwordData: { ...prevState.passwordData, [name]: value },
      validationErrors: { ...prevState.validationErrors, [name]: '' }
    }));
  };

  handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    this.props.clearError();

    if (!this.validateProfileForm()) {
      return;
    }

    this.props.updateProfile(this.state.profileData);
  };

  handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    this.props.clearError();

    if (!this.validatePasswordForm()) {
      return;
    }

    const { currentPassword, newPassword } = this.state.passwordData;
    this.props.updatePassword({ currentPassword, newPassword });
  };

  render() {
    const { loading, error } = this.props;
    const { 
      activeTab, 
      profileData, 
      passwordData, 
      validationErrors, 
      showSuccessMessage 
    } = this.state;

    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-full">
                <User className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Profile Settings</h1>
                <p className="text-blue-100 mt-1">Manage your account information</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              {[
                { id: 'profile', label: 'Profile Information', icon: User },
                { id: 'password', label: 'Change Password', icon: Lock }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => this.setState({ activeTab: tab.id as 'profile' | 'password' })}
                    className={`flex items-center space-x-2 py-4 px-6 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="p-6">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center space-x-2">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {showSuccessMessage && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg flex items-center space-x-2">
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm">
                  {activeTab === 'profile' ? 'Profile updated successfully!' : 'Password changed successfully!'}
                </span>
              </div>
            )}

            {activeTab === 'profile' && (
              <form onSubmit={this.handleProfileSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    name="name"
                    label="First Name"
                    value={profileData.name}
                    onChange={this.handleProfileChange}
                    error={validationErrors.name}
                    icon={<User className="h-5 w-5" />}
                    required
                  />

                  <Input
                    name="surname"
                    label="Last Name"
                    value={profileData.surname}
                    onChange={this.handleProfileChange}
                    error={validationErrors.surname}
                    icon={<User className="h-5 w-5" />}
                    required
                  />
                </div>

                <Input
                  name="email"
                  type="email"
                  label="Email Address"
                  value={profileData.email}
                  onChange={this.handleProfileChange}
                  error={validationErrors.email}
                  icon={<Mail className="h-5 w-5" />}
                  required
                />

                <Input
                  name="cellNumber"
                  type="tel"
                  label="Cell Number"
                  value={profileData.cellNumber}
                  onChange={this.handleProfileChange}
                  error={validationErrors.cellNumber}
                  icon={<Phone className="h-5 w-5" />}
                  required
                />

                <div className="flex justify-end">
                  <Button type="submit" loading={loading}>
                    <Save className="h-5 w-5 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </form>
            )}

            {activeTab === 'password' && (
              <form onSubmit={this.handlePasswordSubmit} className="space-y-6">
                <Input
                  name="currentPassword"
                  type="password"
                  label="Current Password"
                  value={passwordData.currentPassword}
                  onChange={this.handlePasswordChange}
                  error={validationErrors.currentPassword}
                  icon={<Lock className="h-5 w-5" />}
                  required
                />

                <Input
                  name="newPassword"
                  type="password"
                  label="New Password"
                  value={passwordData.newPassword}
                  onChange={this.handlePasswordChange}
                  error={validationErrors.newPassword}
                  icon={<Lock className="h-5 w-5" />}
                  required
                />

                <Input
                  name="confirmPassword"
                  type="password"
                  label="Confirm New Password"
                  value={passwordData.confirmPassword}
                  onChange={this.handlePasswordChange}
                  error={validationErrors.confirmPassword}
                  icon={<Lock className="h-5 w-5" />}
                  required
                />

                <div className="flex justify-end">
                  <Button type="submit" loading={loading}>
                    <Save className="h-5 w-5 mr-2" />
                    Change Password
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state: RootState) => ({
  user: state.auth.user,
  loading: state.auth.loading,
  error: state.auth.error,
});

const mapDispatchToProps = {
  updateProfile,
  updatePassword,
  clearError,
};

export default connect(mapStateToProps, mapDispatchToProps)(Profile);