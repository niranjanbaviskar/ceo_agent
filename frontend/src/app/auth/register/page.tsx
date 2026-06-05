'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/services/api';
import { useAuthStore } from '@/store/store';

export default function RegisterPage() {
    const router = useRouter();
    const setToken = useAuthStore(state => state.setToken);
    const setUser = useAuthStore(state => state.setUser);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setSuccess('');

        if (!name.trim() || !email.trim() || !password) {
            setError('Please fill in all fields.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }

        setLoading(true);

        try {
            const response = await authAPI.register(email.trim(), password, name.trim());

            setToken(response.token);
            setUser(response.user);
            setSuccess('Account created successfully. Redirecting to dashboard...');

            setTimeout(() => {
                router.push('/dashboard');
            }, 800);
        } catch (registerError) {
            const message = registerError instanceof Error ? registerError.message : 'Registration failed';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center px-4">
            <div className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-800/50 p-8 backdrop-blur-sm">
                <h1 className="mb-8 text-center text-3xl font-bold text-white">Register</h1>

                {error ? (
                    <div className="mb-4 rounded border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                        {error}
                    </div>
                ) : null}

                {success ? (
                    <div className="mb-4 rounded border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                        {success}
                    </div>
                ) : null}

                <form className="space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-300">Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={event => setName(event.target.value)}
                            className="w-full rounded border border-slate-600 bg-slate-700 px-4 py-2 text-white placeholder-gray-500 transition focus:border-blue-500 focus:outline-none"
                            placeholder="John Doe"
                            autoComplete="name"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-300">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            className="w-full rounded border border-slate-600 bg-slate-700 px-4 py-2 text-white placeholder-gray-500 transition focus:border-blue-500 focus:outline-none"
                            placeholder="your@email.com"
                            autoComplete="email"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-300">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            className="w-full rounded border border-slate-600 bg-slate-700 px-4 py-2 text-white placeholder-gray-500 transition focus:border-blue-500 focus:outline-none"
                            placeholder="••••••••"
                            autoComplete="new-password"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-300">Confirm Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={event => setConfirmPassword(event.target.value)}
                            className="w-full rounded border border-slate-600 bg-slate-700 px-4 py-2 text-white placeholder-gray-500 transition focus:border-blue-500 focus:outline-none"
                            placeholder="••••••••"
                            autoComplete="new-password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-400">
                    Already have an account?{' '}
                    <a href="/auth/login" className="text-blue-400 hover:text-blue-300">
                        Login
                    </a>
                </p>
            </div>
        </div>
    );
}
