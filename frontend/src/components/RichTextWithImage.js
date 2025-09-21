import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import axios from 'axios';

const RichTextEditor = ({ value, onChange, placeholder }) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Placeholder.configure({ placeholder: placeholder || 'Type here...' }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Handle paste images directly
  const handlePaste = async (event) => {
    const items = event.clipboardData?.items;
    if (!items) return;

    for (let item of items) {
      if (item.type.indexOf('image') === 0) {
        const file = item.getAsFile();
        if (!file) continue;

        // Upload to Cloudinary
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', 'YOUR_UPLOAD_PRESET'); // replace with your preset

        try {
          const res = await axios.post(
            'https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload', // replace with your cloud name
            formData
          );
          const url = res.data.secure_url;

          // Insert image into editor
          editor.chain().focus().setImage({ src: url }).run();
        } catch (err) {
          console.error('Image upload failed:', err);
        }
      }
    }
  };

  return (
    <div onPaste={handlePaste}>
      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;
