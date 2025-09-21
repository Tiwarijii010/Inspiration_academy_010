// extensions/CustomImage.js
import { Node, mergeAttributes } from '@tiptap/core'
import Image from '@tiptap/extension-image'

const CustomImage = Image.extend({
  addProseMirrorPlugins() {
    const uploadImage = this.options.uploadImage

    return [
      new this.editor.view.Plugin({
        props: {
          handlePaste: (view, event) => {
            const items = event.clipboardData?.items
            if (!items) return false

            for (const item of items) {
              if (item.type.indexOf('image') === 0) {
                const file = item.getAsFile()
                if (file) {
                  uploadImage(file, view)
                  return true
                }
              }
            }
            return false
          },
          handleDrop: (view, event) => {
            const files = event.dataTransfer?.files
            if (!files?.length) return false

            for (const file of files) {
              if (file.type.indexOf('image') === 0) {
                uploadImage(file, view)
                return true
              }
            }
            return false
          },
        },
      }),
    ]
  },
})

export default CustomImage
// 