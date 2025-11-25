import React from 'react';
import Profile from '../components/profile/Profile';

const ProfilePage = () => {
  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-lg-8 mx-auto">
          <Profile />
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;