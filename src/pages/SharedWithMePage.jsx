// src/pages/SharedWithMePage.jsx
import { useState, useEffect } from 'react';
import { useSharedDocuments } from '../hooks/useSharedDocuments';
import { useAuth } from '../hooks/useAuth';
import { getGreeting } from '../utils/greeting';
import Header from '../components/layout/Header';
import SharedDocumentsGrid from '../components/documents/SharedDocumentsGrid';

const SharedWithMePage = () => {
  const { documents, loading, error } = useSharedDocuments();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const greeting = getGreeting();

  const filteredDocuments = documents.filter(doc =>
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.ownerUsername.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container mx-auto px-6 pt-24 pb-8">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-3xl">{greeting.icon}</span>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Shared with {user?.username}
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Documents others have shared with you
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 sm:mt-0">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search documents or owners..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Shared Documents
            </h2>
            <div className="text-sm text-gray-500">
              {filteredDocuments.length} document{filteredDocuments.length !== 1 ? 's' : ''}
            </div>
          </div>

          <SharedDocumentsGrid
            documents={filteredDocuments}
            loading={loading}
            error={error}
          />

          {/* Empty States */}
          {!loading && filteredDocuments.length === 0 && searchTerm && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No shared documents found</h3>
              <p className="text-gray-600">
                No documents match your search for "{searchTerm}"
              </p>
            </div>
          )}

          {!loading && documents.length === 0 && !searchTerm && (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No documents shared yet</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                When someone shares a document with you, it will appear here. 
                You'll be able to view or edit based on the permissions they grant you.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default SharedWithMePage;