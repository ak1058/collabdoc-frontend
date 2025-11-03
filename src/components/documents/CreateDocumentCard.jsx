import { useState } from 'react';

const CreateDocumentCard = ({ onCreate }) => {
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    if (isCreating) return;
    
    setIsCreating(true);
    try {
      await onCreate();
    } catch (error) {
      console.error('Failed to create document:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <button
      onClick={handleCreate}
      disabled={isCreating}
      className="w-full h-full min-h-[160px] bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 flex flex-col items-center justify-center group disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isCreating ? (
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></div>
          <span className="text-sm text-gray-600">Creating...</span>
        </div>
      ) : (
        <>
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
            <svg className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <span className="text-sm font-medium text-gray-600 group-hover:text-blue-600 transition-colors">
            Create new document
          </span>
        </>
      )}
    </button>
  );
};

export default CreateDocumentCard;