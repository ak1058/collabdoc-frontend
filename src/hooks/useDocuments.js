import { useState, useEffect } from 'react';
import { documentsAPI } from '../services/api';

export const useDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchDocuments = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await documentsAPI.getAll();
      setDocuments(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  };

  const createDocument = async (title = 'Untitled Document') => {
    try {
      const response = await documentsAPI.create({ title });
      // The response now contains the 'sharedWith' array (which is empty)
      setDocuments(prev => [response.data, ...prev]);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create document');
      throw err;
    }
  };

  const deleteDocument = async (id) => {
    try {
      await documentsAPI.delete(id);
      setDocuments(prev => prev.filter(doc => doc.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete document');
      throw err;
    }
  };


  const shareDocument = async (documentId, email, permission) => {
    try {
      // API call will throw on error, which will be caught by the modal
      await documentsAPI.share(documentId, { email, permission });
      
      // After sharing, we must refetch the document list
      // to get the new 'sharedWith' data for the avatar stack.
      await fetchDocuments();
      
    } catch (err) {
      console.error('Share error in hook:', err);
      // Re-throw the error so the modal's catch block can handle it
      throw err;
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  return {
    documents,
    loading,
    error,
    createDocument,
    deleteDocument,
    shareDocument, 
    refetch: fetchDocuments
  };
};
