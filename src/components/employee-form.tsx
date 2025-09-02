import { useState } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { addEmployee, updateEmployee } from '@/utils/storage'
import type { Employee } from '@/types'
import { X } from 'lucide-react'

interface EmployeeFormProps {
	employee?: Employee
	onClose: () => void
	onSuccess: () => void
}

export function EmployeeForm({ employee, onClose, onSuccess }: EmployeeFormProps) {
	const { user } = useAuth()
	const [formData, setFormData] = useState({
		name: employee?.name || '',
		email: employee?.email || '',
		position: employee?.position || '',
		department: employee?.department || '',
	})
	const [errors, setErrors] = useState<Record<string, string>>({})
	const [isSubmitting, setIsSubmitting] = useState(false)

	const validateForm = (): boolean => {
		const newErrors: Record<string, string> = {}

		if (!formData.name.trim()) {
			newErrors.name = 'Name is required'
		}

		if (!formData.email.trim()) {
			newErrors.email = 'Email is required'
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
			newErrors.email = 'Please enter a valid email address'
		}

		if (!formData.position.trim()) {
			newErrors.position = 'Position is required'
		}

		if (!formData.department.trim()) {
			newErrors.department = 'Department is required'
		}

		setErrors(newErrors)
		return Object.keys(newErrors).length === 0
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		
		if (!validateForm() || !user) {
			return
		}

		setIsSubmitting(true)

		try {
			if (employee) {
				// Update existing employee
				const updatedEmployee: Employee = {
					...employee,
					...formData,
				}
				updateEmployee(updatedEmployee)
			} else {
				// Create new employee
				const newEmployee: Employee = {
					id: `emp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
					...formData,
					createdAt: new Date().toISOString(),
					createdBy: user.id,
				}
				addEmployee(newEmployee)
			}

			onSuccess()
			onClose()
		} catch (error) {
			console.error('Error saving employee:', error)
		} finally {
			setIsSubmitting(false)
		}
	}

	const handleChange = (field: keyof typeof formData) => (
		e: React.ChangeEvent<HTMLInputElement>
	) => {
		setFormData(prev => ({ ...prev, [field]: e.target.value }))
		// Clear error when user starts typing
		if (errors[field]) {
			setErrors(prev => ({ ...prev, [field]: '' }))
		}
	}

	return (
		<div className="fixed inset-0 z-50 overflow-y-auto">
			<div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
				<div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

				<div className="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
					<div className="flex items-center justify-between mb-6">
						<h3 className="text-lg font-semibold text-gray-900">
							{employee ? 'Edit Employee' : 'Add New Employee'}
						</h3>
						<button
							onClick={onClose}
							className="text-gray-400 hover:text-gray-600 transition-colors"
						>
							<X className="h-5 w-5" />
						</button>
					</div>

					<form onSubmit={handleSubmit} className="space-y-4">
						<div>
							<label htmlFor="name" className="label text-gray-700">
								Full Name
							</label>
							<input
								id="name"
								type="text"
								className="input mt-1"
								placeholder="Enter employee's full name"
								value={formData.name}
								onChange={handleChange('name')}
								disabled={isSubmitting}
							/>
							{errors.name && (
								<p className="mt-1 text-sm text-red-600">{errors.name}</p>
							)}
						</div>

						<div>
							<label htmlFor="email" className="label text-gray-700">
								Email Address
							</label>
							<input
								id="email"
								type="email"
								className="input mt-1"
								placeholder="Enter employee's email"
								value={formData.email}
								onChange={handleChange('email')}
								disabled={isSubmitting}
							/>
							{errors.email && (
								<p className="mt-1 text-sm text-red-600">{errors.email}</p>
							)}
						</div>

						<div>
							<label htmlFor="position" className="label text-gray-700">
								Position
							</label>
							<input
								id="position"
								type="text"
								className="input mt-1"
								placeholder="Enter employee's position"
								value={formData.position}
								onChange={handleChange('position')}
								disabled={isSubmitting}
							/>
							{errors.position && (
								<p className="mt-1 text-sm text-red-600">{errors.position}</p>
							)}
						</div>

						<div>
							<label htmlFor="department" className="label text-gray-700">
								Department
							</label>
							<input
								id="department"
								type="text"
								className="input mt-1"
								placeholder="Enter employee's department"
								value={formData.department}
								onChange={handleChange('department')}
								disabled={isSubmitting}
							/>
							{errors.department && (
								<p className="mt-1 text-sm text-red-600">{errors.department}</p>
							)}
						</div>

						<div className="flex justify-end space-x-3 pt-4">
							<button
								type="button"
								onClick={onClose}
								disabled={isSubmitting}
								className="btn-secondary px-4 py-2"
							>
								Cancel
							</button>
							<button
								type="submit"
								disabled={isSubmitting}
								className="btn-primary px-4 py-2"
							>
								{isSubmitting ? (
									<div className="flex items-center">
										<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
										{employee ? 'Updating...' : 'Creating...'}
									</div>
								) : (
									employee ? 'Update Employee' : 'Create Employee'
								)}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	)
}