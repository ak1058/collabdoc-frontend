import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { websocketService } from '../services/websocketService';
import { documentsAPI } from '../services/api'; // <-- IMPORT documentsAPI
import { useAuth } from '../hooks/useAuth';
// We'll bring these back in to build the full header
import ShareModal from '../components/documents/ShareModal';
import AvatarStack from '../components/documents/AvatarStack';

// Define Quill toolbar options
const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
  ['link', 'image'],
  ['clean']
];

const DocumentEditor = () => {
  const { documentId } = useParams();
  const [quill, setQuill] = useState(null);
  const [status, setStatus] = useState('Initializing...');
  const { user } = useAuth();
  
 
  const [docDetails, setDocDetails] = useState(null);
  // -----------------------------------------------------------------------------------------
  
  const [documentTitle, setDocumentTitle] = useState('');
  const [originalTitle, setOriginalTitle] = useState('');
  const [permission, setPermission] = useState(null); // 'READER', 'EDITOR', 'OWNER'
  const [isSaving, setIsSaving] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareError, setShareError] = useState('');

  console.log("share modal stateee...., " ,isShareModalOpen);


  // Extract primitive values. These ARE stable between renders.
  const username = user?.username;
  const email = user?.email; 
  // --------------------------------

  const wrapperRef = useRef(null);

  // Phase 1: Initialize Quill Editor (no change)
  const initializeQuill = useCallback((wrapper) => {
    if (wrapper == null) return;

    wrapper.innerHTML = ''; // Clear previous
    // This line will now work, as 'document' refers to the browser's global object
    const editor = document.createElement('div'); 
    wrapper.append(editor);
    
    const q = new Quill(editor, {
      theme: 'snow',
      modules: { toolbar: TOOLBAR_OPTIONS },
    });
    q.disable(); // Always start disabled
    setQuill(q);
  }, []);

  useEffect(() => {
    if (wrapperRef.current) {
      initializeQuill(wrapperRef.current);
    }
  }, [initializeQuill]);


  // --- Phase 2: Fetch Document Details (for Title & Permission) ---
  useEffect(() => {
    
    // check 'username' and 'email' here
    if (!documentId || !username || !email) return; 
    // --------------------

    setStatus('Loading document details...');
    
    documentsAPI.getById(documentId)
      .then(response => {
        const doc = response.data;
        
        // --- Use the renamed state variable ---
        setDocDetails(doc);
        // -----------------------------------------
        
        setDocumentTitle(doc.title); 
        setOriginalTitle(doc.title); 
        
        // Find the user's permission
        if (doc.ownerUsername === username) { 
          console.log(username, "doccccc", doc.ownerUsername)
          setPermission('OWNER');
        } else {
          // --- (Part 3) ---
         
          
          const myPermission = doc.sharedWith.find(p => p.email === email);
          console.log(myPermission.permission,"mypermissionnnn")
          // --------------------
          if (myPermission) {
            setPermission(myPermission.permission); // 'EDITOR' or 'READER'
          } else {
            setPermission('NONE');
            setStatus('Error: You do not have permission to view this document.');
          }
        }
      })
      .catch(err => {
        console.error('Failed to fetch document details:', err);
        setStatus('Error loading document.');
        setPermission('NONE');
      });

  }, [documentId, username, email]); 

  
  // --- Wrap callbacks in useCallback to stabilize them ---

  // 1. Callback for "full content"
  const onContentReceived = useCallback((content) => {
    if (!quill) return;
    
    quill.setContents(content, 'silent');
    
    if (permission === 'READER') {
      quill.enable(false); // Make editor READ-ONLY
      setStatus('Connected (View Only)');
    } else {
      quill.enable(true); // Enable for OWNER/EDITOR
      setStatus('Connected');
    }
  }, [quill, permission]); // Dependencies: runs only if quill or permission changes

  // 2. Callback for "live changes"
  const onChangesReceived = useCallback((payload) => {
    if (!quill || !username) return; // <-- Use stable 'username'

    const { delta, sender } = payload;
    
   

    if (sender === username) { 
      return; 
    }
    // --------------------------------
    
    quill.updateContents(delta, 'silent');
  }, [quill, username]); 

  // 3. Callback for "text-change" listener
  const handleChange = useCallback((delta, oldDelta, source) => {
    if (!quill) return;

    if (source !== 'user' || (permission !== 'EDITOR' && permission !== 'OWNER')) {
      return; 
    }
    const fullDelta = quill.getContents(); 
    websocketService.sendEdit(documentId, delta, fullDelta);
  }, [quill, documentId, permission]); 

  // Phase 3: Connect WebSocket (now depends on permission)
  useEffect(() => {
    // Wait until Quill is ready AND we have a valid permission
    
    if (!quill || !documentId || !username || !permission || permission === 'NONE') {
      return; 
    }
    // --------------------
    
    // --- Connect ---
    // We pass the new, stable callbacks to the service.
    
    
    
    websocketService.connect(
      documentId,
      onContentReceived,
      onChangesReceived
    );

    // --- Set up the "text-change" listener ---
    quill.on('text-change', handleChange);

    // --- Cleanup ---
    return () => {
      // Guard against quill being null during strict mode re-renders
      if (quill) {
        quill.off('text-change', handleChange);
      }
      websocketService.disconnect();
    };

 
  }, [quill, documentId, username, permission, onContentReceived, onChangesReceived, handleChange]);


  // ---Title Auto-Save Logic ---
  const handleTitleChange = (e) => {
    setDocumentTitle(e.target.value);
  };

  const handleTitleBlur = async () => {
    // Don't save if no change, or already saving
    if (documentTitle === originalTitle || isSaving) {
      return;
    }

    // Don't allow viewers to save
    if (permission !== 'EDITOR' && permission !== 'OWNER') {
      setDocumentTitle(originalTitle); // Revert
      return;
    }

    setIsSaving(true);
    setStatus('Saving...');
    try {
      await documentsAPI.update(documentId, { title: documentTitle });
      setOriginalTitle(documentTitle); // Set new baseline
      setStatus('Saved');
    } catch (err) {
      console.error('Failed to save title:', err);
      setStatus('Error saving title. Reverting.');
      setDocumentTitle(originalTitle); // Revert on failure
    } finally {
      setIsSaving(false);
      // After 2 seconds, clear the 'Saved' status
      setTimeout(() => {
        // Only set status back to "Connected" if it's currently "Saved"
        // This avoids overriding other statuses like "Connecting..."
        setStatus((prevStatus) => 
          prevStatus === 'Saved' 
            ? (permission === 'READER' ? 'Connected (View Only)' : 'Connected')
            : prevStatus
        );
      }, 2000);
    }
  };

  // ---  Share Modal Logic ---
  const handleShareSubmit = async (shareDocumentId, shareEmail, sharePermission) => {
    if (!shareDocumentId) return;
    setShareError('');
    try {
      // Use the parameters in the correct order
      await documentsAPI.share(shareDocumentId, { 
        email: shareEmail, 
        permission: sharePermission 
      });
      
      // Refresh doc data to show new avatars
      const response = await documentsAPI.getById(documentId);
      setDocDetails(response.data);
      setTimeout(() => {
        setIsShareModalOpen(false);
      }, 1500);

    } catch (err) {
      console.error('Failed to share:', err);
      setShareError(err.response?.data?.message || 'Failed to share document.');
    }
  };
  
 
  if (permission === 'NONE') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
        <div className="text-2xl font-semibold text-red-600 mb-4">{status}</div>
        <Link to="/dashboard" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // ---  HEADER AND LAYOUT ---
  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header Bar */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm z-10">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center min-w-0">
            <Link to="/dashboard" className="mr-3 text-blue-600 hover:text-blue-800">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </Link>
            <div className="min-w-0">
              {/* EDITABLE TITLE INPUT */}
              <input
                type="text"
                value={documentTitle}
                onChange={handleTitleChange}
                onBlur={handleTitleBlur}
                readOnly={permission === 'READER'} // Viewers can't edit title
                className="text-xl font-semibold text-gray-900 bg-transparent border-none p-0 focus:ring-0 focus:outline-none truncate"
                disabled={isSaving}
              />
              <div className="text-xs text-gray-500">{status}</div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {docDetails?.sharedWith && docDetails.sharedWith.length >= 0 && (
                <AvatarStack users={docDetails.sharedWith} />
              )}

            {/* ----------------------------------------- */}
            {permission === 'OWNER' && (
                  <button
                    onClick={() => {
                      setIsShareModalOpen(true);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center space-x-2"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-11.25a.75.75 0 00-1.5 0v2.5h-2.5a.75.75 0 000 1.5h2.5v2.5a.75.75 0 001.5 0v-2.5h2.5a.75.75 0 000-1.5h-2.5v-2.5z" clipRule="evenodd" />
                    </svg>
                    <span>Share</span>
                  </button>
                )}
          </div>
        </div>
      </header>

      {/* Editor Container */}
      <div className="flex-grow container mx-auto p-4 flex justify-center">
        <div className="w-full max-w-4xl">
           {/* This inner div is for Quill to mount into */}
          <div id="editor-container" ref={wrapperRef} className="bg-white shadow-lg border rounded-lg h-full min-h-[90vh]"></div>
        </div>
      </div>

      {/* Share Modal */}
      {console.log("Document:", docDetails)}
          {isShareModalOpen && (
            <ShareModal
              isOpen={isShareModalOpen}
              onClose={() => setIsShareModalOpen(false)}
              document={docDetails} // make sure you have this in state
              onShare={handleShareSubmit} // or whatever function you use to share
            />
          )}

    </div>
  );
};

export default DocumentEditor;

