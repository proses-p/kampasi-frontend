import api from '../api'

function getFileName(disposition, fallback) {
  const encoded = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  if (encoded) {
    try {
      return decodeURIComponent(encoded.replaceAll('"', ''))
    } catch {
      return fallback
    }
  }

  return disposition?.match(/filename="?([^";]+)"?/i)?.[1] ?? fallback
}

async function getErrorMessage(response) {
  if (response?.data instanceof Blob) {
    try {
      const payload = JSON.parse(await response.data.text())
      return payload.message
    } catch {
      return ''
    }
  }

  return response?.data?.message ?? ''
}

export async function downloadServiceFile(modulePath, type, fileId, fileName = 'service-file') {
  if (!['attachments', 'deliverables'].includes(type)) {
    throw new TypeError('File type must be attachments or deliverables.')
  }

  try {
    const response = await api.get(`/${modulePath}/${type}/${fileId}/download`, {
      responseType: 'blob',
    })
    const suggestedName = getFileName(response.headers['content-disposition'], fileName)
    const safeName = suggestedName.split(/[\\/]/).pop() || 'service-file'
    const objectUrl = URL.createObjectURL(response.data)
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = safeName
    anchor.style.display = 'none'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500)

    return { fileName: safeName }
  } catch (error) {
    const message = await getErrorMessage(error.response)
    if (message) error.message = message
    throw error
  }
}
