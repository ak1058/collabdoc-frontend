// src/hooks/useSharedDocuments.js
import { useState, useEffect } from 'react';
import { documentsAPI } from '../services/api';

export const useSharedDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchSharedDocuments = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await documentsAPI.getSharedWithMe();
      setDocuments(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch shared documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSharedDocuments();
  }, []);

  return {
    documents,
    loading,
    error,
    refetch: fetchSharedDocuments
  };
};