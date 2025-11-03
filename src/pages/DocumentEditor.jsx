import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { websocketService } from '../services/websocketService';
import { useAuth } from '../hooks/useAuth'; // <-- IMPORT THIS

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
  const [status, setStatus] = useState('Loading document...');
  const { user } = useAuth(); // <-- GET THE CURRENT USER
  const wrapperRef = useRef(null);

  // Phase 1: Initialize Quill Editor
  const initializeQuill = useCallback((wrapper) => {
    if (wrapper == null) return;

    wrapper.innerHTML = ''; // Clear previous
    const editor = document.createElement('div');
    wrapper.append(editor);
    
    const q = new Quill(editor, {
      theme: 'snow',
      modules: { toolbar: TOOLBAR_OPTIONS },
    });
    q.disable(); // Disable until content is loaded
    setQuill(q);
  }, []);

  // Set up the ref callback
  useEffect(() => {
    if (wrapperRef.current) {
      initializeQuill(wrapperRef.current);
    }
  }, [initializeQuill]);


  // Phase 2: Connect WebSocket and set up listeners
  useEffect(() => {
    if (!quill || !documentId || !user) {
      return; // Wait until all are ready
    }

    // 1. Callback for "full content"
    const onContentReceived = (content) => {
      console.log('Received full content (delta)', content);
      // 'content' is now guaranteed to be a JSON object
      quill.setContents(content, 'silent'); // This will now work
      quill.enable();
      setStatus('Connected');
    };

    // 2. Callback for "live changes" (Bug 2 Fix)
    const onChangesReceived = (payload) => {
      // 'payload' is { delta, sender }
      const { delta, sender } = payload;
      
      // --- THIS IS THE FIX FOR THE "hheelloo" BUG ---
      // If the sender's username is my username, ignore it.
      if (sender === user.username) {
        // console.log('Ignoring my own echo.');
        return;
      }
      // ------------------------------------------------
      
      console.log('Received delta from other user', delta);
      quill.updateContents(delta, 'silent');
    };

    // --- Connect ---
    console.log('Connecting to WebSocket...');
    websocketService.connect(
      documentId,
      onContentReceived,
      onChangesReceived
    );

    // --- Set up the "text-change" listener ---
    const handleChange = (delta, oldDelta, source) => {
      if (source !== 'user') {
        return; // If the change came from the API, do nothing.
      }

      // --- THIS IS THE FIX FOR THE "JSON.parse" BUG ---
      // Get the full document content *as a Quill Delta Object*
      const fullDelta = quill.getContents(); 
      // ------------------------------------------------

      // Send the *change delta* and the *full delta*
      websocketService.sendEdit(documentId, delta, fullDelta);
    };

    quill.on('text-change', handleChange);

    // --- Cleanup ---
    return () => {
      console.log('Disconnecting WebSocket...');
      quill.off('text-change', handleChange);
      websocketService.disconnect();
    };

  }, [quill, documentId, user]); // <-- ADD USER TO DEPENDENCY ARRAY

  return (
    <div className="container mx-auto p-4">
      <div className="text-sm text-gray-500 mb-2">{status}</div>
      <div id="editor-container" ref={wrapperRef}></div>
    </div>
  );
};

export default DocumentEditor;

