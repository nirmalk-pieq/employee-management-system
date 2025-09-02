export interface User {
	id: string
	username: string
	email: string
	role: 'admin' | 'user'
	createdAt: string
}

export interface Employee {
	id: string
	name: string
	email: string
	position: string
	department: string
	createdAt: string
	createdBy: string // User ID who created this employee
}

export interface AttendanceRecord {
	id: string
	employeeId: string
	date: string // YYYY-MM-DD format
	checkIn?: string // ISO timestamp
	checkOut?: string // ISO timestamp
	status: 'checked-in' | 'checked-out' | 'absent'
	createdBy: string // User ID who created this record
}

export interface AuthContextType {
	user: User | null
	login: (username: string, password: string) => Promise<boolean>
	logout: () => void
	isLoading: boolean
}

export interface DashboardStats {
	totalEmployees: number
	checkedInToday: number
	checkedOutToday: number
	absentToday: number
}

export interface LoginCredentials {
	username: string
	password: string
}