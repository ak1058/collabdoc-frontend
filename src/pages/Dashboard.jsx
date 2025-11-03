import { useState, useEffect } from 'react';
import { useDocuments } from '../hooks/useDocuments';
import { useAuth } from '../hooks/useAuth';
import { getGreeting } from '../utils/greeting';
import Header from '../components/layout/Header';
import DocumentsGrid from '../components/documents/DocumentsGrid';
import StickyActionBar from '../components/documents/StickyActionBar';
import ShareModal from '../components/documents/ShareModal'; // <-- IMPORT MODAL

const Dashboard = () => {
  // --- ADDED SHARE FUNCTION ---
  const { documents, loading, error, createDocument, deleteDocument, shareDocument } = useDocuments();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showStickyBar, setShowStickyBar] = useState(false);
  const greeting = getGreeting();

  // --- STATE FOR SHARE MODAL ---
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [sharingDocument, setSharingDocument] = useState(null); // Doc to share

  const filteredDocuments = documents.filter(doc =>
    doc.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleScroll = () => {
      const scrollThreshold = 150; 
      setShowStickyBar(window.scrollY > scrollThreshold);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCreateDocument = async () => {
    try {
      await createDocument();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Failed to create document:', error);
    }
  };

  const handleDeleteDocument = async (id) => {
    // We can show a native confirm for delete, but a modal for share
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await deleteDocument(id);
      } catch (error) {
        console.error('Failed to delete document:', error);
      }
    }
  };

  // --- HANDLERS FOR SHARE MODAL ---
  const handleOpenShareModal = (doc) => {
    setSharingDocument(doc);
    setIsShareModalOpen(true);
  };

  const handleCloseShareModal = () => {
    setIsShareModalOpen(false);
    setSharingDocument(null);
  };

  const handleShareSubmit = async (documentId, email, permission) => {
    // The shareDocument hook will handle errors and refetch
    await shareDocument(documentId, email, permission);
    // Don't close modal on success, so user can add more people
  };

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
                    {greeting.text}, {user?.username}!
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Ready to create something amazing today?
                  </p>
                </div>
              </div>
            </div>

            {!showStickyBar && (
              <div className="mt-4 sm:mt-0">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search documents..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-64 px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        </div>

        {showStickyBar && (
          <StickyActionBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onCreateDocument={handleCreateDocument}
            documentCount={filteredDocuments.length}
          />
        )}

        <section className={showStickyBar ? 'mt-4' : ''}>
          {!showStickyBar && (
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Your Documents
              </h2>
              <div className="text-sm text-gray-500">
                {filteredDocuments.length} document{filteredDocuments.length !== 1 ? 's' : ''}
              </div>
            </div>
          )}

          {/* --- UPDATED DocumentsGrid props --- */}
          <DocumentsGrid
            documents={filteredDocuments}
            loading={loading}
            error={error}
            onCreateDocument={handleCreateDocument}
            onDeleteDocument={handleDeleteDocument}
            onShareClick={handleOpenShareModal} 
          />

          {/* ... (Empty state code remains the same) ... */}
           {!loading && filteredDocuments.length === 0 && searchTerm && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No documents found</h3>
              <p className="text-gray-600">
                No documents match your search for "{searchTerm}"
              </p>
            </div>
          )}

          {!loading && documents.length === 0 && !searchTerm && (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Start Creating, {user?.username}!</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Create your first document and start collaborating with others in real-time. Your journey to seamless document editing begins here.
              </p>
              <button
                onClick={handleCreateDocument}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
              >
                Create Your First Document
              </button>
            </div>
          )}

        </section>
      </main>

      {/* --- RENDER THE MODAL --- */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={handleCloseShareModal}
        document={sharingDocument}
        onShare={handleShareSubmit}
      />
    </div>
  );
};

export default Dashboard;
