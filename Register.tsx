import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, User, Phone, ShoppingCart, AlertCircle, CheckCircle } from 'lucide-react';
import { registerUser, clearError } from '../store/slices/authSlice';
import { RootState } from '../store/store';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    surname: '',
    cellNumber: '',
  });

  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/home');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const validateForm = () => {
    const errors: {[key: string]: string} = {};

    if (!formData.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!formData.surname.trim()) {
      errors.surname = 'Surname is required';
    }

    if (!formData.cellNumber.trim()) {
      errors.cellNumber = 'Cell number is required';
    } else if (!/^(\+27|0)[6-8][0-9]{8}$/.test(formData.cellNumber)) {
      errors.cellNumber = 'Please enter a valid South African cell number';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(clearError());

    if (!validateForm()) {
      return;
    }

    const { confirmPassword, ...userData } = formData;
    await dispatch(registerUser(userData));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center">
          <div className="flex justify-center">
            <div className="bg-green-100 p-3 rounded-full">
              <ShoppingCart className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <h2 className="mt-4 text-3xl font-bold text-gray-900">Create Account</h2>
          <p className="mt-2 text-gray-600">Join ShopList today</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center space-x-2">
            <AlertCircle className="h-5 w-5" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <Input
              name="name"
              type="text"
              label="Name"
              value={formData.name}
              onChange={handleChange}
              error={validationErrors.name}
              icon={<User className="h-5 w-5" />}
              required
              placeholder="First name"
            />

            <Input
              name="surname"
              type="text"
              label="Surname"
              value={formData.surname}
              onChange={handleChange}
              error={validationErrors.surname}
              icon={<User className="h-5 w-5" />}
              required
              placeholder="Last name"
            />
          </div>

          <Input
            name="email"
            type="email"
            label="Email Address"
            value={formData.email}
            onChange={handleChange}
            error={validationErrors.email}
            icon={<Mail className="h-5 w-5" />}
            required
            placeholder="Enter your email"
          />

          <Input
            name="cellNumber"
            type="tel"
            label="Cell Number"
            value={formData.cellNumber}
            onChange={handleChange}
            error={validationErrors.cellNumber}
            icon={<Phone className="h-5 w-5" />}
            required
            placeholder="e.g., 0823456789"
          />

          <Input
            name="password"
            type="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            error={validationErrors.password}
            icon={<Lock className="h-5 w-5" />}
            required
            placeholder="At least 6 characters"
          />

          <Input
            name="confirmPassword"
            type="password"
            label="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={validationErrors.confirmPassword}
            icon={<CheckCircle className="h-5 w-5" />}
            required
            placeholder="Repeat password"
          />

          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
          >
            Create Account
          </Button>
        </form>

        <div className="text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-green-600 hover:text-green-700 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;