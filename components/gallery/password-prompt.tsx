'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface PasswordPromptProps {
  onSubmit: (password: string) => void
}

export default function PasswordPrompt({ onSubmit }: PasswordPromptProps) {
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(password)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-8 p-8 bg-white rounded-lg shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-center">Password Required</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            This gallery is password protected
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1"
              autoFocus
            />
          </div>
          <Button type="submit" className="w-full">
            Access Gallery
          </Button>
        </form>
      </div>
    </div>
  )
}
