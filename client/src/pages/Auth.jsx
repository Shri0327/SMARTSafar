import Register from "./Register";
import Login from "./Login";

export default function Auth() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        
        {/* Register */}
        <Register />

        {/* Login */}
        <Login />

      </div>
    </div>
  );
}
