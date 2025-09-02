import { useState } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { 
	LayoutDashboard, 
	Users, 
	Clock, 
	LogOut, 
	Menu, 
	X,
	User
} from 'lucide-react'
import { clsx } from 'clsx'

interface LayoutProps {
	children: React.ReactNode
	currentPage: 'dashboard' | 'employees' | 'attendance'
	onPageChange: (page: 'dashboard' | 'employees' | 'attendance') => void
}

export function Layout({ children, currentPage, onPageChange }: LayoutProps) {
	const [sidebarOpen, setSidebarOpen] = useState(false)
	const { user, logout } = useAuth()

	const navigation = user?.role === 'admin' ? [
		{
			name: 'Dashboard',
			key: 'dashboard' as const,
			icon: LayoutDashboard,
		},
		{
			name: 'Employees',
			key: 'employees' as const,
			icon: Users,
		},
		{
			name: 'Attendance',
			key: 'attendance' as const,
			icon: Clock,
		},
	] : [
		{
			name: 'Dashboard',
			key: 'dashboard' as const,
			icon: LayoutDashboard,
		},
		{
			name: 'My Profile',
			key: 'employees' as const,
			icon: User,
		},
		{
			name: 'My Attendance',
			key: 'attendance' as const,
			icon: Clock,
		},
	]

	return (
		<div className="min-h-screen bg-gray-50 flex">
			{/* Mobile sidebar overlay */}
			{sidebarOpen && (
				<div
					className="fixed inset-0 z-40 lg:hidden"
					onClick={() => setSidebarOpen(false)}
				>
					<div className="fixed inset-0 bg-gray-600 bg-opacity-75"></div>
				</div>
			)}

			{/* Sidebar */}
			<div className={clsx(
				'fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 flex flex-col',
				sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
			)}>
				<div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 flex-shrink-0">
					<h1 className="text-xl font-bold text-gray-900">EMS</h1>
					<button
						className="lg:hidden"
						onClick={() => setSidebarOpen(false)}
					>
						<X className="h-6 w-6 text-gray-400" />
					</button>
				</div>

				<nav className="mt-8 flex-1">
					<div className="px-4">
						{navigation.map((item) => {
							const Icon = item.icon
							return (
								<button
									key={item.key}
									onClick={() => {
										onPageChange(item.key)
										setSidebarOpen(false)
									}}
									className={clsx(
										'w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg mb-1 transition-colors',
										currentPage === item.key
											? 'bg-primary-100 text-primary-700'
											: 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
									)}
								>
									<Icon className="mr-3 h-5 w-5" />
									{item.name}
								</button>
							)
						})}
					</div>
				</nav>

				{/* User info and logout */}
				<div className="p-4 border-t border-gray-200 flex-shrink-0">
					<div className="flex items-center mb-4">
						<div className="flex-shrink-0">
							<div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
								<User className="h-4 w-4 text-primary-600" />
							</div>
						</div>
						<div className="ml-3">
							<p className="text-sm font-medium text-gray-900">{user?.username}</p>
							<p className="text-xs text-gray-500 capitalize">{user?.role}</p>
						</div>
					</div>
					<button
						onClick={logout}
						className="w-full flex items-center px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-lg transition-colors"
					>
						<LogOut className="mr-3 h-4 w-4" />
						Sign out
					</button>
				</div>
			</div>

			{/* Main content */}
			<div className="flex-1 flex flex-col min-w-0">
				{/* Top bar */}
				<div className="bg-white shadow-sm border-b border-gray-200 flex-shrink-0">
					<div className="px-4 sm:px-6 lg:px-8">
						<div className="flex justify-between h-16">
							<div className="flex items-center">
								<button
									className="lg:hidden"
									onClick={() => setSidebarOpen(true)}
								>
									<Menu className="h-6 w-6 text-gray-400" />
								</button>
								<h2 className="ml-4 lg:ml-0 text-xl font-semibold text-gray-900 capitalize">
									{currentPage}
								</h2>
							</div>
						</div>
					</div>
				</div>

				{/* Page content */}
				<main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
					<div className="max-w-7xl mx-auto">
						{children}
					</div>
				</main>
			</div>
		</div>
	)
}