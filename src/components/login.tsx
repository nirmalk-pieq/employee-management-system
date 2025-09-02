import { useState } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { LogIn, Eye, EyeOff } from 'lucide-react'

export function Login() {
	const [username, setUsername] = useState('')
	const [password, setPassword] = useState('')
	const [showPassword, setShowPassword] = useState(false)
	const [error, setError] = useState('')
	const { login, isLoading } = useAuth()

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		setError('')

		if (!username || !password) {
			setError('Please fill in all fields')
			return
		}

		const success = await login(username, password)
		if (!success) {
			setError('Invalid username or password')
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
			<div className="max-w-md w-full space-y-8">
				<div>
					<div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
						<LogIn className="h-6 w-6 text-primary-600" />
					</div>
					<h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
						Employee Management System
					</h2>
					<p className="mt-2 text-center text-sm text-gray-600">
						Sign in to your account
					</p>
				</div>
				
				<form className="mt-8 space-y-6" onSubmit={handleSubmit}>
					<div className="space-y-4">
						<div>
							<label htmlFor="username" className="label text-gray-700">
								Username
							</label>
							<input
								id="username"
								name="username"
								type="text"
								required
								className="input mt-1"
								placeholder="Enter your username"
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								disabled={isLoading}
							/>
						</div>
						
						<div>
							<label htmlFor="password" className="label text-gray-700">
								Password
							</label>
							<div className="relative mt-1">
								<input
									id="password"
									name="password"
									type={showPassword ? 'text' : 'password'}
									required
									className="input pr-10"
									placeholder="Enter your password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									disabled={isLoading}
								/>
								<button
									type="button"
									className="absolute inset-y-0 right-0 pr-3 flex items-center"
									onClick={() => setShowPassword(!showPassword)}
									disabled={isLoading}
								>
									{showPassword ? (
										<EyeOff className="h-4 w-4 text-gray-400" />
									) : (
										<Eye className="h-4 w-4 text-gray-400" />
									)}
								</button>
							</div>
						</div>
					</div>

					{error && (
						<div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
							{error}
						</div>
					)}

					<div>
						<button
							type="submit"
							disabled={isLoading}
							className="btn-primary w-full h-11 px-4 py-2"
						>
							{isLoading ? (
								<div className="flex items-center justify-center">
									<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
									Signing in...
								</div>
							) : (
								'Sign in'
							)}
						</button>
					</div>
					
					<div className="text-sm text-gray-600 text-center space-y-1">
						<p>Demo credentials:</p>
						<p><strong>Admin:</strong> username: admin, password: admin123</p>
						<p><strong>User:</strong> username: user, password: user123</p>
					</div>
				</form>
			</div>
		</div>
	)
}