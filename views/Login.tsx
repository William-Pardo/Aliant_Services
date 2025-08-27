import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EyeIcon, EyeSlashIcon } from '../components/icons/Icons';

const Login = () => {
  const [email, setEmail] = useState('consultant@example.com');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      // La navegación será manejada por el componente App al detectar el cambio de estado del usuario.
    } catch (err) {
      // Aunque el login simulado no debería fallar, mantenemos esto por si acaso.
      if (err instanceof Error) {
        setError('Ocurrió un error inesperado.');
      } else {
        setError('Ocurrió un error desconocido al iniciar sesión.');
      }
      setLoading(false);
    }
    // No es necesario setLoading(false) aquí porque el componente se desmontará al navegar.
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-aliant-grey-light dark:bg-aliant-blue-dark">
      <div className="w-full max-w-md p-8 space-y-8 bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 animate-scaleIn">
        <div className="text-center">
            <h1 className="text-3xl font-bold text-aliant-blue dark:text-white">Aliant<span className="text-aliant-coral">.</span></h1>
            <p className="mt-2 text-sm text-aliant-grey dark:text-gray-400">
                Inicia sesión para acceder a tu panel
            </p>
             <p className="mt-2 text-xs text-center text-aliant-grey dark:text-gray-400">
                Prueba con <code className="bg-gray-200 dark:bg-aliant-blue-dark px-1 py-0.5 rounded">admin@example.com</code> para acceso total, o con <code className="bg-gray-200 dark:bg-aliant-blue-dark px-1 py-0.5 rounded">consultant@example.com</code> para rol limitado.
            </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleLoginSubmit}>
            <div className="rounded-md shadow-sm -space-y-px">
                <div>
                <label htmlFor="email-address" className="sr-only">Email</label>
                <input
                    id="email-address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 placeholder-aliant-grey dark:placeholder-gray-400 text-aliant-blue dark:text-white bg-aliant-grey-light dark:bg-aliant-blue-dark rounded-t-md focus:outline-none focus:ring-2 focus:ring-aliant-coral/50 focus:border-aliant-coral focus:z-10 sm:text-sm transition-colors duration-200"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                </div>
                <div className="relative">
                  <label htmlFor="password" className="sr-only">Contraseña</label>
                  <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 placeholder-aliant-grey dark:placeholder-gray-400 text-aliant-blue dark:text-white bg-aliant-grey-light dark:bg-aliant-blue-dark rounded-b-md focus:outline-none focus:ring-2 focus:ring-aliant-coral/50 focus:border-aliant-coral focus:z-10 sm:text-sm transition-colors duration-200 pr-10"
                      placeholder="Contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPassword ? (
                        <EyeSlashIcon className="h-5 w-5" />
                    ) : (
                        <EyeIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>
            </div>

            {error && (
                <div className="p-3 text-sm text-aliant-coral dark:text-red-200 bg-aliant-coral/10 dark:bg-aliant-coral/20 rounded-md">
                {error}
                </div>
            )}

            <div>
                <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-aliant-coral hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-aliant-coral disabled:opacity-50 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100"
                >
                {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    'Iniciar Sesión'
                )}
                </button>
            </div>
        </form>

      </div>
    </div>
  );
};

export default Login;
