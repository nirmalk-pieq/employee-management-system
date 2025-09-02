import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { getEmployees, deleteEmployee } from '@/utils/storage'
import type { Employee } from '@/types'
import { EmployeeForm } from './employee-form'
import { Plus, Search, Edit, Trash2, Mail, Building, User } from 'lucide-react'

export function Employees() {
	const { user } = useAuth()
	const [employees, setEmployees] = useState<Employee[]>(() => getEmployees())
	const [searchTerm, setSearchTerm] = useState('')
	const [showForm, setShowForm] = useState(false)
	const [editingEmployee, setEditingEmployee] = useState<Employee | undefined>()

	// Filter employees based on user role and search term
	const filteredEmployees = useMemo(() => {
		let filtered = employees

		// Role-based filtering
		if (user?.role === 'user') {
			filtered = filtered.filter(emp => emp.createdBy === user.id)
		}

		// Search filtering
		if (searchTerm) {
			filtered = filtered.filter(emp =>
				emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
				emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
				emp.department.toLowerCase().includes(searchTerm.toLowerCase())
			)
		}

		return filtered
	}, [employees, user, searchTerm])

	const handleSuccess = () => {
		setEmployees(getEmployees())
	}

	const handleEdit = (employee: Employee) => {
		setEditingEmployee(employee)
		setShowForm(true)
	}

	const handleDelete = (employee: Employee) => {
		if (window.confirm(`Are you sure you want to delete ${employee.name}?`)) {
			deleteEmployee(employee.id)
			setEmployees(getEmployees())
		}
	}

	const handleCloseForm = () => {
		setShowForm(false)
		setEditingEmployee(undefined)
	}

	const canManageEmployee = (employee: Employee): boolean => {
		return user?.role === 'admin'
	}

	return (
		<div className="space-y-6">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">
						{user?.role === 'admin' ? 'Employees' : 'My Employees'}
					</h1>
					<p className="text-gray-600 mt-1">
						{user?.role === 'admin' 
							? 'Manage all employee records'
							: 'View employees assigned to you (read-only)'
						}
					</p>
				</div>
				{user?.role === 'admin' && (
					<button
						onClick={() => setShowForm(true)}
						className="btn-primary px-4 py-2"
					>
						<Plus className="h-4 w-4 mr-2" />
						Add Employee
					</button>
				)}
			</div>

			{/* Search */}
			<div className="relative">
				<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
				<input
					type="text"
					placeholder="Search employees..."
					className="input pl-10"
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
				/>
			</div>

			{/* Employees Grid */}
			{filteredEmployees.length === 0 ? (
				<div className="card p-12 text-center">
					<User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
					<h3 className="text-lg font-medium text-gray-900 mb-2">
						{searchTerm ? 'No employees found' : 'No employees yet'}
					</h3>
					<p className="text-gray-600 mb-6">
						{searchTerm 
							? 'Try adjusting your search terms'
							: 'Get started by adding your first employee'
						}
					</p>
					{!searchTerm && (
						<button
							onClick={() => setShowForm(true)}
							className="btn-primary px-4 py-2"
						>
							<Plus className="h-4 w-4 mr-2" />
							Add Employee
						</button>
					)}
				</div>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{filteredEmployees.map((employee) => (
						<div key={employee.id} className="card p-6">
							<div className="flex items-start justify-between mb-4">
								<div className="flex-1">
									<h3 className="text-lg font-semibold text-gray-900 mb-1">
										{employee.name}
									</h3>
									<p className="text-sm text-gray-600">{employee.position}</p>
								</div>
								{canManageEmployee(employee) && (
									<div className="flex space-x-2">
										<button
											onClick={() => handleEdit(employee)}
											className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
											title="Edit employee"
										>
											<Edit className="h-4 w-4" />
										</button>
										<button
											onClick={() => handleDelete(employee)}
											className="p-1 text-gray-400 hover:text-red-600 transition-colors"
											title="Delete employee"
										>
											<Trash2 className="h-4 w-4" />
										</button>
									</div>
								)}
							</div>

							<div className="space-y-2">
								<div className="flex items-center text-sm text-gray-600">
									<Mail className="h-4 w-4 mr-2 flex-shrink-0" />
									<span className="truncate">{employee.email}</span>
								</div>
								<div className="flex items-center text-sm text-gray-600">
									<Building className="h-4 w-4 mr-2 flex-shrink-0" />
									<span>{employee.department}</span>
								</div>
							</div>

							<div className="mt-4 pt-4 border-t border-gray-200">
								<p className="text-xs text-gray-500">
									Created {new Date(employee.createdAt).toLocaleDateString()}
								</p>
							</div>
						</div>
					))}
				</div>
			)}

			{/* Employee Form Modal */}
			{showForm && (
				<EmployeeForm
					employee={editingEmployee}
					onClose={handleCloseForm}
					onSuccess={handleSuccess}
				/>
			)}
		</div>
	)
}