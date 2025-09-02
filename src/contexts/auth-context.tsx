import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User, AuthContextType } from '@/types'
import { getUsers, getCurrentUser, setCurrentUser, initializeDefaultData } from '@/utils/storage'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
	children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
	const [user, setUser] = useState<User | null>(null)
	const [isLoading, setIsLoading] = useState(true)

	useEffect(() => {
		// Initialize default data on first load
		initializeDefaultData()
		
		// Check for existing user session
		const currentUser = getCurrentUser()
		setUser(currentUser)
		setIsLoading(false)
	}, [])

	const login = async (username: string, password: string): Promise<boolean> => {
		setIsLoading(true)
		
		try {
			// Simulate API call delay
			await new Promise(resolve => setTimeout(resolve, 500))
			
			const users = getUsers()
			const foundUser = users.find(u => u.username === username)
			
			// Simple password check (in real app, use proper authentication)
			// Default passwords: admin/admin123, user/user123
			const validPassword = 
				(username === 'admin' && password === 'admin123') ||
				(username === 'user' && password === 'user123')
			
			if (foundUser && validPassword) {
				setUser(foundUser)
				setCurrentUser(foundUser)
				return true
			}
			
			return false
		} catch (error) {
			console.error('Login error:', error)
			return false
		} finally {
			setIsLoading(false)
		}
	}

	const logout = () => {
		setUser(null)
		setCurrentUser(null)
	}

	const value: AuthContextType = {
		user,
		login,
		logout,
		isLoading,
	}

	return (
		<AuthContext.Provider value={value}>
			{children}
		</AuthContext.Provider>
	)
}

export function useAuth(): AuthContextType {
	const context = useContext(AuthContext)
	if (context === undefined) {
		throw new Error('useAuth must be used within an AuthProvider')
	}
	return context
}