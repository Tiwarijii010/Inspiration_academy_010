import React, { useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'

// Upload function for Cloudinary
const uploadImageToServer = async (file) => {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`, // only if needed
    },
  })

  const data = await res.json()
  if (data?.url) {
    return data.url
  }
  throw new Error(data?.message || 'Image upload failed')
}

export default function Editor({ value = '', onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.extend({
        addCommands() {
          return {
            setImageWithUpload:
              () =>
              async ({ editor }) => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = 'image/*'
                input.onchange = async () => {
                  const file = input.files?.[0]
                  if (file) {
                    try {
                      const url = await uploadImageToServer(file)
                      editor.chain().focus().setImage({ src: url }).run()
                    } catch (err) {
                      console.error(err)
                      alert('Image upload failed')
                    }
                  }
                }
                input.click()
              },
          }
        },
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      if (onChange) onChange(html)
    },
  })

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value)
    }
  }, [value, editor])

  if (!editor) return null

  return (
    <div className="editor">
      {/* Toolbar */}
      <div className="toolbar" style={{ marginBottom: '8px' }}>
        <button onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive('bold') ? 'is-active' : ''}>
          Bold
        </button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive('italic') ? 'is-active' : ''}>
          Italic
        </button>
        <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={editor.isActive('bulletList') ? 'is-active' : ''}>
          Bullet List
        </button>
        <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={editor.isActive('orderedList') ? 'is-active' : ''}>
          Ordered List
        </button>
        <button onClick={() => editor.commands.setImageWithUpload()}>
          Upload Image
        </button>
      </div>

      {/* Editor */}
      <EditorContent editor={editor} className="editor-content" style={{ border: '1px solid #ccc', padding: '10px', minHeight: '200px' }} />
    </div>
  )
}
