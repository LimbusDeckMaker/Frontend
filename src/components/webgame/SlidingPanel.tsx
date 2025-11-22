export default function SlidingPanel({
  open,
  onClose,
  width = "w-80",
  children,
}: {
  open: boolean;
  onClose: () => void;
  width?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`
        fixed top-0 right-0 h-full ${width} bg-gray-800 text-white shadow-2xl z-50
        transform transition-transform duration-300
        ${open ? "translate-x-0" : "translate-x-full"}
      `}
    >
      {/* 닫기 버튼 */}
      <button
        onClick={onClose}
        className="absolute top-4 left-4 text-gray-300 hover:text-white"
      >
        ✕
      </button>

      <div className="p-4 mt-10 overflow-y-auto h-full">
        {children}
      </div>
    </div>
  );
}
