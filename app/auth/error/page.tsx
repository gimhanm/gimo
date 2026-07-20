export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>
}) {
  const params = await searchParams

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-red-600 mb-2">Error</h1>
          <p className="text-gray-600">Something went wrong</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Sorry, something went wrong.
          </h2>

          {params?.error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-700">
                Code error: {params.error}
              </p>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-700">
                An unspecified error occurred.
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <a
              href="/auth/login"
              className="text-emerald-600 font-medium hover:text-emerald-700"
            >
              Return to login
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
