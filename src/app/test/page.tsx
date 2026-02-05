import { Button } from "@/ui/Button/Button";

export default function ButtonExample() {
  return (
    <div className="flex flex-col items-start gap-8 p-10 text-primary-100 bg-primary-500">
      {/* 1. 다양한 스타일 (Variants) */}
      <div className="space-y-2">
        <h3 className="text-lg font-bold">Variants</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="default">Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
        </div>
      </div>

      {/* 2. 다양한 크기 (Sizes) */}
      <div className="space-y-2">
        <h3 className="text-lg font-bold">Sizes</h3>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Add">
            {/* 예시 아이콘 (SVG) */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
          </Button>
        </div>
      </div>

      {/* 3. 아이콘과 함께 사용 */}
      <div className="space-y-2">
        <h3 className="text-lg font-bold">With Icon</h3>
        <div className="flex gap-2">
          <Button>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-2"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            Login with Email
          </Button>
        </div>
      </div>

      {/* 4. 로딩 상태 (Disabled) */}
      <div className="space-y-2">
        <h3 className="text-lg font-bold">Loading / Disabled</h3>
        <div className="flex gap-2">
          <Button disabled>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-2 animate-spin"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            Please wait
          </Button>
        </div>
      </div>

      {/* 5. 다형성 (asChild) - 링크 등으로 사용 시 */}
      <div className="space-y-2">
        <h3 className="text-lg font-bold">As Child (Link)</h3>
        <div className="flex gap-2">
          <Button asChild>
            <a href="/login">Go to Login</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
