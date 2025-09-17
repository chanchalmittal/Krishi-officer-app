import React, { useState } from 'react';
import styled from 'styled-components';
import toast from 'react-hot-toast';

const ProfileContainer = styled.div`
  max-width: 600px;
  margin: 40px auto;
  padding: 40px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  box-shadow: 0 8px 32px r        <SubmitButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <div className="loading-spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }}></div>
              <span>Saving...</span>
            </>
          ) : (
            <span>
              {user ? 'Update Profile' : 'Create Profile'}
            </span>
          )}, 0.1);
`;

const ProfileHeader = styled.div`
  text-align: center;
  margin-bottom: 32px;
  
  h2 {
    color: #28a745;
    margin-bottom: 8px;
    font-size: 2rem;
  }
  
  p {
    color: #6c757d;
    font-size: 1.1rem;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  
  label {
    font-weight: 600;
    color: #333;
    font-size: 1rem;
  }
  
  input, select, textarea {
    padding: 12px 16px;
    border: 2px solid #e9ecef;
    border-radius: 8px;
    font-size: 1rem;
    font-family: 'Roboto', sans-serif;
    transition: border-color 0.3s ease;
    
    &:focus {
      outline: none;
      border-color: #28a745;
    }
  }
  
  select {
    cursor: pointer;
  }
`;

const CropSelection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-top: 8px;
`;

const CropOption = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #28a745;
    background: rgba(40, 167, 69, 0.05);
  }
  
  input[type="checkbox"] {
    margin: 0;
  }
  
  &.selected {
    border-color: #28a745;
    background: rgba(40, 167, 69, 0.1);
  }
`;

const SubmitButton = styled.button`
  background: #28a745;
  color: white;
  border: none;
  padding: 16px 32px;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover:not(:disabled) {
    background: #218838;
    transform: translateY(-2px);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const UserProfile = ({ onProfileComplete, user = null }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    location: user?.location || '',
    district: user?.district || '',
    phoneNumber: user?.phoneNumber || '',
    farmSize: user?.farmSize || '',
    crops: user?.crops || [],
    season: user?.season || '',
    experience: user?.experience || '',
    preferredLanguage: user?.preferredLanguage || 'english'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Kerala districts list
    const keralaDistricts = [
    'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki',
    'Ernakulam', 'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'
  ];

  // Common crops in Kerala
  const availableCrops = [
    'Rice', 'Coconut', 'Black Pepper', 'Cardamom', 'Rubber', 'Tea', 'Coffee',
    'Banana', 'Cassava', 'Pulses', 'Vegetables', 'Fruits',
    'Grass', 'Chili', 'Ginger', 'Turmeric'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCropSelection = (crop) => {
    setFormData(prev => ({
      ...prev,
      crops: prev.crops.includes(crop)
        ? prev.crops.filter(c => c !== crop)
        : [...prev.crops, crop]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.district || !formData.location || formData.crops.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      // Add user ID and timestamp
      const profileData = {
        ...formData,
        id: user?.id || Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Save to localStorage and call parent callback
      localStorage.setItem('krishiUserProfile', JSON.stringify(profileData));
      onProfileComplete(profileData);
      
      toast.success('Profile saved successfully!');
      
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Error occurred while saving profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProfileContainer>
      <ProfileHeader>
        <h2>
          {user ? 'Update Your Profile' : 'Create Your Profile'}
        </h2>
        <p>
          Share your information for better agricultural advice
        </p>
      </ProfileHeader>

      <Form onSubmit={handleSubmit}>
                <FormGroup>
          <label>Name *</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter your full name"
            required
          />
        </FormGroup>

        <FormGroup>
          <label>District *</label>
          <select
            value={formData.district}
            onChange={(e) => setFormData({ ...formData, district: e.target.value })}
            required
          >
            <option value="">Select District</option>
            {keralaDistricts.map(district => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </FormGroup>

                <FormGroup>
          <label>Location *</label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="Village/Town name"
            required
          />
        </FormGroup>

        <FormGroup>
          <label>Phone Number</label>
          <input
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            placeholder="10-digit phone number"
          />
        </FormGroup>

        <FormGroup>
          <label>Farm Area (acres)</label>
          <input
            type="number"
            name="farmSize"
            value={formData.farmSize}
            onChange={handleInputChange}
            placeholder="1.5"
            step="0.1"
            min="0"
          />
        </FormGroup>

        <FormGroup>
          <label>Crops You Grow *</label>
          <CropSelection>
            {availableCrops.map(crop => (
              <CropOption
                key={crop}
                className={formData.crops.includes(crop) ? 'selected' : ''}
              >
                <input
                  type="checkbox"
                  checked={formData.crops.includes(crop)}
                  onChange={() => handleCropSelection(crop)}
                />
                <span>{crop}</span>
              </CropOption>
            ))}
          </CropSelection>
        </FormGroup>

        <FormGroup>
          <label>Current Season</label>
          <select
            name="season"
            value={formData.season}
            onChange={handleInputChange}
          >
            <option value="">Select Season</option>
            <option value="summer">Summer (March-June)</option>
            <option value="monsoon">Monsoon (June-September)</option>
            <option value="winter">Winter (October-February)</option>
          </select>
        </FormGroup>

        <FormGroup>
          <label>Farming Experience</label>
          <select
            name="currentSeason"
            value={formData.currentSeason}
            onChange={handleInputChange}
          >
            <option value="">Select Season</option>
            <option value="kharif">Kharif (Monsoon)</option>
            <option value="rabi">Rabi (Winter)</option>
            <option value="summer">Summer/Zaid</option>
          </select>
        </FormGroup>

        <FormGroup>
          <label>Farming Experience</label>
          <select
            name="experience"
            value={formData.experience}
            onChange={handleInputChange}
          >
            <option value="">Select Experience</option>
            <option value="new">New Farmer (Less than 1 year)</option>
            <option value="beginner">Beginner (1-3 years)</option>
            <option value="intermediate">Intermediate (3-10 years)</option>
            <option value="experienced">Experienced (10+ years)</option>
          </select>
        </FormGroup>

        <SubmitButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <div className="loading-spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }}></div>
              <span>Saving...</span>
            </>
          ) : (
            <span>
              {user ? 'Update Profile' : 'Create Profile'}
            </span>
          )}
        </SubmitButton>
      </Form>
    </ProfileContainer>
  );
};

export default UserProfile;