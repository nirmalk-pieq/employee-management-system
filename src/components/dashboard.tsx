import { useMemo } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { getEmployees, getAttendanceByDate } from '@/utils/storage'
import type { DashboardStats } from '@/types'
import { Users, UserCheck, UserX, Clock } from 'lucide-react'

export function Dashboard() {
	const { user } = useAuth()
	
	const stats: DashboardStats = useMemo(() => {
		const employees = getEmployees()
		const today = new Date().toISOString().split('T')[0]
		const todayAttendance = getAttendanceByDate(today)
		
		if (user?.role === 'admin') {
			// Admin sees all employees and their attendance
			const checkedInToday = todayAttendance.filter(record => 
				record.status === 'checked-in'
			).length
			
			const checkedOutToday = todayAttendance.filter(record => 
				record.status === 'checked-out'
			).length
			
			const absentToday = employees.length - todayAttendance.length
			
			return {
				totalEmployees: employees.length,
				checkedInToday,
				checkedOutToday,
				absentToday,
			}
		} else {
			// Regular users see their own attendance status only
			const userAttendance = todayAttendance.find(record => 
				record.employeeId === user?.id
			)
			
			return {
				totalEmployees: 1, // Just themselves
				checkedInToday: userAttendance?.status === 'checked-in' ? 1 : 0,
				checkedOutToday: userAttendance?.status === 'checked-out' ? 1 : 0,
				absentToday: userAttendance ? 0 : 1,
			}
		}
	}, [user])

	const statCards = user?.role === 'admin' ? [
		{
			title: 'Total Employees',
			value: stats.totalEmployees,
			icon: Users,
			color: 'bg-blue-500',
			bgColor: 'bg-blue-50',
		},
		{
			title: 'Checked In Today',
			value: stats.checkedInToday,
			icon: UserCheck,
			color: 'bg-green-500',
			bgColor: 'bg-green-50',
		},
		{
			title: 'Checked Out Today',
			value: stats.checkedOutToday,
			icon: Clock,
			color: 'bg-orange-500',
			bgColor: 'bg-orange-50',
		},
		{
			title: 'Absent Today',
			value: stats.absentToday,
			icon: UserX,
			color: 'bg-red-500',
			bgColor: 'bg-red-50',
		},
	] : [
		{
			title: 'My Status',
			value: stats.checkedInToday ? 'Checked In' : stats.checkedOutToday ? 'Checked Out' : 'Absent',
			icon: stats.checkedInToday ? UserCheck : stats.checkedOutToday ? Clock : UserX,
			color: stats.checkedInToday ? 'bg-green-500' : stats.checkedOutToday ? 'bg-orange-500' : 'bg-red-500',
			bgColor: stats.checkedInToday ? 'bg-green-50' : stats.checkedOutToday ? 'bg-orange-50' : 'bg-red-50',
		},
	]

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
				<p className="text-gray-600 mt-1">
					Welcome back, {user?.username}! Here's your overview for today.
				</p>
			</div>

			{/* Stats Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				{statCards.map((stat) => {
					const Icon = stat.icon
					return (
						<div key={stat.title} className="card p-6">
							<div className="flex items-center">
								<div className={`${stat.bgColor} p-3 rounded-lg`}>
									<Icon className={`h-6 w-6 ${stat.color.replace('bg-', 'text-')}`} />
								</div>
								<div className="ml-4">
									<p className="text-sm font-medium text-gray-600">{stat.title}</p>
									<p className="text-2xl font-bold text-gray-900">
										{typeof stat.value === 'string' ? stat.value : stat.value}
									</p>
								</div>
							</div>
						</div>
					)
				})}
			</div>

			{/* Recent Activity */}
			<div className="card">
				<div className="p-6 border-b border-gray-200">
					<h2 className="text-lg font-semibold text-gray-900">
						{user?.role === 'admin' ? "Today's Summary" : "My Summary"}
					</h2>
				</div>
				<div className="p-6">
					{user?.role === 'admin' ? (
						<div className="space-y-4">
							<div className="flex justify-between items-center py-2">
								<span className="text-sm text-gray-600">Working employees:</span>
								<span className="font-medium text-gray-900">
									{stats.checkedInToday} out of {stats.totalEmployees}
								</span>
							</div>
							<div className="flex justify-between items-center py-2">
								<span className="text-sm text-gray-600">Completion rate:</span>
								<span className="font-medium text-gray-900">
									{stats.totalEmployees > 0 
										? Math.round((stats.checkedOutToday / stats.totalEmployees) * 100)
										: 0
									}%
								</span>
							</div>
							<div className="flex justify-between items-center py-2">
								<span className="text-sm text-gray-600">Attendance rate:</span>
								<span className="font-medium text-gray-900">
									{stats.totalEmployees > 0 
										? Math.round(((stats.checkedInToday + stats.checkedOutToday) / stats.totalEmployees) * 100)
										: 0
									}%
								</span>
							</div>
						</div>
					) : (
						<div className="text-center py-4">
							<p className="text-gray-600">
								{stats.checkedInToday 
									? "You are currently checked in for today" 
									: stats.checkedOutToday 
										? "You have completed your work for today"
										: "You haven't checked in today yet"
								}
							</p>
							<p className="text-sm text-gray-500 mt-2">
								Use the 'My Attendance' section to manage your attendance records
							</p>
						</div>
					)}
				</div>
			</div>

			{/* Role-specific information */}
			{user?.role === 'admin' && (
				<div className="card p-6">
					<h2 className="text-lg font-semibold text-gray-900 mb-4">Admin Features</h2>
					<div className="text-sm text-gray-600 space-y-2">
						<p>• You can manage all employees and their attendance</p>
						<p>• Create, edit, and delete employee records</p>
						<p>• Check-in and check-out employees on their behalf</p>
						<p>• View comprehensive attendance reports</p>
					</div>
				</div>
			)}

			{user?.role === 'user' && (
				<div className="card p-6">
					<h2 className="text-lg font-semibold text-gray-900 mb-4">User Features</h2>
					<div className="text-sm text-gray-600 space-y-2">
						<p>• You can only manage employees you've created</p>
						<p>• Check-in and check-out for your assigned employees</p>
						<p>• View attendance records for your employees only</p>
						<p>• One check-in and check-out per day per employee</p>
					</div>
				</div>
			)}
		</div>
	)
}