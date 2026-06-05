import { useState } from 'react';

export default function LoginPage() {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-full max-w-md bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8">
                <h1 className="text-3xl font-bold text-white mb-8 text-center">Login</h1>

                <form className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                        <input
                            type="email"
                            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                            placeholder="your@email.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded transition"
                    >
                        Sign In
                    </button>
                </form>

                <p className="text-center text-gray-400 text-sm mt-6">
                    Don&apos;t have an account?{' '}
                    <a href="/auth/register" className="text-blue-400 hover:text-blue-300">
                        Register
                    </a>
                </p>
            </div>
        </div>
    );
}
