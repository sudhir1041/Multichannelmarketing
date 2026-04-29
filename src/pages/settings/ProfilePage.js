import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';
import { adminAPI } from '../../services/api';
import {
  Edit,
  Save,
  Cancel,
  Email,
  Phone,
  Person,
  Work,
  CalendarToday,
  PhotoCamera,
} from '@mui/icons-material';

const ProfilePage = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(user?.admin_profile?.avatar || user?.employee_profile?.avatar || null);
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.admin_profile?.phone || user?.employee_profile?.phone || '',
    company_name: user?.admin_profile?.company_name || '',
    address: user?.admin_profile?.address || '',
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      
      const formDataImg = new FormData();
      formDataImg.append('profile_image', file);
      
      try {
        const response = await adminAPI.uploadProfileImage(formDataImg);
        
        if (response.ok) {
          const data = await response.json();
          setProfileImage(data.image_url);
          toast.success('Profile image updated successfully');
          
          // Update user data in localStorage
          const userData = JSON.parse(localStorage.getItem('user_data'));
          if (userData.admin_profile) {
            userData.admin_profile.avatar = data.image_url;
          } else if (userData.employee_profile) {
            userData.employee_profile.avatar = data.image_url;
          }
          localStorage.setItem('user_data', JSON.stringify(userData));
        } else {
          const error = await response.json();
          toast.error(error.error || 'Failed to upload image');
        }
      } catch (error) {
        toast.error('Failed to upload image');
      }
    }
  };

  const handleSave = async () => {
    try {
      const response = await adminAPI.updateProfile(formData);
      
      if (response.ok) {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
        
        const userData = JSON.parse(localStorage.getItem('user_data'));
        userData.first_name = formData.first_name;
        userData.last_name = formData.last_name;
        localStorage.setItem('user_data', JSON.stringify(userData));
        window.location.reload();
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleCancel = () => {
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone: user?.admin_profile?.phone || user?.employee_profile?.phone || '',
      company_name: user?.admin_profile?.company_name || '',
      address: user?.admin_profile?.address || '',
    });
    setIsEditing(false);
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
        <p className="text-gray-600">View and manage your profile information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="text-center">
              <div className="relative inline-block">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-indigo-600 font-bold text-2xl">
                      {user?.first_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </span>
                  )}
                </div>
                
                {isEditing && (
                  <label className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700">
                    <PhotoCamera className="h-4 w-4" />
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-1">
                {user?.first_name} {user?.last_name}
              </h3>
              <p className="text-gray-600 capitalize mb-2">
                {user?.role === 'super_admin' ? 'Super Admin' : user?.role?.replace('_', ' ')}
              </p>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>

            <div className="mt-6 pt-6 border-t">
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <CalendarToday className="h-4 w-4 mr-3" />
                  <span>Joined {new Date(user?.date_joined).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Work className="h-4 w-4 mr-3" />
                  <span className="capitalize">
                    {user?.role === 'super_admin' ? 'Super Admin' : user?.role?.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleSave}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    <Cancel className="h-4 w-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Person className="h-5 w-5 text-gray-400 mr-3" />
                    <span>{formData.first_name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Person className="h-5 w-5 text-gray-400 mr-3" />
                    <span>{formData.last_name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Email className="h-5 w-5 text-gray-400 mr-3" />
                  <span>{user?.email}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter phone number"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Phone className="h-5 w-5 text-gray-400 mr-3" />
                    <span>{formData.phone || 'Not provided'}</span>
                  </div>
                )}
              </div>

              {user?.role === 'admin' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    ) : (
                      <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <Work className="h-5 w-5 text-gray-400 mr-3" />
                        <span>{formData.company_name || 'Not provided'}</span>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                    {isEditing ? (
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        rows="3"
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                        placeholder="Enter address"
                      />
                    ) : (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span>{formData.address || 'Not provided'}</span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;