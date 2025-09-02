import { useState } from 'react'
import { AuthProvider, useAuth } from '@/contexts/auth-context'
import { Login } from '@/components/login'
import { Layout } from '@/components/layout'
import { Dashboard } from '@/components/dashboard'
import { Employees } from '@/components/employees'
import { Attendance } from '@/components/attendance'

function AppContent() {
	const { user, isLoading } = useAuth()
	const [currentPage, setCurrentPage] = useState<'dashboard' | 'employees' | 'attendance'>('dashboard')

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-gray-50">
				<div className="flex items-center space-x-2">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
					<span className="text-gray-600">Loading...</span>
				</div>
			</div>
		)
	}

	if (!user) {
		return <Login />
	}

	const renderPage = () => {
		switch (currentPage) {
			case 'dashboard':
				return <Dashboard />
			case 'employees':
				return <Employees />
			case 'attendance':
				return <Attendance />
			default:
				return <Dashboard />
		}
	}

	return (
		<Layout currentPage={currentPage} onPageChange={setCurrentPage}>
			{renderPage()}
		</Layout>
	)
}

function App() {
	return (
		<AuthProvider>
			<AppContent />
		</AuthProvider>
	)
}

export default App