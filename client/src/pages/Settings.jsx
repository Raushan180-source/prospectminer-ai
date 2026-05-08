import { useAuth } from "../context/AuthContext.jsx";

const Settings = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account preferences</p>
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="text-base font-semibold text-gray-900">Account Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
            <p className="text-sm text-gray-900 font-medium">{user?.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
            <p className="text-sm text-gray-900 font-medium">{user?.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Role</label>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700 capitalize">
              {user?.role}
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Credits</label>
            <p className="text-sm text-gray-900 font-medium">{user?.credits ?? 100}</p>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-2">API Configuration</h2>
        <p className="text-sm text-gray-500">
          Configure your Gemini API key and other integrations in the server <code className="bg-gray-100 px-1 rounded">.env</code> file.
        </p>
      </div>
    </div>
  );
};

export default Settings;
