const Input = ({
  label,
  type = 'text',
  error = '',
  touched = false,
  className = '',
  ...props
}) => {
  const showError = error && touched;

  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <input
        type={type}
        className={`
          w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200
          ${showError 
            ? 'border-red-500 focus:ring-red-200' 
            : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200'
          }
          ${className}
        `}
        {...props}
      />
      {showError && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default Input;