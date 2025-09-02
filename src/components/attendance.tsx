import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { 
	getEmployees, 
	getAttendanceRecords, 
	getTodayAttendance, 
	addAttendanceRecord, 
	updateAttendanceRecord 
} from '@/utils/storage'
import type { Employee, AttendanceRecord } from '@/types'
import { 
	Clock, 
	LogIn, 
	LogOut, 
	Search, 
	Calendar,
	User,
	CheckCircle,
	XCircle
} from 'lucide-react'
import { clsx } from 'clsx'

export function Attendance() {
	const { user } = useAuth()
	const [searchTerm, setSearchTerm] = useState('')
	const [selectedDate, setSelectedDate] = useState(
		new Date().toISOString().split('T')[0]
	)
	const [employees] = useState<Employee[]>(() => getEmployees())
	const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(
		() => getAttendanceRecords()
	)

	// Get today's date for comparison
	const today = new Date().toISOString().split('T')[0]
	const maxDate = today // No future dates allowed

	// Filter employees based on user role
	const availableEmployees = useMemo(() => {
		let filtered = employees

		if (user?.role === 'user') {
			// Regular users can only see themselves as an employee
			// They should only manage their own attendance
			filtered = []
		} else {
			// Admin can see all employees
			if (searchTerm) {
				filtered = filtered.filter(emp =>
					emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
					emp.email.toLowerCase().includes(searchTerm.toLowerCase())
				)
			}
		}

		return filtered
	}, [employees, user, searchTerm])

	// Get attendance for selected date
	const dateAttendance = useMemo(() => {
		return attendanceRecords.filter(record => record.date === selectedDate)
	}, [attendanceRecords, selectedDate])

	const handleCheckIn = async (employee: Employee) => {
		if (!user) return

		// Prevent future dates
		if (selectedDate > today) {
			alert('Cannot create attendance for future dates')
			return
		}

		const existingRecord = dateAttendance.find(record => 
			record.employeeId === employee.id && record.date === selectedDate
		)
		
		if (existingRecord) {
			alert('Employee has already been checked in for this date')
			return
		}

		// For today, use current time. For past dates, admin must set time
		let checkInTime: string
		if (selectedDate === today) {
			checkInTime = new Date().toISOString()
		} else {
			const timeInput = prompt(`Set check-in time for ${employee.name} (HH:MM format, 24-hour)`, '09:00')
			if (!timeInput) return
			
			// Validate time format
			const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
			if (!timeRegex.test(timeInput)) {
				alert('Invalid time format. Please use HH:MM format (e.g., 09:30)')
				return
			}
			
			checkInTime = new Date(`${selectedDate}T${timeInput}:00`).toISOString()
		}

		const newRecord: AttendanceRecord = {
			id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
			employeeId: employee.id,
			date: selectedDate,
			checkIn: checkInTime,
			status: 'checked-in',
			createdBy: user.id,
		}

		addAttendanceRecord(newRecord)
		setAttendanceRecords(getAttendanceRecords())
	}

	const handleCheckOut = async (employee: Employee) => {
		if (!user) return

		// Prevent future dates
		if (selectedDate > today) {
			alert('Cannot create attendance for future dates')
			return
		}

		const existingRecord = dateAttendance.find(record => 
			record.employeeId === employee.id && record.date === selectedDate
		)

		if (!existingRecord) {
			alert('Employee must be checked in first')
			return
		}

		if (existingRecord.status === 'checked-out') {
			alert('Employee has already been checked out for this date')
			return
		}

		// For today, use current time. For past dates, admin must set time
		let checkOutTime: string
		if (selectedDate === today) {
			checkOutTime = new Date().toISOString()
		} else {
			const timeInput = prompt(`Set check-out time for ${employee.name} (HH:MM format, 24-hour)`, '17:00')
			if (!timeInput) return
			
			// Validate time format
			const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
			if (!timeRegex.test(timeInput)) {
				alert('Invalid time format. Please use HH:MM format (e.g., 17:30)')
				return
			}
			
			// Validate that check-out is after check-in
			const checkOutDateTime = new Date(`${selectedDate}T${timeInput}:00`)
			const checkInDateTime = new Date(existingRecord.checkIn!)
			
			if (checkOutDateTime <= checkInDateTime) {
				alert('Check-out time must be after check-in time')
				return
			}
			
			checkOutTime = checkOutDateTime.toISOString()
		}

		const updatedRecord: AttendanceRecord = {
			...existingRecord,
			checkOut: checkOutTime,
			status: 'checked-out',
		}

		updateAttendanceRecord(updatedRecord)
		setAttendanceRecords(getAttendanceRecords())
	}

	const getEmployeeAttendance = (employeeId: string): AttendanceRecord | undefined => {
		return dateAttendance.find(record => record.employeeId === employeeId)
	}

	const canManageAttendance = (employee: Employee): boolean => {
		return user?.role === 'admin'
	}

	const formatTime = (timestamp: string): string => {
		return new Date(timestamp).toLocaleTimeString('en-US', {
			hour: '2-digit',
			minute: '2-digit',
		})
	}

	const isToday = selectedDate === today
	const isFutureDate = selectedDate > today

	const calculateWorkingHours = (checkIn: string, checkOut: string): string => {
		const checkInTime = new Date(checkIn)
		const checkOutTime = new Date(checkOut)
		const diffMs = checkOutTime.getTime() - checkInTime.getTime()
		const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
		const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
		return `${diffHours}h ${diffMinutes}m`
	}

	// For regular users, show their own attendance management
	if (user?.role === 'user') {
		const userAttendance = attendanceRecords.find(record => 
			record.date === selectedDate && record.employeeId === user.id
		)

		const handleUserCheckIn = async () => {
			if (!user) return

			// Prevent future dates
			if (selectedDate > today) {
				alert('Cannot create attendance for future dates')
				return
			}

			if (userAttendance) {
				alert('You have already checked in for this date')
				return
			}

			// For today, use current time. For past dates, allow user to set time
			let checkInTime: string
			if (selectedDate === today) {
				checkInTime = new Date().toISOString()
			} else {
				const timeInput = prompt('Enter check-in time (HH:MM format, 24-hour)', '09:00')
				if (!timeInput) return
				
				// Validate time format
				const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
				if (!timeRegex.test(timeInput)) {
					alert('Invalid time format. Please use HH:MM format (e.g., 09:30)')
					return
				}
				
				checkInTime = new Date(`${selectedDate}T${timeInput}:00`).toISOString()
			}

			const newRecord: AttendanceRecord = {
				id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
				employeeId: user.id, // User creates attendance for themselves
				date: selectedDate,
				checkIn: checkInTime,
				status: 'checked-in',
				createdBy: user.id,
			}

			addAttendanceRecord(newRecord)
			setAttendanceRecords(getAttendanceRecords())
		}

		const handleUserCheckOut = async () => {
			if (!user) return

			// Prevent future dates
			if (selectedDate > today) {
				alert('Cannot create attendance for future dates')
				return
			}

			if (!userAttendance) {
				alert('You must check in first')
				return
			}

			if (userAttendance.status === 'checked-out') {
				alert('You have already checked out for this date')
				return
			}

			// For today, use current time. For past dates, allow user to set time
			let checkOutTime: string
			if (selectedDate === today) {
				checkOutTime = new Date().toISOString()
			} else {
				const timeInput = prompt('Enter check-out time (HH:MM format, 24-hour)', '17:00')
				if (!timeInput) return
				
				// Validate time format
				const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
				if (!timeRegex.test(timeInput)) {
					alert('Invalid time format. Please use HH:MM format (e.g., 17:30)')
					return
				}
				
				// Validate that check-out is after check-in
				const checkOutDateTime = new Date(`${selectedDate}T${timeInput}:00`)
				const checkInDateTime = new Date(userAttendance.checkIn!)
				
				if (checkOutDateTime <= checkInDateTime) {
					alert('Check-out time must be after check-in time')
					return
				}
				
				checkOutTime = checkOutDateTime.toISOString()
			}

			const updatedRecord: AttendanceRecord = {
				...userAttendance,
				checkOut: checkOutTime,
				status: 'checked-out',
			}

			updateAttendanceRecord(updatedRecord)
			setAttendanceRecords(getAttendanceRecords())
		}

		return (
			<div className="space-y-6">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">My Attendance</h1>
					<p className="text-gray-600 mt-1">
						Manage your attendance records
					</p>
				</div>

				{/* Date picker for user */}
				<div className="flex justify-center">
					<div className="relative">
						<Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
						<input
							type="date"
							className="input pl-10 w-64"
							value={selectedDate}
							max={maxDate}
							onChange={(e) => setSelectedDate(e.target.value)}
						/>
					</div>
				</div>

				{/* User's attendance management */}
				<div className="card p-8">
					<h2 className="text-lg font-semibold text-gray-900 mb-4 text-center">
						Attendance for {new Date(selectedDate).toLocaleDateString('en-US', {
							weekday: 'long',
							year: 'numeric',
							month: 'long',
							day: 'numeric',
						})}
					</h2>
					
					{!userAttendance ? (
						<div className="text-center">
							<Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
							<p className="text-gray-500 mb-6">No attendance record for this date</p>
							{!isFutureDate && (
								<button
									onClick={handleUserCheckIn}
									className="btn-primary px-6 py-2"
								>
									<LogIn className="h-4 w-4 mr-2" />
									Check In
									{selectedDate !== today && ' (Set Time)'}
								</button>
							)}
							{isFutureDate && (
								<p className="text-red-500 text-sm">Cannot create attendance for future dates</p>
							)}
						</div>
					) : (
						<div className="space-y-6">
							<div className="bg-gray-50 rounded-lg p-4">
								<div className="grid grid-cols-2 gap-4">
									<div className="text-center">
										<div className="flex items-center justify-center mb-2">
											<LogIn className="h-5 w-5 text-green-600 mr-2" />
											<span className="font-medium text-green-600">Check In</span>
										</div>
										<p className="text-lg font-bold text-gray-900">
											{formatTime(userAttendance.checkIn!)}
										</p>
									</div>
									<div className="text-center">
										<div className="flex items-center justify-center mb-2">
											<LogOut className="h-5 w-5 text-orange-600 mr-2" />
											<span className="font-medium text-orange-600">Check Out</span>
										</div>
										<p className="text-lg font-bold text-gray-900">
											{userAttendance.checkOut ? formatTime(userAttendance.checkOut) : '-'}
										</p>
									</div>
								</div>
							</div>

							{/* Working Hours Display */}
							{userAttendance.checkIn && userAttendance.checkOut && (
								<div className="bg-blue-50 rounded-lg p-4 text-center">
									<div className="flex items-center justify-center mb-2">
										<Clock className="h-5 w-5 text-blue-600 mr-2" />
										<span className="font-medium text-blue-600">Total Working Hours</span>
									</div>
									<p className="text-2xl font-bold text-blue-900">
										{calculateWorkingHours(userAttendance.checkIn, userAttendance.checkOut)}
									</p>
								</div>
							)}

							<div className="text-center">
								<div className="mb-4">
									<span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
										userAttendance.status === 'checked-in' 
											? 'bg-green-100 text-green-800' 
											: 'bg-blue-100 text-blue-800'
									}`}>
										{userAttendance.status === 'checked-in' ? 'Currently Checked In' : 'Work Completed'}
									</span>
								</div>

								{userAttendance.status === 'checked-in' && !isFutureDate && (
									<button
										onClick={handleUserCheckOut}
										className="btn-primary px-6 py-2"
									>
										<LogOut className="h-4 w-4 mr-2" />
										Check Out
										{selectedDate !== today && ' (Set Time)'}
									</button>
								)}
							</div>
						</div>
					)}
				</div>
			</div>
		)
	}

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-gray-900">Attendance Management</h1>
				<p className="text-gray-600 mt-1">
					Manage employee check-ins and check-outs (Admin only)
				</p>
			</div>

			{/* Filters */}
			<div className="flex flex-col sm:flex-row gap-4">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
					<input
						type="text"
						placeholder="Search employees..."
						className="input pl-10"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
				</div>
				<div className="relative">
					<Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
					<input
						type="date"
						className="input pl-10 w-full sm:w-auto"
						value={selectedDate}
						max={maxDate}
						onChange={(e) => setSelectedDate(e.target.value)}
					/>
				</div>
			</div>

			{/* Attendance List */}
			{availableEmployees.length === 0 ? (
				<div className="card p-12 text-center">
					<User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
					<h3 className="text-lg font-medium text-gray-900 mb-2">
						No employees found
					</h3>
					<p className="text-gray-600">
						{searchTerm 
							? 'Try adjusting your search terms'
							: 'Add some employees to manage their attendance'
						}
					</p>
				</div>
			) : (
				<div className="card overflow-hidden">
					<div className="px-6 py-4 border-b border-gray-200">
						<h2 className="text-lg font-semibold text-gray-900">
							Attendance for {new Date(selectedDate).toLocaleDateString('en-US', {
								weekday: 'long',
								year: 'numeric',
								month: 'long',
								day: 'numeric',
							})}
						</h2>
					</div>

					<div className="overflow-x-auto">
						<table className="min-w-full divide-y divide-gray-200">
							<thead className="bg-gray-50">
								<tr>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
										Employee
									</th>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
										Status
									</th>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
										Check In
									</th>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
										Check Out
									</th>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
										Working Hours
									</th>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
										Actions
									</th>
								</tr>
							</thead>
							<tbody className="bg-white divide-y divide-gray-200">
								{availableEmployees.map((employee) => {
									const attendance = getEmployeeAttendance(employee.id)
									const canManage = canManageAttendance(employee)

									return (
										<tr key={employee.id}>
											<td className="px-6 py-4 whitespace-nowrap">
												<div>
													<div className="text-sm font-medium text-gray-900">
														{employee.name}
													</div>
													<div className="text-sm text-gray-500">
														{employee.position}
													</div>
												</div>
											</td>
											<td className="px-6 py-4 whitespace-nowrap">
												<div className="flex items-center">
													{attendance ? (
														attendance.status === 'checked-in' ? (
															<>
																<CheckCircle className="h-4 w-4 text-green-500 mr-2" />
																<span className="text-sm text-green-700 font-medium">
																	Checked In
																</span>
															</>
														) : (
															<>
																<CheckCircle className="h-4 w-4 text-blue-500 mr-2" />
																<span className="text-sm text-blue-700 font-medium">
																	Checked Out
																</span>
															</>
														)
													) : (
														<>
															<XCircle className="h-4 w-4 text-gray-400 mr-2" />
															<span className="text-sm text-gray-500">
																Absent
															</span>
														</>
													)}
												</div>
											</td>
											<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
												{attendance?.checkIn 
													? formatTime(attendance.checkIn)
													: '-'
												}
											</td>
											<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
												{attendance?.checkOut 
													? formatTime(attendance.checkOut)
													: '-'
												}
											</td>
											<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
												{attendance?.checkIn && attendance?.checkOut
													? (
														<span className="font-medium text-blue-600">
															{calculateWorkingHours(attendance.checkIn, attendance.checkOut)}
														</span>
													)
													: '-'
												}
											</td>
											<td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
												{canManage && !isFutureDate ? (
													<div className="flex space-x-2">
														<button
															onClick={() => handleCheckIn(employee)}
															disabled={!!attendance}
															className={clsx(
																'btn px-3 py-1 text-xs',
																attendance 
																	? 'bg-gray-100 text-gray-400 cursor-not-allowed'
																	: 'bg-green-100 text-green-700 hover:bg-green-200'
															)}
														>
															<LogIn className="h-3 w-3 mr-1" />
															Check In
															{selectedDate !== today && ' (Set Time)'}
														</button>
														<button
															onClick={() => handleCheckOut(employee)}
															disabled={!attendance || attendance.status === 'checked-out'}
															className={clsx(
																'btn px-3 py-1 text-xs',
																!attendance || attendance.status === 'checked-out'
																	? 'bg-gray-100 text-gray-400 cursor-not-allowed'
																	: 'bg-orange-100 text-orange-700 hover:bg-orange-200'
															)}
														>
															<LogOut className="h-3 w-3 mr-1" />
															Check Out
															{selectedDate !== today && ' (Set Time)'}
														</button>
													</div>
												) : (
													<span className="text-gray-400 text-xs">
														{isFutureDate ? 'Future date not allowed' : !canManage ? 'Admin only' : 'No access'}
													</span>
												)}
											</td>
										</tr>
									)
								})}
							</tbody>
						</table>
					</div>
				</div>
			)}
		</div>
	)
}