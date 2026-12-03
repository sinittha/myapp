'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { encrypt } from '@/lib/session'

export async function login(prevState, formData) {
  const username = formData.get('username')?.toString().trim()
  const password = formData.get('password')?.toString()

  if (!username || !password) {
    return { error: 'กรุณากรอก username และ password' }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('login_user', {
    p_username: username,
    p_password: password,
  })

  if (error) return { error: 'เกิดข้อผิดพลาด: ' + error.message }
  if (!data || data.length === 0) {
    return { error: 'username หรือ password ไม่ถูกต้อง' }
  }

  const user = data[0]
  const token = await encrypt({ id: user.id, username: user.username })

  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24, // 1 วัน
  })

  redirect('/dashboard')
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
  redirect('/')
}