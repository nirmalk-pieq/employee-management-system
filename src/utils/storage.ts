import type { User, Employee, AttendanceRecord } from '@/types'

// Storage keys
const STORAGE_KEYS = {
	USERS: 'ems_users',
	EMPLOYEES: 'ems_employees',
	ATTENDANCE: 'ems_attendance',
	CURRENT_USER: 'ems_current_user',
} as const

// Generic storage functions
function getFromStorage<T>(key: string): T[] {
	try {
		const data = localStorage.getItem(key)
		return data ? JSON.parse(data) : []
	} catch (error) {
		console.error(`Error reading from localStorage key ${key}:`, error)
		return []
	}
}

function setToStorage<T>(key: string, data: T[]): void {
	try {
		localStorage.setItem(key, JSON.stringify(data))
	} catch (error) {
		console.error(`Error writing to localStorage key ${key}:`, error)
	}
}

// User storage functions
export function getUsers(): User[] {
	return getFromStorage<User>(STORAGE_KEYS.USERS)
}

export function saveUsers(users: User[]): void {
	setToStorage(STORAGE_KEYS.USERS, users)
}

export function addUser(user: User): void {
	const users = getUsers()
	users.push(user)
	saveUsers(users)
}

export function getCurrentUser(): User | null {
	try {
		const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
		return data ? JSON.parse(data) : null
	} catch (error) {
		console.error('Error reading current user from localStorage:', error)
		return null
	}
}

export function setCurrentUser(user: User | null): void {
	try {
		if (user) {
			localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user))
		} else {
			localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
		}
	} catch (error) {
		console.error('Error writing current user to localStorage:', error)
	}
}

// Employee storage functions
export function getEmployees(): Employee[] {
	return getFromStorage<Employee>(STORAGE_KEYS.EMPLOYEES)
}

export function saveEmployees(employees: Employee[]): void {
	setToStorage(STORAGE_KEYS.EMPLOYEES, employees)
}

export function addEmployee(employee: Employee): void {
	const employees = getEmployees()
	employees.push(employee)
	saveEmployees(employees)
}

export function updateEmployee(updatedEmployee: Employee): void {
	const employees = getEmployees()
	const index = employees.findIndex(emp => emp.id === updatedEmployee.id)
	if (index !== -1) {
		employees[index] = updatedEmployee
		saveEmployees(employees)
	}
}

export function deleteEmployee(employeeId: string): void {
	const employees = getEmployees()
	const filteredEmployees = employees.filter(emp => emp.id !== employeeId)
	saveEmployees(filteredEmployees)
}

// Attendance storage functions
export function getAttendanceRecords(): AttendanceRecord[] {
	return getFromStorage<AttendanceRecord>(STORAGE_KEYS.ATTENDANCE)
}

export function saveAttendanceRecords(records: AttendanceRecord[]): void {
	setToStorage(STORAGE_KEYS.ATTENDANCE, records)
}

export function addAttendanceRecord(record: AttendanceRecord): void {
	const records = getAttendanceRecords()
	records.push(record)
	saveAttendanceRecords(records)
}

export function updateAttendanceRecord(updatedRecord: AttendanceRecord): void {
	const records = getAttendanceRecords()
	const index = records.findIndex(record => record.id === updatedRecord.id)
	if (index !== -1) {
		records[index] = updatedRecord
		saveAttendanceRecords(records)
	}
}

export function getTodayAttendance(employeeId: string): AttendanceRecord | null {
	const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD
	const records = getAttendanceRecords()
	return records.find(record => 
		record.employeeId === employeeId && record.date === today
	) || null
}

export function getAttendanceByDate(date: string): AttendanceRecord[] {
	const records = getAttendanceRecords()
	return records.filter(record => record.date === date)
}

// Initialize default data
export function initializeDefaultData(): void {
	const users = getUsers()
	
	// Create default admin user if no users exist
	if (users.length === 0) {
		const defaultAdmin: User = {
			id: 'admin-1',
			username: 'admin',
			email: 'admin@company.com',
			role: 'admin',
			createdAt: new Date().toISOString(),
		}
		
		const defaultUser: User = {
			id: 'user-1',
			username: 'user',
			email: 'user@company.com',
			role: 'user',
			createdAt: new Date().toISOString(),
		}
		
		saveUsers([defaultAdmin, defaultUser])
	}
}