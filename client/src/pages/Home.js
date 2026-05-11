// src/pages/Home.js
import React from 'react';
import MaterialList from '../components/MaterialsList';
import UploadForm from '../components/UploadForm';

const Home = () => {
  return (
    <div>
      <h1>College Knowledge Vault 📚</h1>
      <UploadForm />
      <MaterialList />
    </div>
  );
};

export default Home;
