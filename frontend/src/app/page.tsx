export default function HomePage() {
    return (
        <main className="flex flex-col items-center justify-center min-h-screen px-4">
            <div className="text-center max-w-4xl">
                <h1 className="text-6xl font-bold text-white mb-6 animate-fade-in">
                    AI Startup Operating System
                </h1>
                <p className="text-xl text-gray-300 mb-8">
                    Transform your startup idea into a complete business plan with AI-powered analysis
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-slate-700/50 backdrop-blur-sm rounded-lg p-6 border border-slate-600">
                        <h3 className="text-xl font-semibold text-white mb-2">📊 Market Analysis</h3>
                        <p className="text-gray-300">Deep competitive research and market sizing</p>
                    </div>

                    <div className="bg-slate-700/50 backdrop-blur-sm rounded-lg p-6 border border-slate-600">
                        <h3 className="text-xl font-semibold text-white mb-2">💰 Financial Planning</h3>
                        <p className="text-gray-300">Revenue projections and funding strategies</p>
                    </div>

                    <div className="bg-slate-700/50 backdrop-blur-sm rounded-lg p-6 border border-slate-600">
                        <h3 className="text-xl font-semibold text-white mb-2">💻 Code Generation</h3>
                        <p className="text-gray-300">Full-stack MVP architecture and code</p>
                    </div>
                </div>

                <div className="flex gap-4 justify-center">
                    <a
                        href="/auth/login"
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                    >
                        Login
                    </a>
                    <a
                        href="/auth/register"
                        className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition border border-slate-600"
                    >
                        Register
                    </a>
                </div>
            </div>
        </main>
    );
}
