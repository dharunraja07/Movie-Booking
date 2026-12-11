export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-zinc-400">
      <div className="w-8 h-8 border-2 border-zinc-700 border-t-red-600 rounded-full animate-spin mb-3" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

