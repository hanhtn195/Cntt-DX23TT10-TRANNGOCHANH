'use client'

import { supabase } from '@/lib/supabaseClient'

export async function uploadFileToBucket(bucketName, file, folderName = '') {
  if (!file) {
    return ''
  }

  const fileName = `${Date.now()}-${file.name}`.replace(/[^a-zA-Z0-9._-]/g, '-')
  const filePath = folderName ? `${folderName}/${fileName}` : fileName

  const { data, error } = await supabase.storage
    .from(bucketName)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true
    })

  if (error) {
    throw error
  }

  const { data: publicUrlData } = supabase.storage
    .from(bucketName)
    .getPublicUrl(filePath)

  return publicUrlData?.publicUrl || ''
}
